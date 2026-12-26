# Day 08 - Convert-to-Microservices

Start the three services separately and compare their direct responses.

## Postman

Run requests in the displayed order. Create requests store IDs in collection variables.

Import `Postman/Day-08.postman_collection.json`. See the root README for startup commands and URL settings.

## Submission checklist

- [ ] Start the required application or applications.
- [ ] Send each request and inspect the status, response body and Tests tab.
- [ ] Complete the day exercise above and record your observations.

## Run this day

In **Code**, run `mvn install -DskipTests`. Start each module in a separate terminal from that directory.

```powershell
mvn -pl student-service spring-boot:run
mvn -pl course-service spring-boot:run
mvn -pl marks-service spring-boot:run

```

