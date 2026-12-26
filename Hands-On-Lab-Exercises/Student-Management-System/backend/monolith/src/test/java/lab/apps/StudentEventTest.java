package lab.apps;

import lab.data.*;
import lab.service.StudentService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.kafka.test.context.EmbeddedKafka;
import java.time.Duration;
import static org.awaitility.Awaitility.await;
import static org.junit.jupiter.api.Assertions.assertEquals;

@SpringBootTest(properties={
    "lab.kafka.enabled=true",
    "lab.kafka.consumer=true",
    "spring.datasource.url=jdbc:h2:mem:kafkalab;DB_CLOSE_DELAY=-1",
    "spring.kafka.consumer.auto-offset-reset=earliest",
    "spring.kafka.producer.value-serializer=org.springframework.kafka.support.serializer.JsonSerializer",
    "spring.kafka.consumer.value-deserializer=org.apache.kafka.common.serialization.StringDeserializer",
    "spring.kafka.consumer.key-deserializer=org.apache.kafka.common.serialization.StringDeserializer"
})
@EmbeddedKafka(partitions=1,topics="student-events",bootstrapServersProperty="spring.kafka.bootstrap-servers",kraft=true)
class StudentEventTest {
    @Autowired StudentService students;
    @Autowired MarkRepository marks;
    @Test void registrationCreatesInitialMarksRecord() {
        Student student=new Student();
        student.studentName="Kafka Lab"; student.department="Computing";
        student.email="kafka.lab@example.com"; student.marks=82;
        Student saved=students.create(student);
        await().atMost(Duration.ofSeconds(30)).until(()->marks.existsById(saved.studentId));
        assertEquals(0,marks.findById(saved.studentId).orElseThrow().marks);
    }
}
