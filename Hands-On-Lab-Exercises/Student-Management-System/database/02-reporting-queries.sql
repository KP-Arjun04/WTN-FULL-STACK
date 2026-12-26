-- Run against studentdb after creating student records.
USE studentdb;
SELECT student_id, student_name, department, marks FROM student ORDER BY student_name;
SELECT department, COUNT(*) AS student_count, AVG(marks) AS average_marks FROM student GROUP BY department;
SELECT student_id, student_name FROM student WHERE marks >= 40 ORDER BY marks DESC;
