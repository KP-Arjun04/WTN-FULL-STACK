package lab.students;


import lab.data.*;
import lab.service.*;
import jakarta.validation.Valid;
import org.springframework.data.domain.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import io.swagger.v3.oas.annotations.Operation;
import java.util.List;
@RestController @RequestMapping("/students")
public class StudentController {
    private final StudentService service;
    private final StudentRepository repo;
    public StudentController(StudentService service, StudentRepository repo) { this.service=service; this.repo=repo; }
    @GetMapping @Operation(summary="List students")
    public List<Student> all() { return service.all(); }
    @GetMapping("/{id}") @Operation(summary="Find a student")
    public Student get(@PathVariable Long id) { return service.get(id); }
    @PostMapping @ResponseStatus(HttpStatus.CREATED) @Operation(summary="Register a student")
    public Student create(@Valid @RequestBody Student s) { return service.create(s); }
    @PutMapping("/{id}") @Operation(summary="Update a student")
    public Student update(@PathVariable Long id,@Valid @RequestBody Student s) { return service.update(id,s); }
    @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) @Operation(summary="Delete a student")
    public void delete(@PathVariable Long id) { service.delete(id); }
    @GetMapping("/page") public Page<Student> page(@RequestParam(defaultValue="0") int page,
            @RequestParam(defaultValue="5") int size,@RequestParam(defaultValue="studentName") String sort) {
        if (!List.of("studentName","marks","department").contains(sort)) throw new IllegalArgumentException("Unsupported sort");
        return repo.findAll(PageRequest.of(page,size,Sort.by(sort)));
    }
    @GetMapping("/filter") public List<Student> filter(@RequestParam String department) { return repo.findByDepartment(department); }
    @GetMapping("/name") public List<Student> name(@RequestParam String name) { return repo.findByStudentName(name); }
    @GetMapping("/above") public List<Student> above(@RequestParam Integer marks) { return repo.findByMarksGreaterThan(marks); }
    @GetMapping("/qualified") public List<Student> qualified(@RequestParam Integer minimum,@RequestParam String department) {
        return repo.findQualified(minimum,department);
    }
}
