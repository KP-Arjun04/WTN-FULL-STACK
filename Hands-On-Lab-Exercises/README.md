# WTN day-wise code

Each day has its own folder, source examples from the lab, a Postman collection and a short guide.

| Days | Code to open |
|---|---|
| 01–07 | `Code` — standalone Spring Boot project |
| 08–12 | `Code` — Spring Boot microservices project |
| 13–14 | `Code` — backend evaluation and mini project |
| 15–21, 23–33 | `Code` — original React, TypeScript or Angular examples |
| 22 | `Code` — React and Node examples |

The frontend days use their respective languages. Their Postman requests check the supporting API, where relevant. The UI exercises require the frontend tools in `Frontend-Reference`.

## Check a Java day in Postman

1. Install Java 17 and Maven.
2. Open the day folder, then open a terminal in `Code`.
3. Run `mvn spring-boot:run`. Keep the terminal open.
4. Import that day's `Postman/Day-XX.postman_collection.json` into Postman. Import and select `Local.postman_environment.json` from this root folder.
5. Send requests in order. The create request saves the student ID automatically. Inspect the response and Tests tab.
6. Stop the application with Ctrl+C before starting the next day.

The standalone Java apps use an in-memory H2 database on port 8080. Run `mvn test` in the app directory for its Maven tests.

## Microservices days

Open `Code` inside the selected day. Run `mvn install -DskipTests` once. Follow that day's README for the modules and profiles to start in separate terminals. Day 12 also requires Docker Compose for Kafka. Stop services from previous days before reusing their ports.

## Frontend days

Use `Code` to locate that day's example files. For a complete application, start Day 01 or Day 14 for the supporting API, then use `Frontend-Reference` as follows.

- React: in `Frontend-Reference/react`, run `npm install` and `npm run dev`.
- Angular: in `Frontend-Reference/angular`, run `npm install` and `npm start`.
- TypeScript: in `Frontend-Reference/typescript`, run `npm install`, `npm run build` and `npm start`.
- Node: in `Frontend-Reference/node-labs`, run `npm start` for the Day 22 HTTP requests.

Frontend-only exercises cannot be verified completely in Postman. Follow the day guide for browser or command-line checks.

## Source

The day names and examples come from the workspace's `Hands-On-Lab-Exercises` copy. Standalone Java apps were prepared from the shared lab implementation to make individual days runnable.
## Full project after Day 33

Open `Student-Management-System/` for the integrated student management application, including the Angular frontend, Java microservices, JWT login, Kafka, database setup, Postman collection and architecture documentation.
