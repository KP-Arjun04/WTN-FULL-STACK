package lab.events;


import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import lab.data.MarkRecord;
import lab.data.MarkRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
@Component @ConditionalOnProperty(name="lab.kafka.consumer",havingValue="true")
public class KafkaListenerService {
    private final MarkRepository marks;
    private final ObjectMapper mapper;
    public KafkaListenerService(MarkRepository marks,ObjectMapper mapper) { this.marks=marks; this.mapper=mapper; }
    @KafkaListener(topics="student-events",groupId="marks-service")
    public void receive(String message) throws Exception {
        StudentRegistered event=mapper.readValue(message,StudentRegistered.class);
        MarkRecord record=new MarkRecord();
        record.studentId=event.studentId(); record.marks=0;
        if(!marks.existsById(record.studentId)) marks.save(record);
        System.out.println("Student registration: "+event);
    }
}
