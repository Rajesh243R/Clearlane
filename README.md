# ClearLane

ClearLane is a web application for recording traffic violations, calculating fines, attaching evidence, and reviewing records in a dashboard. It includes a React frontend and an Express API backed by MongoDB.

> **Important:** Fine amounts and thresholds are application defaults, not legal advice. Verify current local regulations before issuing citations.

## Features

- User registration and sign-in, plus a separate administrator sign-in.
- Manual violation assessment with server-calculated fines for multiple violations.
- Camera capture and image upload for violation evidence (maximum 4 MB per image).
- Browser-based OCR for Indian vehicle plates. Officers should verify the detected plate before submitting.
- Violation history, administrator dashboard, fine totals, and violation-type analysis.
- Razorpay test-mode checkout with server-side signature and captured-payment verification.
- Clearly labeled simulated payment checkout for local development; simulated payments are disabled in production.
- Optional Gemini-generated reports and email delivery for service requests.

ClearLane does not perform automated video-based violation detection.

### Default fine rules

| Violation | Default fine |
| --- | ---: |
| Speeding above 80 km/h | ₹1,000 |
| Signal jumping | ₹1,500 |
| Riding a bike without a helmet | ₹1,000 |
| Drunken driving | ₹10,000 |
| Driving without a license | ₹5,000 |
| Using a mobile phone while driving | ₹5,000 |
| No seat belt | ₹1,000 |
| Driving without insurance | ₹2,000 |
| Minor driving a vehicle | ₹25,000 |
| Blocking emergency vehicles | ₹10,000 |

When multiple violations are selected, the backend validates each rule and adds the applicable fines.

## Technology

- **Frontend:** React 19, React Router, Axios, and CSS
- **Backend:** Node.js, Express 5, and Mongoose
- **Database:** MongoDB
- **Payments:** Razorpay Node SDK (test mode)
- **Plate OCR:** Tesseract.js, running in the browser

## Requirements

- Node.js 20.19 or newer and npm
- MongoDB, either a local instance or MongoDB Atlas

## Run locally

### 1. Configure the backend

From the repository root, copy the example configuration:

```powershell
Copy-Item .\backend\.env.example .\backend\.env
```

The example uses the local database `mongodb://127.0.0.1:27017/hawk_react`. If you use MongoDB Atlas, replace `MONGO_URI` with your own connection string and ensure your network access rules allow the backend to connect.

Never commit `backend/.env` or put credentials in `.env.example`.

### 2. Create an administrator

After installing backend dependencies, create the initial administrator from the `backend` directory:

```powershell
cd .\backend
npm install
$env:ADMIN_EMAIL = "admin@clearlane.local"
npm run create-admin
```

If `ADMIN_PASSWORD` is not set, the script generates and prints a one-time initial password. Save it securely. If setting it yourself, use at least 12 characters. The script will not overwrite an existing account.

To reset an existing administrator's password, run this command in an interactive terminal. It prompts for the email and reads the new password twice without displaying it. The reset invalidates that administrator's current session:

```powershell
npm run reset-admin-password
```

### 3. Start the API

In the `backend` directory:

```powershell
npm run dev
```

The API listens on `http://localhost:5000` by default. Set `PORT` in `backend/.env` to use another port.

### 4. Start the frontend

In a second terminal:

```powershell
cd .\frontend
npm install
$env:REACT_APP_API_URL = "http://localhost:5000"
npm start
```

The development frontend opens at `http://localhost:3000`. If `REACT_APP_API_URL` is unset, the development build uses the API on port 5000.

Camera access requires a secure browser context (HTTPS, or localhost during development). OCR runs in the browser. Evidence images are sent to the API and stored with their violation records.

## Environment variables

Set backend variables in the ignored `backend/.env` for local work, or in your hosting provider's secret/environment settings after deployment.

| Variable | Required | Purpose |
| --- | --- | --- |
| `PORT` | No | API port; defaults to `5000`. |
| `MONGO_URI` | Yes outside local defaults | MongoDB connection string. |
| `PAYMENT_MODE` | No | Use `razorpay` with Razorpay test credentials. Use `fake` only for local development. |
| `RAZORPAY_KEY_ID` | For Razorpay checkout | Razorpay test-mode key ID; must start with `rzp_test_`. |
| `RAZORPAY_KEY_SECRET` | For Razorpay checkout | Razorpay test-mode secret. Keep it private. |
| `GEMINI_API_KEY` | No | Enables Gemini-generated violation reports. |
| `EMAIL_USER` | No | Email account used for service-request notifications. |
| `EMAIL_PASS` | No | Email app password used by the configured mail account. |
| `ADMIN_EMAIL` | Admin setup only | Email for `npm run create-admin`. |
| `ADMIN_PASSWORD` | Admin setup only | Optional initial password. If omitted, the setup script generates one. |
| `REACT_APP_API_URL` | No | Optional API origin. Vercel uses the same-origin `/api` rewrite when this is unset; Render sets it through the Blueprint. |

In development, the demo payment gateway is selected when Razorpay credentials are not configured. For Razorpay test checkout, set `PAYMENT_MODE=razorpay` and provide test keys. Fake payments are rejected in production. The API calculates the order amount from the saved violation; it does not trust a client-supplied amount or payment status.

## API overview

All API paths are relative to `/api`, except the `/home` health check.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/home` | Public | Health check |
| `POST` | `/users/register` | Public | Register a user |
| `POST` | `/users/login` | Public | Sign in as a user |
| `POST` | `/users/admin/login` | Public | Sign in as an administrator |
| `POST` | `/users/logout` | Authenticated | Sign out |
| `GET` | `/users/profile` | Authenticated | Read the current profile |
| `POST` | `/violations/detect` | Authenticated | Assess and save a violation |
| `GET` | `/violations/payable` | Authenticated | List payable violations |
| `GET` | `/violations/all` | Administrator | List violations |
| `GET` | `/violations/admin/all` | Administrator | List administrator records |
| `POST` | `/payments/violations/:id/order` | Authenticated | Create or resume a payment order |
| `POST` | `/payments/violations/:id/verify` | Authenticated | Verify a captured payment |
| `POST` | `/services/request` | Public | Submit a service request |

## Deploy on Vercel

The root [`vercel.json`](./vercel.json) defines two Vercel Services:

- `backend` serves public API requests under `/api/*`.
- `frontend` serves the website, including React routes such as `/admin-login` and `/dashboard`.

The browser calls `/api` on the same origin, so no service binding is needed. There are no server-side calls from one Vercel service to another; the API connects to MongoDB and Razorpay as external services.

Import this repository into Vercel as a project with Services enabled. Add these project environment variables:

- `MONGO_URI`: a production MongoDB connection string.
- `PAYMENT_MODE=razorpay`, `RAZORPAY_KEY_ID`, and `RAZORPAY_KEY_SECRET` for Razorpay test checkout. Use test-mode credentials only.
- `GEMINI_API_KEY`, `EMAIL_USER`, and `EMAIL_PASS` only if those integrations are required.

Create the initial admin account using the production `MONGO_URI` from a trusted local terminal after configuring the Vercel environment. Do not use the development database. The Vercel Services feature is currently in beta.

## Deploy on Render

The root [`render.yaml`](./render.yaml) Blueprint defines a Node API service and a React static site, including the API URL reference and a rewrite for client-side routes.

1. In Render, create a Blueprint from this repository and select the `main` branch.
2. Provide `MONGO_URI` for a dedicated production database. Do not use a local development database.
3. Provide Razorpay **test-mode** credentials if online test checkout is required. The Blueprint sets `PAYMENT_MODE=razorpay`; without valid keys, payment checkout will remain unavailable.
4. After the API service deploys, create the initial administrator against the production database using the API service's shell. Do not reuse local database credentials.
5. Configure optional Gemini and email credentials only if those features are needed.

The Blueprint uses Render's free API plan. Free services can sleep when idle and have cold-start delays; select an always-on plan if continuous availability is required. Test-mode Razorpay does not charge real money.

For deployments outside Vercel and Render, set `REACT_APP_API_URL` to the public API origin before building the frontend:

```powershell
cd .\frontend
$env:REACT_APP_API_URL = "https://your-api.example.com"
npm run build
```

## Tests and production build

Run backend tests:

```powershell
cd .\backend
npm test
```

Run frontend tests and create a production build:

```powershell
cd .\frontend
npm test -- --watchAll=false
npm run build
```
