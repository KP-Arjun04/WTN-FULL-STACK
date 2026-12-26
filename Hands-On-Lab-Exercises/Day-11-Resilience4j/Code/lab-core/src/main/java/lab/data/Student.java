package lab.data;


import jakarta.persistence.*;
import jakarta.validation.constraints.*;
@Entity
public class Student {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long studentId;
    @NotBlank public String studentName;
    @NotBlank public String department;
    @NotBlank @Email public String email;
    @NotNull @Min(0) @Max(100) public Integer marks;
    @OneToOne(cascade=CascadeType.ALL, orphanRemoval=true) public Address address;
    @ManyToOne public Department departmentEntity;
    @ManyToMany(fetch=FetchType.EAGER) public java.util.Set<Course> courses = new java.util.HashSet<>();
}
