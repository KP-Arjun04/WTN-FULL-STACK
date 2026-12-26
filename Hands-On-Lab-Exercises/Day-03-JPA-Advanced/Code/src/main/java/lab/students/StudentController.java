package lab.students;
import lab.data.*;
import lab.service.StudentService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.data.domain.*;
import java.util.List;
@RestController
@RequestMapping("/students")
public class StudentController {
  private final StudentService service;
  private final StudentRepository repo;
  public StudentController(StudentService service, StudentRepository repo) { this.service=service; this.repo=repo; }
  @GetMapping public List<Student> all() { return service.all(); }
  @GetMapping("/{id}") public Student get(@PathVariable Long id) { return service.get(id); }
  @PostMapping @ResponseStatus(HttpStatus.CREATED) public Student create(@Valid @RequestBody Student s) { return service.create(s); }
  @PutMapping("/{id}") public Student update(@PathVariable Long id,@Valid @RequestBody Student s) { return service.update(id,s); }
  @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void delete(@PathVariable Long id) { service.delete(id); }
  @GetMapping("/page") public Page<Student> page(@RequestParam(defaultValue="0") int page, @RequestParam(defaultValue="5") int size, @RequestParam(defaultValue="studentName") String sort) {
    return repo.findAll(PageRequest.of(page,size,Sort.by(sort)));
  }
  @GetMapping("/filter") public List<Student> filter(@RequestParam String department) { return repo.findByDepartment(department); }
  @GetMapping("/name") public List<Student> name(@RequestParam String name) { return repo.findByStudentName(name); }
  @GetMapping("/above") public List<Student> above(@RequestParam Integer marks) { return repo.findByMarksGreaterThan(marks); }
  @GetMapping("/qualified") public List<Student> qualified(@RequestParam Integer minimum,@RequestParam String department) { return repo.findQualified(minimum,department); }

}
