# Day 02 - Spring-Data-JPA

Create a student, inspect query results and compare the records with the database.

## Postman

Run requests in the displayed order. Create requests store IDs in collection variables.

Import `Postman/Day-02.postman_collection.json`. See the root README for startup commands and URL settings.

## Submission checklist

- [ ] Start the required application or applications.
- [ ] Send each request and inspect the status, response body and Tests tab.
- [ ] Complete the day exercise above and record your observations.

## Run this day

Open a terminal in **Code** and run `mvn spring-boot:run`. Java 17 and Maven are required. The API starts on port 8080 with H2.

## Optional MySQL exercise

Create a local `studentdb` database. Set `DB_USER` and `DB_PASSWORD` in the terminal, then run `mvn spring-boot:run -Dspring-boot.run.profiles=mysql`. The default profile uses H2.
## Repository methods

Open [`Code/src/main/java/lab/data/StudentRepository.java`](Code/src/main/java/lab/data/StudentRepository.java). It extends `JpaRepository<Student, Long>`, which supplies `save`, `findAll`, `findById` and `deleteById`. The file also defines `findByDepartment`, `findByStudentName` and `findByMarksGreaterThan`.
