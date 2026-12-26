package lab.remote;


import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.*;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import lab.data.Course;
import java.util.List;
@RestController @RequestMapping("/available-courses")
public class CourseLookup {
    private final CourseClient client;
    public CourseLookup(CourseClient client) { this.client=client; }
    @GetMapping @CircuitBreaker(name="courses",fallbackMethod="fallback")
    public List<Course> list() { return client.courses(); }
    public List<Course> fallback(Throwable error) { return List.of(); }
}
