package lab.data;


import jakarta.persistence.*;
@Entity public class MarkRecord {
    @Id public Long studentId;
    public Integer marks;
}
