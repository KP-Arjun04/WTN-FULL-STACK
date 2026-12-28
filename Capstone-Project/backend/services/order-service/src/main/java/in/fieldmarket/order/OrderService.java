package in.fieldmarket.order;

import in.fieldmarket.shared.*;
import static in.fieldmarket.shared.Contracts.*;
import static in.fieldmarket.shared.Security.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import java.math.BigDecimal;
import java.sql.Timestamp;
import java.util.*;

@Service
public class OrderService {
  private static final List<String> STAGES=List.of("CONFIRMED","PACKING","IN_TRANSIT","DELIVERED");
  private final JdbcTemplate db; private final ServiceClient services; private final TransactionTemplate transactions;
  public OrderService(JdbcTemplate db,ServiceClient services,PlatformTransactionManager manager) {this.db=db;this.services=services;this.transactions=new TransactionTemplate(manager);}
  private Map<String,Object> row(String code,boolean lock) {
    var rows=db.queryForList("SELECT * FROM market_orders WHERE code=?"+(lock?" FOR UPDATE":""),code);
    if(rows.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"Order not found");return rows.get(0);
  }
  public OrderRecord internal(String code) {
    var r=row(code,false);return new OrderRecord(code,(String)r.get("customer_id"),(BigDecimal)r.get("total"),(String)r.get("status"),(String)r.get("payment_status"));
  }
  private void event(String code,String recipient,String title,String message,String suffix) {
    db.update("INSERT INTO order_outbox(event_id,recipient,title,message,order_code) VALUES(?,?,?,?,?)",code+"-"+recipient+"-"+suffix,recipient,title,message,code);
  }
  @Transactional public OrderView create(Principal user,OrderRequest request) {
    if(user.role().equals("FARMER")) throw fail(HttpStatus.FORBIDDEN,"Use a buyer account to order");
    String address=required(request.address(),"Delivery address",500);
    if(request.items()==null||request.items().isEmpty()||request.items().size()>100) throw fail(HttpStatus.BAD_REQUEST,"Add between 1 and 100 products");
    Map<Long,Integer> quantities=new TreeMap<>();
    for(var item:request.items()) {
      if(item==null||item.productId()==null||item.quantity()==null||item.quantity()<1||item.quantity()>1000000) throw fail(HttpStatus.BAD_REQUEST,"Invalid quantity");
      quantities.merge(item.productId(),item.quantity(),Math::addExact);
    }
    List<OrderLine> lines=new ArrayList<>(); List<Stock> stock=new ArrayList<>(); Set<String> farmers=new HashSet<>();
    BigDecimal total=BigDecimal.ZERO;
    for(var e:quantities.entrySet()) {
      CatalogItem p=services.get("PRODUCT","/internal/products/"+e.getKey(),CatalogItem.class);
      if(!p.active()) throw fail(HttpStatus.CONFLICT,"Product is no longer available");
      BigDecimal amount=p.price().multiply(BigDecimal.valueOf(e.getValue()));total=total.add(amount);
      lines.add(new OrderLine(p.id(),p.name(),e.getValue(),p.price(),amount,p.farmerId(),"CONFIRMED"));
      stock.add(new Stock(p.id(),e.getValue()));farmers.add(p.farmerId());
    }
    if(total.compareTo(new BigDecimal("9999999999.99"))>0) throw fail(HttpStatus.BAD_REQUEST,"Order total is too large");
    String code="FM-"+UUID.randomUUID().toString().substring(0,12).toUpperCase(Locale.ROOT);
    services.post("INVENTORY","/internal/reservations",new Reservation(code,stock),Map.class);
    try {
      db.update("INSERT INTO market_orders(code,customer_id,address,total,status,payment_status) VALUES(?,?,?,?,'PENDING_PAYMENT','UNPAID')",code,user.id(),address,total);
      for(var l:lines) db.update("INSERT INTO market_order_lines(order_code,product_id,farmer_id,product_name,quantity,unit_price,line_total) VALUES(?,?,?,?,?,?,?)",
        code,l.product_id(),l.farmer_id(),l.product_name(),l.quantity(),l.unit_price(),l.line_total());
      for(String farmer:farmers) db.update("INSERT INTO order_fulfillments(order_code,farmer_id,status) VALUES(?,?,'CONFIRMED')",code,farmer);
    } catch(RuntimeException ex) {
      try {services.post("INVENTORY","/internal/reservations/"+code+"/release",Map.of(),Map.class);} catch(RuntimeException ignored) {}
      throw ex;
    }
    return detail(user,code);
  }
  public OrderView detail(Principal user,String code) {
    var order=row(code,false); boolean farmer=user.role().equals("FARMER"); String status=(String)order.get("status");
    if(farmer) {
      var statuses=db.queryForList("SELECT status FROM order_fulfillments WHERE order_code=? AND farmer_id=?",String.class,code,user.id());
      if(statuses.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"Order not found");status=statuses.get(0);
    } else if(!user.id().equals(order.get("customer_id"))) throw fail(HttpStatus.NOT_FOUND,"Order not found");
    String sql="SELECT l.*,f.status fulfillment_status FROM market_order_lines l JOIN order_fulfillments f ON f.order_code=l.order_code AND f.farmer_id=l.farmer_id WHERE l.order_code=?"+(farmer?" AND l.farmer_id=?":"");
    Object[] args=farmer?new Object[]{code,user.id()}:new Object[]{code};
    var lines=db.query(sql,(rs,n)->new OrderLine(rs.getLong("product_id"),rs.getString("product_name"),rs.getInt("quantity"),rs.getBigDecimal("unit_price"),rs.getBigDecimal("line_total"),rs.getString("farmer_id"),rs.getString("fulfillment_status")),args);
    BigDecimal total=farmer?lines.stream().map(OrderLine::line_total).reduce(BigDecimal.ZERO,BigDecimal::add):(BigDecimal)order.get("total");
    String created=((Timestamp)order.get("created_at")).toInstant().toString();
    return new OrderView(code,status,(String)order.get("payment_status"),created,total,(String)order.get("address"),lines);
  }
  public List<OrderView> list(Principal user) {
    String sql=user.role().equals("FARMER")?"SELECT order_code FROM order_fulfillments WHERE farmer_id=? ORDER BY order_code":"SELECT code FROM market_orders WHERE customer_id=? ORDER BY created_at DESC";
    return db.queryForList(sql,String.class,user.id()).stream().map(code->detail(user,code)).toList();
  }
  public OrderView notificationDetail(String code,String recipient) {
    var order=row(code,false);
    if(recipient.equals(order.get("customer_id"))) return detail(new Principal(recipient,"CUSTOMER"),code);
    boolean farmer=db.queryForObject("SELECT COUNT(*) FROM order_fulfillments WHERE order_code=? AND farmer_id=?",Integer.class,code,recipient)>0;
    if(!farmer) throw fail(HttpStatus.NOT_FOUND,"Order not found");
    return detail(new Principal(recipient,"FARMER"),code);
  }
  @Transactional public OrderView advance(Principal user,String code,String status) {
    if(!user.role().equals("FARMER")) throw fail(HttpStatus.FORBIDDEN,"Farmer account required");
    var order=row(code,true);
    if(!"PAID".equals(order.get("payment_status"))) throw fail(HttpStatus.CONFLICT,"Payment must be complete first");
    var stages=db.queryForList("SELECT status FROM order_fulfillments WHERE order_code=? AND farmer_id=?",String.class,code,user.id());
    if(stages.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"Order not found");
    int current=STAGES.indexOf(stages.get(0)),next=STAGES.indexOf(status);
    if(next<1||next!=current+1) throw fail(HttpStatus.BAD_REQUEST,"Advance to the next delivery stage");
    db.update("UPDATE order_fulfillments SET status=? WHERE order_code=? AND farmer_id=?",status,code,user.id());
    int min=db.queryForList("SELECT status FROM order_fulfillments WHERE order_code=?",String.class,code).stream().mapToInt(STAGES::indexOf).min().orElse(0);
    db.update("UPDATE market_orders SET status=? WHERE code=?",STAGES.get(min),code);
    String title=switch(status) {
      case "PACKING" -> "Your order is being packed";
      case "IN_TRANSIT" -> "Your order is on the way";
      case "DELIVERED" -> min==STAGES.size()-1?"Your order has been delivered":"Your items have been delivered";
      default -> "Delivery update";
    };
    String message=switch(status) {
      case "PACKING" -> "A farmer is packing your items for delivery.";
      case "IN_TRANSIT" -> "Your items have been dispatched and are on the way.";
      case "DELIVERED" -> min==STAGES.size()-1?"Your order has been marked as delivered. Thank you for shopping with Fieldmarket.":"A farm has marked its items as delivered. Other items may still be on the way.";
      default -> "Your order status has been updated.";
    };
    event(code,(String)order.get("customer_id"),title,message,user.id()+"-"+status);
    return detail(user,code);
  }
  @Transactional public OrderRecord paid(String code,String paymentId) {
    var order=row(code,true);
    if("PAID".equals(order.get("payment_status"))) return internal(code);
    if(!"PENDING_PAYMENT".equals(order.get("status"))) throw fail(HttpStatus.CONFLICT,"Order reservation expired");
    services.post("INVENTORY","/internal/reservations/"+code+"/commit",Map.of(),Map.class);
    db.update("UPDATE market_orders SET status='CONFIRMED',payment_status='PAID',payment_id=? WHERE code=?",paymentId,code);
    event(code,(String)order.get("customer_id"),"Order confirmed","Payment confirmed for "+code+".","paid");
    for(String farmer:db.queryForList("SELECT farmer_id FROM order_fulfillments WHERE order_code=?",String.class,code))
      event(code,farmer,"New farm order","A paid order is ready to prepare.","new");
    return internal(code);
  }
  @Scheduled(fixedDelay=60000) public void expire() {
    var codes=db.queryForList("SELECT code FROM market_orders WHERE status='PENDING_PAYMENT' AND created_at<CURRENT_TIMESTAMP - INTERVAL 20 MINUTE",String.class);
    for(String code:codes) {
      try { transactions.executeWithoutResult(status->expireOne(code)); } catch(RuntimeException ignored) {}
    }
  }
  private void expireOne(String code) {
    var order=row(code,true);
    if(!"PENDING_PAYMENT".equals(order.get("status"))) return;
    services.post("INVENTORY","/internal/reservations/"+code+"/release",Map.of(),Map.class);
    db.update("UPDATE market_orders SET status='CANCELLED',payment_status='EXPIRED' WHERE code=?",code);
  }
  @Scheduled(fixedDelay=5000) public void publish() {
    var events=db.queryForList("SELECT * FROM order_outbox WHERE sent=FALSE");
    for(var e:events) try {
      services.post("NOTIFICATION","/internal/events",new Event((String)e.get("event_id"),(String)e.get("recipient"),(String)e.get("title"),(String)e.get("message"),(String)e.get("order_code")),Map.class);
      db.update("UPDATE order_outbox SET sent=TRUE WHERE event_id=?",e.get("event_id"));
    } catch(RuntimeException ignored) {}
  }
}
