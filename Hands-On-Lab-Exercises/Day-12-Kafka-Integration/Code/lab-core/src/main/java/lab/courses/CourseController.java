package lab.courses;


import lab.data.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import java.util.List;
@RestController @RequestMapping("/courses")
public class CourseController {
    private final CourseRepository repo;
    public CourseController(CourseRepository repo) { this.repo=repo; }
    @GetMapping public List<Course> all() { return repo.findAll(); }
    @GetMapping("/{id}") public Course get(@PathVariable Long id) { return repo.findById(id).orElseThrow(()->new lab.service.StudentNotFoundException("Course not found")); }
    @PostMapping @ResponseStatus(HttpStatus.CREATED) public Course create(@RequestBody Course c) { c.id=null; return repo.save(c); }
    @PutMapping("/{id}") public Course update(@PathVariable Long id,@RequestBody Course c) { Course old=get(id); old.name=c.name; return repo.save(old); }
    @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void delete(@PathVariable Long id) { get(id); repo.deleteById(id); }
}
