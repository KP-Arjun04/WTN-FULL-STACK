# Fieldmarket services

The gateway listens on port 8080. Each service is a separately packaged Spring Boot application with its own tables and API.

| Service | Local port | Responsibility |
| --- | --- | --- |
| AuthService | 8081 | Registration, login and JWT issuance |
| FarmerService | 8082 | Farmer and buyer profiles |
| ProductService | 8083 | Catalog, categories, prices and listings |
| InventoryService | 8084 | Available stock and order reservations |
| OrderService | 8085 | Orders, fulfillment and sales reports |
| PaymentService | 8086 | Demo or Razorpay payments and verification |
| NotificationService | 8087 | In-app order notifications |
| Spring Cloud API Gateway | 8080 | Routing, CORS and JWT validation |

Run `node start.mjs` from this directory to build and start all services. Logs are written to `logs/`. Stop with Ctrl+C. The script requires Maven and Java on PATH.

Each service uses a separate local H2 file in `data/services/`. For deployment, set `DATABASE_URL` to a PostgreSQL URL. Services own distinct tables and communicate through internal HTTP endpoints. You can assign a separate database to each service. The Render blueprint uses one PostgreSQL database to reduce cost.

Set the same `APP_JWT_SECRET` and `APP_INTERNAL_KEY` on all services in a deployed environment. Both must be at least 32 characters. Local defaults are for development only. Configure each `AUTH_SERVICE_URL`, `FARMER_SERVICE_URL`, `PRODUCT_SERVICE_URL`, `INVENTORY_SERVICE_URL`, `ORDER_SERVICE_URL`, `PAYMENT_SERVICE_URL` and `NOTIFICATION_SERVICE_URL` when services run on different hosts.

Internal requests require `X-Internal-Key`. The gateway exposes only the public API paths. Order events are stored in an outbox and delivered to NotificationService with retries. Inventory reservations are released when pending orders expire.

Payment configuration and frontend setup are described in the root README.
