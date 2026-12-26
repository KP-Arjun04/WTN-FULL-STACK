package lab.remote;


import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import lab.data.Course;
import java.util.List;
@FeignClient(name="course-service") public interface CourseClient {
    @GetMapping("/courses") List<Course> courses();
}
