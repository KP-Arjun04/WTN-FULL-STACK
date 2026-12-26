package lab.service;


import lab.data.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
@Service @Transactional
public class StudentService {
    private final StudentRepository repo;
    @org.springframework.beans.factory.annotation.Autowired(required=false)
    private org.springframework.context.ApplicationEventPublisher events;
    public StudentService(StudentRepository repo) { this.repo=repo; }
    public Student create(Student s) {
        if (s.marks == null || s.marks < 0 || s.marks > 100) throw new InvalidMarksException("Marks must be 0–100");
        if (repo.existsByEmail(s.email)) throw new DuplicateStudentException("Email already exists");
        s.studentId=null;
        Student saved=repo.save(s);
        if (events != null) events.publishEvent(new lab.events.StudentRegistered(saved.studentId,saved.studentName));
        return saved;
    }
    public List<Student> all() { return repo.findAll(); }
    public Student get(Long id) { return repo.findById(id).orElseThrow(()->new StudentNotFoundException("Student "+id+" not found")); }
    public Student update(Long id, Student s) {
        Student old=get(id);
        if (!old.email.equalsIgnoreCase(s.email) && repo.existsByEmail(s.email)) throw new DuplicateStudentException("Email already exists");
        if (s.marks == null || s.marks < 0 || s.marks > 100) throw new InvalidMarksException("Marks must be 0–100");
        old.studentName=s.studentName; old.department=s.department; old.email=s.email; old.marks=s.marks;
        return repo.save(old);
    }
    public void delete(Long id) { get(id); repo.deleteById(id); }
}
