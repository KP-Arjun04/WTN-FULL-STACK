# Day 10 - Spring-Cloud-Gateway

Compare direct service responses with the gateway routes. Start discovery and the gateway.

## Postman

Run requests in the displayed order. Create requests store IDs in collection variables.

Import `Postman/Day-10.postman_collection.json`. See the root README for startup commands and URL settings.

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
mvn -pl api-gateway spring-boot:run

```
Allow discovery to register services. Dashboard: http://localhost:8761. Stop any app using port 8080 before starting the gateway.

