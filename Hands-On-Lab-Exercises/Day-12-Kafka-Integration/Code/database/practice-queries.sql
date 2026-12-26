-- Run after starting the monolith with the mysql profile and adding students.
USE studentdb;
SELECT student_id, student_name, department, marks FROM student ORDER BY student_name;
SELECT student_name, marks FROM student WHERE marks > 70 ORDER BY marks DESC;
SELECT department, COUNT(*) AS student_count, AVG(marks) AS average_marks
FROM student GROUP BY department;
SELECT student_id, student_name FROM student WHERE department = 'Computing';
