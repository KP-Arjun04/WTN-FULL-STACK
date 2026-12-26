package lab.service;

import lab.data.*;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class StudentServiceTest {
    @Mock StudentRepository repo;
    @InjectMocks StudentService service;
    Student student;
    @BeforeEach void setup() {
        student = new Student();
        student.studentId=1L; student.studentName="Maya"; student.department="Computing";
        student.email="maya@example.com"; student.marks=82;
    }
    @Test void createsStudent() {
        when(repo.save(student)).thenReturn(student);
        assertEquals("Maya",service.create(student).studentName);
        verify(repo).save(student);
    }
    @Test void retrievesStudent() {
        when(repo.findById(1L)).thenReturn(Optional.of(student));
        assertSame(student,service.get(1L));
    }
    @Test void missingStudent() {
        assertThrows(StudentNotFoundException.class,()->service.get(99L));
    }
    @Test void deletesStudent() {
        when(repo.findById(1L)).thenReturn(Optional.of(student));
        service.delete(1L);
        verify(repo).deleteById(1L);
    }
    @Test void rejectsInvalidMarks() {
        student.marks=101;
        assertThrows(InvalidMarksException.class,()->service.create(student));
    }
    @Test void rejectsDuplicateEmail() {
        when(repo.existsByEmail(student.email)).thenReturn(true);
        assertThrows(DuplicateStudentException.class,()->service.create(student));
    }
}
