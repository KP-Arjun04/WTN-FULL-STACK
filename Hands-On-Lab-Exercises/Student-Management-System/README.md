# WTN Student Management System

End-to-end project assembled for the final project section of the WTN Full Stack lab handout. It includes an Angular dashboard, Spring Boot student/course/marks services, Eureka discovery, API Gateway, JWT login with roles, Kafka registration events, a circuit breaker, MySQL scripts, Postman collection, and architecture notes.

## Prerequisites

- Java 17 and Maven 3.9+
- Node.js 20 and npm
- Docker Desktop with Compose (Kafka and optional MySQL)

## Start

1. Start Kafka and MySQL from this folder: `docker compose up -d`.
2. In `backend`, build all modules: `mvn clean install`.
3. Start Eureka: `mvn -pl eureka-server spring-boot:run`.
4. Start Course, Student, and Marks services in separate terminals from `backend`, each with `mvn -pl course-service spring-boot:run -Dspring-boot.run.profiles=cloud,discovery` (replace module name for the other services). The default database is isolated in-memory H2.
5. Start the API Gateway: `mvn -pl api-gateway spring-boot:run`.
6. For Kafka events, set `LAB_KAFKA=true` in the Student and Marks service terminals before starting them. When using MySQL, set `DB_PASSWORD`, then add the `mysql` profile to each service command.
7. In `frontend`, run `npm install` once and `npm start`. Open `http://localhost:4200`.
8. Sign in with `admin/admin123`, `faculty/faculty123`, or `student/student123`. Student accounts have read-only access; Admin and Faculty can create and delete records.

Set a private JWT key in the gateway environment as `JWT_SECRET`; the checked-in fallback is for local demonstration only. API requests from Postman must first call `POST /auth/login` and send the returned token as `Authorization: Bearer <accessToken>`.

## Verification

Import `postman/Student-Management-System.postman_collection.json`. Requests cover login, students, courses, marks, and role enforcement. Browse OpenAPI per service at `/swagger-ui.html` on ports 8081–8083. The backend Maven modules include service and integration tests; run `mvn test` from `backend`.

See `documentation/architecture.md` and `documentation/api-and-security.md` for architecture, endpoints, events, and role behavior. SQL setup and reporting queries are in `database/`.
