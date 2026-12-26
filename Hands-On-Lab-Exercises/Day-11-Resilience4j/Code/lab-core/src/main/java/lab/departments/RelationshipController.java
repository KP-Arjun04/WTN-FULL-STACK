package lab.departments;

import lab.data.*;
import lab.service.StudentNotFoundException;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/relationships")
public class RelationshipController {
    private final StudentRepository students;
    private final DepartmentRepository departments;
    private final CourseRepository courses;
    public RelationshipController(StudentRepository students, DepartmentRepository departments, CourseRepository courses) {
        this.students=students; this.departments=departments; this.courses=courses;
    }
    @PutMapping("/students/{id}/department/{departmentId}")
    public Student department(@PathVariable Long id,@PathVariable Long departmentId) {
        Student s=students.findById(id).orElseThrow(()->new StudentNotFoundException("Student not found"));
        s.departmentEntity=departments.findById(departmentId).orElseThrow(()->new StudentNotFoundException("Department not found"));
        s.department=s.departmentEntity.name;
        return students.save(s);
    }
    @PutMapping("/students/{id}/courses/{courseId}")
    public Student course(@PathVariable Long id,@PathVariable Long courseId) {
        Student s=students.findById(id).orElseThrow(()->new StudentNotFoundException("Student not found"));
        s.courses.add(courses.findById(courseId).orElseThrow(()->new StudentNotFoundException("Course not found")));
        return students.save(s);
    }
    @PutMapping("/students/{id}/address")
    public Student address(@PathVariable Long id,@RequestBody Address address) {
        Student s=students.findById(id).orElseThrow(()->new StudentNotFoundException("Student not found"));
        address.id=null; s.address=address; return students.save(s);
    }
}
