# Fieldmarket

A React marketplace for farmers, customers, retailers and wholesalers. The backend runs seven Spring Boot services behind a Spring Cloud API Gateway.

## Architecture

| Service | Port | Responsibility |
| --- | --- | --- |
| AuthService | 8081 | Registration, sign in and JWT issuance |
| FarmerService | 8082 | Account and farm profiles |
| ProductService | 8083 | Categories, listings and prices |
| InventoryService | 8084 | Stock and reservations |
| OrderService | 8085 | Orders, delivery stages and sales reports |
| PaymentService | 8086 | Demo and Razorpay payment processing |
| NotificationService | 8087 | In-app order notifications |
| API Gateway | 8080 | Public routing, CORS and JWT validation |

Each service uses its own MySQL database. Internal HTTP calls carry a shared service key. Order notifications use an outbox with retries. Previous H2 data is not migrated automatically.

## Run locally

Install Node.js 20 or later, Java 17, Maven 3.9 or later, and MySQL Server with the mysql command-line client. Open two terminals in the project root.

Copy backend/services/.env.example to backend/services/.env.local and enter your MySQL connection details. The launcher reads this private local file, with environment variables taking precedence. The local account needs permission to create databases and tables. Set MYSQL_CLI if the client is not on PATH.

In the first terminal, build and start the services

```powershell
cd backend/services
node start.mjs
```

Wait for the gateway to report ready. Logs are in `backend/services/logs/`.

In the second terminal, start the storefront

```powershell
cd frontend
npm ci
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). Vite forwards API requests to the gateway. Stop each terminal with Ctrl+C. To restart without rebuilding, run `node start.mjs --no-build`.

The launcher creates fieldmarket_auth, fieldmarket_farmer, fieldmarket_product, fieldmarket_inventory, fieldmarket_order, fieldmarket_payment and fieldmarket_notification by default. Set MYSQL_DATABASE_PREFIX to change the prefix. Previous H2 data is not copied. Local JWT keys and payment mode are for development.

## Try the marketplace

1. Register a farmer from **List produce** or **Choose your workspace**.
2. In **My produce**, add organic rice with 100 kg of stock.
3. Register a retailer, add the rice to the bag and set the quantity to 50.
4. Confirm the demo order. No money is charged.
5. Use **Orders** to track delivery. The farmer can advance each delivery stage.
6. The farmer dashboard shows paid sales and stock and exports a CSV. **Notifications** shows order updates.

## Frontend routes and verification

Public pages use `/`, `/market`, `/farmers`, `/business` and `/story`. Signed-in workspaces use `/workspace` and role-specific paths such as `/workspace/listings`, `/workspace/orders` and `/workspace/profile`. Direct workspace links require sign-in.

Run the frontend checks from `frontend` with `npm test` and `npm run build`.

For an isolated backend scenario, run the following from the project root in PowerShell.

```powershell
cd backend/services
node start.mjs --no-build --ephemeral --port-offset=10000
```

After the gateway reports ready, open a second terminal at the project root and run

```powershell
./tests/marketplace-smoke.ps1
```

The test uses uniquely named MySQL databases on ports 18080–18087, demo payments and disabled email. It checks registration, listing, a 50 kg purchase, stock, delivery, notifications and reports. Stop the test services with Ctrl+C to remove the test databases. A forced termination can leave databases named `fm_test_...` behind. The regular local databases are untouched.

## Marketplace policies

The footer links to Terms of Service, Privacy Notice and Orders & Refunds. New registrations require agreement to terms version 1.0. The auth service records the version and acceptance time in `auth_terms_acceptances`. Existing accounts are not recorded as having accepted retroactively.

Before a public launch, have the operator review the policy wording and set `VITE_OPERATOR_NAME` and `VITE_SUPPORT_EMAIL` in the frontend build environment. Confirm the actual retention periods, refund process and applicable legal requirements. The text is in `frontend/src/LegalPages.jsx`.

## Email notifications

The farmer and buyer receive in-app notifications for confirmed orders and delivery updates. Email delivery is available through NotificationService when SMTP is configured.

Set these environment variables on NotificationService to enable email

```text
APP_MAIL_ENABLED=true
APP_MAIL_FROM=orders@your-domain.example
SPRING_MAIL_HOST=your-smtp-host
SPRING_MAIL_PORT=587
SPRING_MAIL_USERNAME=your-smtp-username
SPRING_MAIL_PASSWORD=your-smtp-password
SMTP_AUTH=true
SMTP_STARTTLS=true
```

Use an address authorized by your SMTP provider. Email is disabled by default. Events created while email is disabled remain in the in-app inbox. Failed deliveries are retried up to five times. Keep SMTP credentials on the server.

## Payments

PaymentService defaults to `APP_PAYMENT_MODE=demo` locally. Set it to `disabled` to turn off checkout.

For Razorpay, set `APP_PAYMENT_MODE=razorpay`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` and `RAZORPAY_WEBHOOK_SECRET` on PaymentService. Configure the provider webhook at `https://YOUR-GATEWAY/api/payments/webhook` for `payment.captured`. The API verifies signatures, amounts and currency. Live payments require provider credentials and have not been verified here. A capture after a reservation expires requires manual reconciliation and a refund through the provider.

Unpaid orders reserve stock for 20 minutes. Expired reservations return stock. Inventory also releases orphan reservations after 30 minutes.

## Render and Vercel

The included render.yaml defines seven private services and one public gateway. These resources can incur charges. Provision MySQL separately and create the seven databases listed above. Use a dedicated application account with access to those databases. Set MYSQL_HOST, MYSQL_USER and MYSQL_PASSWORD for each service in Render. Configure certificate trust for MYSQL_SSL_MODE=VERIFY_IDENTITY.

The blueprint generates shared `APP_JWT_SECRET` and `APP_INTERNAL_KEY` values and disables payments until configured. Set `APP_CORS_ORIGINS` on the gateway to your Vercel URL. Keep provider credentials on PaymentService.

Import `frontend/` into Vercel and set `VITE_API_URL` to `https://YOUR-GATEWAY.onrender.com/api`. The value is read at build time.

See [Render Blueprint reference](https://render.com/docs/blueprint-spec) for deployment configuration. No resources have been deployed by this project setup.
