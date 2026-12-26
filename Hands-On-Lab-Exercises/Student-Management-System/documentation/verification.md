# Verification record

- Backend: `mvn test` passed 15 tests across StudentService, Student API, Kafka registration-event integration, and JWT token validation.
- Frontend: `npm run build` completed. Angular reported that the initial bundle exceeds the configured 512 kB budget; this is a size warning and did not fail the build.
- Dependencies: install with `npm ci` using the checked-in lockfile. The current Angular dependency tree reports advisories during install; review and update dependencies before a production deployment.
