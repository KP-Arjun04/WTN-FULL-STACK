package in.fieldmarket.order;

import in.fieldmarket.shared.Security;
import static in.fieldmarket.shared.Contracts.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
public class OrderController {
  private final OrderService orders; private final Security security;
  public OrderController(OrderService orders,Security security) {this.orders=orders;this.security=security;}
  @PostMapping("/api/orders") @ResponseStatus(HttpStatus.CREATED) OrderView create(@RequestHeader(value="Authorization",required=false) String auth,@RequestBody OrderRequest r) {return orders.create(security.current(auth),r);}
  @GetMapping("/api/orders") List<OrderView> list(@RequestHeader(value="Authorization",required=false) String auth) {return orders.list(security.current(auth));}
  @GetMapping("/api/orders/{code}") OrderView detail(@RequestHeader(value="Authorization",required=false) String auth,@PathVariable String code) {return orders.detail(security.current(auth),code);}
  record Stage(String status) {}
  @PatchMapping("/api/orders/{code}/fulfillment") OrderView advance(@RequestHeader(value="Authorization",required=false) String auth,@PathVariable String code,@RequestBody Stage s) {return orders.advance(security.farmer(auth),code,s.status());}
  @GetMapping("/internal/orders/{code}") OrderRecord internal(@PathVariable String code) {return orders.internal(code);}
  @GetMapping("/internal/orders/{code}/notifications/{recipient}") OrderView notificationDetail(
      @RequestHeader(value="X-Internal-Key",required=false) String key,@PathVariable String code,@PathVariable String recipient) {
    security.internal(key);return orders.notificationDetail(code,recipient);
  }
  record Paid(String paymentId) {}
  @PostMapping("/internal/orders/{code}/paid") OrderRecord paid(@PathVariable String code,@RequestBody Paid p) {return orders.paid(code,p.paymentId());}
}
