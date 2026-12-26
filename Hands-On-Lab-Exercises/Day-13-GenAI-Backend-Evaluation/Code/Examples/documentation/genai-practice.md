# GenAI and backend evaluation practice

## Generated REST test cases

| Request | Input | Expected |
|---|---|---|
| POST /students | Valid unique email, marks 82 | 201 and generated ID |
| POST /students | Blank name | 400 |
| POST /students | Invalid email | 400 |
| POST /students | Marks 101 | 400 |
| POST /students | Existing email | 409 |
| GET /students/99999 | Missing ID | 404 |
| DELETE /students/{id} | Existing ID | 204 |

Run the JUnit and MockMvc tests to compare these suggestions with actual behavior.

## Exception explanation

The example `StudentNotFoundException` means the requested ID was absent from the repository. Check the ID in the request and the current database records. The controller advice maps this exception to HTTP 404.

## SQL generation and verification

The queries in `database/practice-queries.sql` illustrate filtering, ordering and aggregation. Compare the group counts with a manual count of the inserted rows.

## Service review

The student service centralizes creation and update rules. Its duplicate-email lookup is an additional database call. A database uniqueness constraint would be needed to guarantee uniqueness across simultaneous requests. The update method currently changes the basic student fields. Address and course links are handled by the relationship endpoints.
