package app;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.util.*;
import java.util.concurrent.atomic.AtomicLong;

@RestController
@RequestMapping("/students")
public class StudentController {
    private final Map<Long, Student> students = new LinkedHashMap<>();
    private final AtomicLong sequence = new AtomicLong();

    @GetMapping
    public synchronized List<Student> all() {
        return new ArrayList<>(students.values());
    }

    @GetMapping("/{id}")
    public synchronized Student get(@PathVariable Long id) {
        Student student = students.get(id);
        if (student == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found");
        return student;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public synchronized Student create(@RequestBody Student input) {
        long id = sequence.incrementAndGet();
        Student saved = new Student(id, input.studentName(), input.department(), input.email(), input.marks());
        students.put(id, saved);
        return saved;
    }

    @PutMapping("/{id}")
    public synchronized Student update(@PathVariable Long id, @RequestBody Student input) {
        get(id);
        Student saved = new Student(id, input.studentName(), input.department(), input.email(), input.marks());
        students.put(id, saved);
        return saved;
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public synchronized void delete(@PathVariable Long id) {
        get(id);
        students.remove(id);
    }
}
