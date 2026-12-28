package in.fieldmarket.notification;

import in.fieldmarket.shared.ServiceClient;
import static in.fieldmarket.shared.Contracts.*;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import jakarta.annotation.PostConstruct;
import java.sql.Timestamp;
import java.time.Instant;

@Component
public class EmailDelivery {
  private final JdbcTemplate db; private final ServiceClient services;
  private final ObjectProvider<JavaMailSender> senders;
  private final boolean enabled; private final String from;
  public EmailDelivery(JdbcTemplate db,ServiceClient services,ObjectProvider<JavaMailSender> senders,
      @Value("${app.mail-enabled}") boolean enabled,@Value("${app.mail-from}") String from) {
    this.db=db;this.services=services;this.senders=senders;this.enabled=enabled;this.from=from;
  }
  @PostConstruct void validate() {
    if(enabled && (from.isBlank() || senders.getIfAvailable()==null))
      throw new IllegalStateException("Email requires APP_MAIL_FROM and SPRING_MAIL_HOST");
  }
  @Scheduled(fixedDelay=10000) void deliver() {
    if(!enabled) return;
    var now=Timestamp.from(Instant.now());
    var rows=db.queryForList("SELECT event_id,recipient,title,message,order_code,email_attempts FROM notifications WHERE email_status IN ('PENDING','SENDING') AND next_attempt<=? ORDER BY created_at LIMIT 30",now);
    for(var row:rows) {
      String id=(String)row.get("event_id");
      int attempts=((Number)row.get("email_attempts")).intValue()+1;
      Timestamp lease=Timestamp.from(Instant.now().plusSeconds(300));
      int claimed=db.update("UPDATE notifications SET email_status='SENDING',email_attempts=?,next_attempt=? WHERE event_id=? AND email_status IN ('PENDING','SENDING') AND next_attempt<=?",attempts,lease,id,now);
      if(claimed==0) continue;
      try {
        Profile profile=services.get("FARMER","/internal/profiles/"+row.get("recipient"),Profile.class);
        OrderView order=services.get("ORDER","/internal/orders/"+row.get("order_code")+"/notifications/"+row.get("recipient"),OrderView.class);
        SimpleMailMessage mail=new SimpleMailMessage();
        mail.setFrom(from);mail.setTo(profile.email());mail.setSubject("Fieldmarket · "+row.get("title"));
        mail.setText(OrderEmail.format(profile,order,(String)row.get("title"),(String)row.get("message")));
        senders.getObject().send(mail);
        db.update("UPDATE notifications SET email_status='SENT' WHERE event_id=?",id);
      } catch(RuntimeException e) {
        String status=attempts>=5?"FAILED":"PENDING";
        Timestamp retry=Timestamp.from(Instant.now().plusSeconds(Math.min(3600,30L*(1L<<Math.min(attempts,7)))));
        db.update("UPDATE notifications SET email_status=?,next_attempt=? WHERE event_id=?",status,retry,id);
      }
    }
  }
}
