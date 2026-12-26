# API and Security

Base URL: `http://localhost:8080` through the API Gateway.

| Method | Path | Role |
|---|---|---|
| POST | `/auth/login` | Public demo login |
| GET | `/api/students`, `/api/students/{id}` | Admin, Faculty, Student |
| POST, PUT, DELETE | `/api/students/**` | Admin, Faculty |
| GET | `/api/courses`, `/api/marks` | Admin, Faculty, Student |
| POST, PUT, DELETE | `/api/courses/**`, `/api/marks/**` | Admin, Faculty |

The gateway signs and verifies HS256 JWTs and checks expiration. The Angular interceptor attaches the bearer token to `/api` requests. The included credentials are local demonstration accounts (`admin/admin123`, `faculty/faculty123`, `student/student123`); this sample application does not store users or passwords in a database. Replace demo authentication and the default signing key before deployment. Set `JWT_SECRET` to a private random value of at least 32 bytes.

A Student role can read API data. Admin and Faculty can make changes. Requests without a valid token receive 401; Student write requests receive 403.
