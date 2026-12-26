# Student Management System Architecture

```mermaid
flowchart LR
  U[Angular 18 UI] -->|JWT Bearer| G[Spring Cloud Gateway :8080]
  G --> S[Student service :8081]
  G --> C[Course service :8082]
  G --> M[Marks service :8083]
  S -->|Feign + Resilience4j| C
  S -->|StudentRegistered event| K[(Kafka)]
  K --> M
  S --> DS[(studentdb)]
  C --> DC[(courseservicedb)]
  M --> DM[(marksservicedb)]
  S -.registers.-> E[Eureka :8761]
  C -.registers.-> E
  M -.registers.-> E
  G -.discovers.-> E
```

## Modules and data

- `student-service`: student registration, profile, CRUD, department query and available-course lookup.
- `course-service`: course catalogue CRUD.
- `marks-service`: marks CRUD and Kafka registration-event consumer.
- `api-gateway`: service routes, demo login, HS256 JWT validation and role checks.
- `eureka-server`: local service registry.
- `frontend`: Angular Material dashboard for students, courses and marks.
- Databases are isolated by service. Student records include name, department, email and marks; course rows contain course name; marks rows map student ID to marks.

The student service sends `StudentRegistered` to `student-events`; the marks service consumes it and creates an initial zero-mark record. Course lookup is protected by a Resilience4j circuit breaker with an empty-list fallback.
