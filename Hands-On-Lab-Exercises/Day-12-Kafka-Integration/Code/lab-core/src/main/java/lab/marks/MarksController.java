package lab.marks;


import lab.data.*;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;
@RestController @RequestMapping("/marks")
public class MarksController {
    public record Input(@NotNull Long studentId, @NotNull @Min(0) @Max(100) Integer marks) {}
    private final MarkRepository repo;
    public MarksController(MarkRepository repo) { this.repo=repo; }
    @GetMapping public List<MarkRecord> all() { return repo.findAll(); }
    @GetMapping("/{id}") public MarkRecord get(@PathVariable Long id) { return repo.findById(id).orElseThrow(()->new lab.service.StudentNotFoundException("Marks not found")); }
    @PostMapping public MarkRecord save(@Valid @RequestBody Input input) {
        MarkRecord r=new MarkRecord(); r.studentId=input.studentId(); r.marks=input.marks(); return repo.save(r);
    }
}
