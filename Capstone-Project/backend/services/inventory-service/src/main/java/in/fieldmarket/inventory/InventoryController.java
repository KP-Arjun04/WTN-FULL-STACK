package in.fieldmarket.inventory;

import in.fieldmarket.shared.*;
import in.fieldmarket.shared.Security;
import static in.fieldmarket.shared.Contracts.*;
import static in.fieldmarket.shared.Security.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
public class InventoryController {
  private final JdbcTemplate db; private final Security security; private final TransactionTemplate transactions;
  public InventoryController(JdbcTemplate db,Security security,PlatformTransactionManager manager) {this.db=db;this.security=security;this.transactions=new TransactionTemplate(manager);}
  private Stock stock(long id) {
    var rows=db.queryForList("SELECT quantity FROM inventory_stock WHERE product_id=?",Integer.class,id);
    if(rows.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"Stock record not found");return new Stock(id,rows.get(0));
  }
  @PostMapping("/internal/stock/batch") List<Stock> batch(@RequestBody List<Long> ids) {
    List<Stock> result=new ArrayList<>();
    for(long id:new LinkedHashSet<>(ids)) {
      var rows=db.queryForList("SELECT quantity FROM inventory_stock WHERE product_id=?",Integer.class,id);
      if(!rows.isEmpty()) result.add(new Stock(id,rows.get(0)));
    }
    return result;
  }
  @PutMapping("/internal/stock/{id}") @Transactional Stock set(@PathVariable long id,@RequestBody StockUpdate s) {
    if(s.quantity()<0 || s.quantity()>1000000) throw fail(HttpStatus.BAD_REQUEST,"Invalid quantity");
    int changed=s.expectedQuantity()==null?db.update("UPDATE inventory_stock SET quantity=? WHERE product_id=?",s.quantity(),id):
      db.update("UPDATE inventory_stock SET quantity=? WHERE product_id=? AND quantity=?",s.quantity(),id,s.expectedQuantity());
    if(changed==0) {
      if(db.queryForObject("SELECT COUNT(*) FROM inventory_stock WHERE product_id=?",Integer.class,id)>0)
        throw fail(HttpStatus.CONFLICT,"Stock changed. Refresh the listing and try again");
      db.update("INSERT INTO inventory_stock(product_id,quantity,farmer_id) VALUES(?,?,?)",id,s.quantity(),s.farmerId());
    }
    return stock(id);
  }
  @GetMapping("/api/inventory/{id}") Stock owned(@RequestHeader(value="Authorization",required=false) String auth,@PathVariable long id) {
    var user=security.farmer(auth);
    var owners=db.queryForList("SELECT farmer_id FROM inventory_stock WHERE product_id=?",String.class,id);
    if(owners.isEmpty() || !owners.get(0).equals(user.id())) throw fail(HttpStatus.NOT_FOUND,"Stock record not found");return stock(id);
  }
  @PatchMapping("/api/inventory/{id}") Stock update(@RequestHeader(value="Authorization",required=false) String auth,@PathVariable long id,@RequestBody Stock s) {
    Stock prior=owned(auth,id);return set(id,new StockUpdate(id,s.quantity(),security.farmer(auth).id(),prior.quantity()));
  }
  @PostMapping("/internal/reservations") @Transactional Map<String,String> reserve(@RequestBody Reservation r) {
    var prior=db.queryForList("SELECT status FROM stock_reservations WHERE order_code=? FOR UPDATE",String.class,r.orderCode());
    if(!prior.isEmpty()) {
      if(!prior.get(0).equals("RELEASED")) return Map.of("status",prior.get(0));
      throw fail(HttpStatus.CONFLICT,"Reservation expired");
    }
    if(r.items()==null || r.items().isEmpty()) throw fail(HttpStatus.BAD_REQUEST,"Empty reservation");
    Map<Long,Integer> quantities=new TreeMap<>();
    for(var item:r.items()) {
      if(item.quantity()<1) throw fail(HttpStatus.BAD_REQUEST,"Invalid quantity");
      quantities.merge(item.productId(),item.quantity(),Math::addExact);
    }
    for(var e:quantities.entrySet()) {
      int n=db.update("UPDATE inventory_stock SET quantity=quantity-? WHERE product_id=? AND quantity>=?",e.getValue(),e.getKey(),e.getValue());
      if(n==0) throw fail(HttpStatus.CONFLICT,"Not enough stock for product "+e.getKey());
    }
    db.update("INSERT INTO stock_reservations(order_code,status) VALUES(?,'RESERVED')",r.orderCode());
    for(var e:quantities.entrySet()) db.update("INSERT INTO reserved_items(order_code,product_id,quantity) VALUES(?,?,?)",r.orderCode(),e.getKey(),e.getValue());
    return Map.of("status","RESERVED");
  }
  @PostMapping("/internal/reservations/{code}/{action}") @Transactional Map<String,String> finish(@PathVariable String code,@PathVariable String action) {
    if(!Set.of("commit","release").contains(action)) throw fail(HttpStatus.BAD_REQUEST,"Invalid action");
    var rows=db.queryForList("SELECT status FROM stock_reservations WHERE order_code=? FOR UPDATE",String.class,code);
    if(rows.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"Reservation not found");
    String current=rows.get(0), next=action.equals("commit")?"COMMITTED":"RELEASED";
    if(current.equals(next)) return Map.of("status",next);
    if(!current.equals("RESERVED")) throw fail(HttpStatus.CONFLICT,"Reservation already finalized");
    if(next.equals("RELEASED")) {
      var items=db.queryForList("SELECT product_id,quantity FROM reserved_items WHERE order_code=? ORDER BY product_id",code);
      for(var i:items) db.update("UPDATE inventory_stock SET quantity=quantity+? WHERE product_id=?",i.get("quantity"),i.get("product_id"));
    }
    db.update("UPDATE stock_reservations SET status=? WHERE order_code=?",next,code);return Map.of("status",next);
  }
  @Scheduled(fixedDelay=60000) void expireOrphans() {
    var codes=db.queryForList("SELECT order_code FROM stock_reservations WHERE status='RESERVED' AND created_at<CURRENT_TIMESTAMP - INTERVAL 30 MINUTE",String.class);
    for(String code:codes) try {transactions.executeWithoutResult(s->finish(code,"release"));} catch(RuntimeException ignored) {}
  }
}
