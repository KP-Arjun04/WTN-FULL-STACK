# Day 02 code map

This folder is the Maven project root. Run `mvn spring-boot:run` here.

- `pom.xml` — dependencies and Java 17 build settings.
- `src/main/java/` — application classes, grouped by Java package.
- [`src/main/java/lab/data/StudentRepository.java`](src/main/java/lab/data/StudentRepository.java) — built-in JPA CRUD methods and the three custom query methods required by the handout.
- `src/main/resources/` — H2 defaults and MySQL profile settings.
- `Examples/` — the original lab example source.

The `src` folder contains only `main`; `java` contains packages that match each class's declared Java package.
