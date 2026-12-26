# Day 11 - Resilience4j

With discovery and the course service running, call the lookup. Stop the course service and repeat to observe the empty fallback and console events.

## Postman

Run requests in the displayed order. Create requests store IDs in collection variables.

Import `Postman/Day-11.postman_collection.json`. See the root README for startup commands and URL settings.

## Submission checklist

- [ ] Start the required application or applications.
- [ ] Send each request and inspect the status, response body and Tests tab.
- [ ] Complete the day exercise above and record your observations.

## Run this day

In **Code**, run `mvn install -DskipTests`. Start each module in a separate terminal from that directory.

```powershell
mvn -pl eureka-server spring-boot:run
mvn -pl student-service spring-boot:run -Dspring-boot.run.profiles=cloud
mvn -pl course-service spring-boot:run -Dspring-boot.run.profiles=cloud
mvn -pl marks-service spring-boot:run -Dspring-boot.run.profiles=cloud

```
Allow discovery to register services. Dashboard: http://localhost:8761. Stop any app using port 8080 before starting the gateway.
After checking the lookup, stop course-service and repeat the lookup to observe the fallback. The direct course request requires course-service to be running.

