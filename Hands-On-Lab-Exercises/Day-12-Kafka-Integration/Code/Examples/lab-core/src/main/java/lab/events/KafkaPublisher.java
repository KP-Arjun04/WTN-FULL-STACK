package lab.events;


import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.event.EventListener;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;
@Component @ConditionalOnProperty(name="lab.kafka.enabled",havingValue="true")
public class KafkaPublisher {
    private final KafkaTemplate<Object,Object> kafka;
    public KafkaPublisher(KafkaTemplate<Object,Object> kafka) { this.kafka=kafka; }
    @EventListener public void publish(StudentRegistered event) { kafka.send("student-events",event.studentId().toString(),event); }
}
