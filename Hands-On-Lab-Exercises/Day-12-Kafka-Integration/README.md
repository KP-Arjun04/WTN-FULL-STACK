# Day 12 - Kafka-Integration

Start the Kafka broker and enable the project Kafka settings. Register a student and inspect the event consumer output.

## Postman

Run requests in the displayed order. Create requests store IDs in collection variables.

Import `Postman/Day-12.postman_collection.json`. See the root README for startup commands and URL settings.

## Submission checklist

- [ ] Start the required application or applications.
- [ ] Send each request and inspect the status, response body and Tests tab.
- [ ] Complete the day exercise above and record your observations.

## Run this day

In **Code**, run `mvn install -DskipTests`. Start each module in a separate terminal from that directory.

```powershell
$env:LAB_KAFKA = 'true'
mvn -pl student-service spring-boot:run
$env:LAB_KAFKA = 'true'
mvn -pl marks-service spring-boot:run

```
Start Kafka first with Docker Compose. Set `DB_PASSWORD` in the terminal before `docker compose up -d kafka` because the Compose file also defines MySQL. Inspect the consumer logs after creating a student.

