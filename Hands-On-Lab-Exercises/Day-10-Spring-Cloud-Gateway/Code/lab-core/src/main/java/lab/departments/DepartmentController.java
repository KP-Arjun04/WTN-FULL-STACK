package lab.departments;


import lab.data.*;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController @RequestMapping("/departments")
public class DepartmentController {
    private final DepartmentRepository repo;
    public DepartmentController(DepartmentRepository repo) { this.repo=repo; }
    @GetMapping public List<Department> all() { return repo.findAll(); }
    @PostMapping public Department create(@RequestBody Department d) { d.id=null; return repo.save(d); }
}
