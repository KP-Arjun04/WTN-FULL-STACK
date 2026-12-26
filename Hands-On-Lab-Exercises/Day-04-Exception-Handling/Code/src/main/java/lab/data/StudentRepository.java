package lab.data;


import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.util.List;
public interface StudentRepository extends JpaRepository<Student,Long> {
    List<Student> findByDepartment(String department);
    List<Student> findByStudentName(String studentName);
    List<Student> findByMarksGreaterThan(Integer marks);
    boolean existsByEmail(String email);
    @Query("select s from Student s where s.marks >= :minimum and s.department = :department")
    List<Student> findQualified(@Param("minimum") Integer minimum, @Param("department") String department);
}
