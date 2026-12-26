# Student Management architecture

## Monolith

```mermaid
flowchart LR
  UI[React or Angular] --> API[Spring REST controllers]
  API --> S[Student service]
  API --> C[Course and department modules]
  API --> M[Marks module]
  S --> R[Spring Data repositories]
  C --> R
  M --> R
  R --> DB[(Student database)]
```

The modules share a process and database. Student records can reference one address, one department and multiple courses. A department can reference many students.

## Microservices

```mermaid
flowchart LR
  UI[React or Angular] --> G[API Gateway :8080]
  G --> S[Student :8081]
  G --> C[Course :8082]
  G --> M[Marks :8083]
  S -->|Feign and load balancer| C
  S -->|registration event| K[Kafka student-events]
  K --> M
  S --> DS[(studentdb)]
  C --> DC[(courseservicedb)]
  M --> DM[(marksservicedb)]
  S -. registers .-> E[Eureka :8761]
  C -. registers .-> E
  M -. registers .-> E
  G -. discovers .-> E
```

The Student service calls the Course service through OpenFeign. Resilience4j wraps that call and provides an empty-list fallback. The Marks service creates an initial marks record when it receives a registration event. Each service uses its own database in the MySQL profile.
