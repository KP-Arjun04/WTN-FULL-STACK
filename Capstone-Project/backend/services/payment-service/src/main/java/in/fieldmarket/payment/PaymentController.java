package in.fieldmarket.payment;

import in.fieldmarket.shared.*;
import in.fieldmarket.shared.Security;
import static in.fieldmarket.shared.Security.*;
import static in.fieldmarket.shared.Contracts.*;
import com.fasterxml.jackson.databind.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.net.URI;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.math.BigDecimal;
import java.util.*;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {
  private final JdbcTemplate db; private final Security security; private final ServiceClient services; private final ObjectMapper json;
  private final String mode,keyId,keySecret,webhookSecret;
  private final HttpClient http=HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();
  public PaymentController(JdbcTemplate db,Security security,ServiceClient services,ObjectMapper json,
      @Value("${APP_PAYMENT_MODE:demo}") String mode,@Value("${RAZORPAY_KEY_ID:}") String keyId,
      @Value("${RAZORPAY_KEY_SECRET:}") String keySecret,@Value("${RAZORPAY_WEBHOOK_SECRET:}") String webhookSecret) {
    this.db=db;this.security=security;this.services=services;this.json=json;this.mode=mode;this.keyId=keyId;this.keySecret=keySecret;this.webhookSecret=webhookSecret;
    if(!Set.of("demo","razorpay","disabled").contains(mode)) throw new IllegalArgumentException("Invalid payment mode");
    if(mode.equals("razorpay")&&(keyId.isBlank()||keySecret.isBlank()||webhookSecret.isBlank())) throw new IllegalArgumentException("Razorpay credentials are required");
  }
  @GetMapping("/config") Map<String,String> config() {return Map.of("mode",mode);}
  private OrderRecord order(String code) {
    if(code==null||!code.matches("FM-[A-F0-9-]{12}")) throw fail(HttpStatus.BAD_REQUEST,"Invalid order code");
    return services.get("ORDER","/internal/orders/"+code,OrderRecord.class);
  }
  private void owner(Principal user,OrderRecord order) {
    if(!user.id().equals(order.customerId())) throw fail(HttpStatus.NOT_FOUND,"Order not found");
  }
  private long paise(BigDecimal amount) {return amount.movePointRight(2).longValueExact();}
  private JsonNode provider(String method,String path,Map<String,Object> data) {
    try {
      var req=HttpRequest.newBuilder(URI.create("https://api.razorpay.com/v1/"+path)).timeout(Duration.ofSeconds(20))
        .header("Authorization","Basic "+Base64.getEncoder().encodeToString((keyId+":"+keySecret).getBytes(StandardCharsets.UTF_8)))
        .header("Content-Type","application/json");
      if(method.equals("POST"))req.POST(HttpRequest.BodyPublishers.ofString(json.writeValueAsString(data)));else req.GET();
      var response=http.send(req.build(),HttpResponse.BodyHandlers.ofString());
      if(response.statusCode()<200||response.statusCode()>=300)throw new IllegalStateException();
      return json.readTree(response.body());
    } catch(Exception e) {throw fail(HttpStatus.BAD_GATEWAY,"Payment provider is unavailable");}
  }
  private void markPaid(String code,String paymentId) {
    services.post("ORDER","/internal/orders/"+code+"/paid",Map.of("paymentId",paymentId),OrderRecord.class);
    db.update("UPDATE payment_records SET status='PAID',provider_payment_id=? WHERE order_code=?",paymentId,code);
  }
  record Checkout(String orderCode) {}
  @PostMapping("/checkout") @Transactional Map<String,Object> checkout(@RequestHeader(value="Authorization",required=false) String auth,@RequestBody Checkout body) {
    OrderRecord order=order(body.orderCode());owner(security.current(auth),order);
    if(order.paymentStatus().equals("PAID")) return Map.of("mode","complete","status","PAID");
    if(!order.status().equals("PENDING_PAYMENT")) throw fail(HttpStatus.CONFLICT,"Order is no longer awaiting payment");
    if(mode.equals("disabled")) throw fail(HttpStatus.SERVICE_UNAVAILABLE,"Payments are disabled");
    var rows=db.queryForList("SELECT * FROM payment_records WHERE order_code=? FOR UPDATE",order.code());
    if(mode.equals("demo")) {
      if(rows.isEmpty())db.update("INSERT INTO payment_records(order_code,amount,status,provider) VALUES(?,?,'CREATED','DEMO')",order.code(),order.total());
      markPaid(order.code(),"DEMO-"+order.code());return Map.of("mode","demo","status","PAID");
    }
    String id;
    if(rows.isEmpty()) {
      id=provider("POST","orders",Map.of("amount",paise(order.total()),"currency","INR","receipt",order.code())).path("id").asText();
      if(id.isBlank())throw fail(HttpStatus.BAD_GATEWAY,"Invalid provider response");
      db.update("INSERT INTO payment_records(order_code,provider_order_id,amount,status,provider) VALUES(?,?,?,'CREATED','RAZORPAY')",order.code(),id,order.total());
    } else {
      id=(String)rows.get(0).get("provider_order_id");
      if(id==null) throw fail(HttpStatus.CONFLICT,"Payment mode changed for this order");
    }
    return Map.of("mode","razorpay","keyId",keyId,"providerOrderId",id,"amount",paise(order.total()),"currency","INR");
  }
  @PostMapping("/verify") @Transactional Map<String,String> verify(@RequestHeader(value="Authorization",required=false) String auth,@RequestBody PaymentCommand p) {
    if(!mode.equals("razorpay"))throw fail(HttpStatus.BAD_REQUEST,"Razorpay is not enabled");
    OrderRecord order=order(p.orderCode());owner(security.current(auth),order);
    var rows=db.queryForList("SELECT provider_order_id FROM payment_records WHERE order_code=?",order.code());
    if(rows.isEmpty()||p.providerOrderId()==null||!p.providerOrderId().equals(rows.get(0).get("provider_order_id"))||
       p.paymentId()==null||!p.paymentId().matches("pay_[A-Za-z0-9]+"))throw fail(HttpStatus.BAD_REQUEST,"Invalid payment details");
    String expected=hmac(keySecret.getBytes(StandardCharsets.UTF_8),(p.providerOrderId()+"|"+p.paymentId()).getBytes(StandardCharsets.UTF_8));
    if(!equal(expected,p.signature()))throw fail(HttpStatus.BAD_REQUEST,"Invalid payment signature");
    JsonNode payment=provider("GET","payments/"+p.paymentId(),Map.of());
    if(!payment.path("status").asText().equals("captured")||!payment.path("order_id").asText().equals(p.providerOrderId())||
       payment.path("amount").asLong()!=paise(order.total())||!payment.path("currency").asText().equals("INR"))
      throw fail(HttpStatus.CONFLICT,"Payment is not yet captured");
    markPaid(order.code(),p.paymentId());return Map.of("status","PAID");
  }
  @PostMapping("/webhook") @Transactional Map<String,String> webhook(@RequestBody byte[] body,@RequestHeader(value="X-Razorpay-Signature",required=false) String sig) {
    if(!mode.equals("razorpay")||!equal(hmac(webhookSecret.getBytes(StandardCharsets.UTF_8),body),sig))throw fail(HttpStatus.UNAUTHORIZED,"Invalid webhook signature");
    try {
      JsonNode event=json.readTree(body);if(!event.path("event").asText().equals("payment.captured"))return Map.of("status","ignored");
      JsonNode payment=event.path("payload").path("payment").path("entity");
      var rows=db.queryForList("SELECT order_code,amount FROM payment_records WHERE provider_order_id=?",payment.path("order_id").asText());
      if(rows.isEmpty())return Map.of("status","ignored");
      if(payment.path("amount").asLong()!=paise((BigDecimal)rows.get(0).get("amount"))||!payment.path("currency").asText().equals("INR"))
        throw fail(HttpStatus.BAD_REQUEST,"Payment amount mismatch");
      markPaid((String)rows.get(0).get("order_code"),payment.path("id").asText());return Map.of("status","ok");
    } catch(org.springframework.web.server.ResponseStatusException e) {throw e;}
      catch(Exception e){throw fail(HttpStatus.BAD_REQUEST,"Invalid webhook payload");}
  }
}
