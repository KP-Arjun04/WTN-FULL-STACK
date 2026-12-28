package in.fieldmarket.order;

import in.fieldmarket.shared.*;
import in.fieldmarket.shared.Security;
import static in.fieldmarket.shared.Contracts.*;
import static in.fieldmarket.shared.Security.*;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/me")
public class ReportsController {
  private final JdbcTemplate db; private final Security security; private final ServiceClient services;
  public ReportsController(JdbcTemplate db,Security security,ServiceClient services) {this.db=db;this.security=security;this.services=services;}
  private Map<String,Object> report(String auth,LocalDate from,LocalDate to) {
    String farmer=security.farmer(auth).id();
    if(to==null)to=LocalDate.now();if(from==null)from=to.minusDays(29);
    if(from.isAfter(to)||from.plusDays(366).isBefore(to)) throw fail(HttpStatus.BAD_REQUEST,"Choose a range of at most 367 days");
    Timestamp start=Timestamp.valueOf(from.atStartOfDay()),end=Timestamp.valueOf(to.plusDays(1).atStartOfDay());
    String base=" FROM market_order_lines l JOIN market_orders o ON o.code=l.order_code WHERE l.farmer_id=? AND o.payment_status='PAID' AND o.created_at>=? AND o.created_at<?";
    var totals=db.queryForMap("SELECT COALESCE(SUM(l.line_total),0) revenue,COALESCE(SUM(l.quantity),0) units,COUNT(DISTINCT o.code) orders_count"+base,farmer,start,end);
    var daily=db.queryForList("SELECT CAST(o.created_at AS DATE) sale_day,SUM(l.line_total) revenue,SUM(l.quantity) units"+base+" GROUP BY CAST(o.created_at AS DATE) ORDER BY sale_day",farmer,start,end);
    var sales=db.queryForList("SELECT l.product_id,SUM(l.line_total) revenue,SUM(l.quantity) units"+base+" GROUP BY l.product_id",farmer,start,end);
    Map<Long,Map<String,Object>> byId=new HashMap<>();for(var s:sales)byId.put(((Number)s.get("product_id")).longValue(),s);
    List<Product> products=services.get("PRODUCT","/internal/farmers/"+farmer+"/products",new ParameterizedTypeReference<List<Product>>(){});
    List<Map<String,Object>> rows=new ArrayList<>();
    for(var p:products) {
      var s=byId.get(p.id());rows.add(Map.of("id",p.id(),"name",p.name(),"unit",p.unit(),"stock",p.stock(),
        "revenue",s==null?BigDecimal.ZERO:s.get("revenue"),"units",s==null?0:s.get("units")));
    }
    long open=db.queryForObject("SELECT COUNT(*) FROM order_fulfillments f JOIN market_orders o ON o.code=f.order_code WHERE f.farmer_id=? AND o.payment_status='PAID' AND f.status<>'DELIVERED'",Long.class,farmer);
    return Map.of("from",from,"to",to,"totals",totals,"daily",daily,"products",rows,"openOrders",open);
  }
  @GetMapping("/dashboard") Map<String,Object> dashboard(@RequestHeader(value="Authorization",required=false) String auth,
      @RequestParam(required=false) LocalDate from,@RequestParam(required=false) LocalDate to) {return report(auth,from,to);}
  @GetMapping("/reports/sales.csv") ResponseEntity<String> csv(@RequestHeader(value="Authorization",required=false) String auth,
      @RequestParam(required=false) LocalDate from,@RequestParam(required=false) LocalDate to) {
    var data=report(auth,from,to);StringBuilder csv=new StringBuilder("Date,Revenue INR,Units\n");
    for(Object o:(List<?>)data.get("daily")) {var r=(Map<?,?>)o;csv.append(r.get("sale_day")).append(',').append(r.get("revenue")).append(',').append(r.get("units")).append('\n');}
    return ResponseEntity.ok().contentType(MediaType.parseMediaType("text/csv")).header(HttpHeaders.CONTENT_DISPOSITION,"attachment; filename=fieldmarket-sales.csv").body(csv.toString());
  }
}
