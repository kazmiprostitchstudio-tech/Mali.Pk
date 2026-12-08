# Mali.pk Control Center

The repository contains the administrator interface at the repository root, the public React application in `frontend/`, and the Express/MongoDB API in `backend/`.

## Run locally

1. Copy `backend/.env.example` to `backend/.env` and configure MongoDB, distinct JWT secrets (at least 32 characters each), the owner admin email/password, Cloudinary, and SMTP as needed.
2. Create the sole authorized administrator with `npm --prefix backend run seed`. The admin password is stored as a bcrypt hash by the user model; do not put credentials in source control or share them in chat.
3. Start the API with `npm --prefix backend run dev`.
4. In a separate terminal, install root dependencies if needed and run `npm run dev`. The Vite development server proxies `/api` to `http://localhost:5000`.
5. To start the public storefront, run `npm --prefix frontend run dev`. Set `VITE_API_URL` in `frontend/.env` to the API's `/api/v1` URL when it is not same-origin.

The admin UI authenticates against the API, accepts only the email configured in `ADMIN_EMAIL`, and keeps access tokens in memory. Refresh tokens are HTTP-only cookies. Admin APIs also enforce the admin role on the server.

## Uploads

Provider applications, community posts, and product images use in-memory Multer uploads with file-size/type checks. Configure Cloudinary credentials in `backend/.env`; uploads return an explicit service-unavailable error until Cloudinary is configured.

## Checkout payments

Cash on delivery is always available. Bank transfer, JazzCash, and Easypaisa appear at checkout only after their destination account name and number are configured in `backend/.env`. Customers submit a transfer reference; an administrator must verify it in the Payments section before it is marked paid. These wallet/bank methods are manual transfers, not automatic gateway settlement.

Safepay hosted checkout is enabled only when `SAFEPAY_SECRET_KEY`, `SAFEPAY_API_KEY`, and `SAFEPAY_WEBHOOK_SECRET` are configured. Use `SAFEPAY_ENVIRONMENT=sandbox` while testing; switch to `production` only after Safepay approves the merchant account and live credentials are configured. Register `https://<your-api-host>/api/v1/payments/safepay/webhook` in the matching Safepay dashboard and subscribe to `payment.succeeded` and `payment.failed`. The API validates the webhook signature, merchant key, order, currency, and amount before updating payment status.

## Tests and builds

- Admin UI: `npm run build`
- Public storefront: `npm --prefix frontend run build` and `npm --prefix frontend run lint`
- API: `npm --prefix backend test`
