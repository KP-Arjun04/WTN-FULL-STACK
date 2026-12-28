package in.fieldmarket.notification;

import in.fieldmarket.shared.Security;
import static in.fieldmarket.shared.Contracts.*;
import static in.fieldmarket.shared.Security.*;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.Value;
import java.util.*;

@RestController
public class NotificationController {
  private final JdbcTemplate db; private final Security security; private final boolean mailEnabled;
  public NotificationController(JdbcTemplate db,Security security,@Value("${app.mail-enabled}") boolean mailEnabled) {this.db=db;this.security=security;this.mailEnabled=mailEnabled;}
  @PostMapping("/internal/events") Map<String,String> receive(@RequestBody Event event) {
    try {db.update("INSERT INTO notifications(event_id,recipient,title,message,order_code,email_status) VALUES(?,?,?,?,?,?)",event.id(),event.recipient(),event.title(),event.message(),event.orderCode(),mailEnabled?"PENDING":"DISABLED");}
    catch(DuplicateKeyException ignored) {}
    return Map.of("status","accepted");
  }
  @GetMapping("/api/notifications") List<Map<String,Object>> list(@RequestHeader(value="Authorization",required=false) String auth) {
    String id=security.current(auth).id();
    return db.queryForList("SELECT event_id id,title,message,order_code,read_flag,created_at FROM notifications WHERE recipient=? ORDER BY created_at DESC",id);
  }
  @PatchMapping("/api/notifications/{id}") Map<String,String> read(@RequestHeader(value="Authorization",required=false) String auth,@PathVariable String id) {
    if(db.update("UPDATE notifications SET read_flag=TRUE WHERE event_id=? AND recipient=?",id,security.current(auth).id())==0) throw fail(HttpStatus.NOT_FOUND,"Notification not found");
    return Map.of("status","read");
  }
}
