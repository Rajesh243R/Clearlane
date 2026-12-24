# ClearLane

ClearLane is a web application for recording traffic violations, calculating fines, attaching evidence, and reviewing records in a dashboard. It includes a React frontend and an Express API backed by MongoDB.

> **Important:** Fine amounts and thresholds are application defaults, not legal advice. Verify current local regulations before issuing citations.

## Features

- User registration and sign-in, plus a separate administrator sign-in.
- Two-step user registration with one vehicle linked to each account.
- Manual violation assessment with server-calculated fines for multiple violations.
- Camera capture and image upload for violation evidence (maximum 4 MB per image).
- Admin-only violation reporting with required photo evidence.
- User-specific violation history and fine payments, plus administrator-wide charts and analysis.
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

Set `ADMIN_ACCESS_CODE` in `backend/.env` (or in your hosting provider's secret settings) to the 6-character alphanumeric access code. Admin sign-in uses only this code; keep it in server-side secrets, never frontend code, and do not commit it. Five incorrect attempts from one client are temporarily blocked.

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

Camera access requires a secure browser context (HTTPS, or localhost during development). Evidence images are sent to the API and stored with their violation records.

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
| `ADMIN_PASSWORD` | Admin setup only | Optional password stored when creating the administrator account. It is not used to sign in. |
| `ADMIN_ACCESS_CODE` | Admin sign-in | Server-side six-character alphanumeric verification code. |
| `REACT_APP_API_URL` | No | Optional API origin; Render sets it through the Blueprint. |

In development, the demo payment gateway is selected when Razorpay credentials are not configured. For Razorpay test checkout, set `PAYMENT_MODE=razorpay` and provide test keys. Fake payments are rejected in production. The API calculates the order amount from the saved violation; it does not trust a client-supplied amount or payment status.

## API overview

All API paths are relative to `/api`, except the `/home` health check.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/home` | Public | Health check |
| `POST` | `/users/register` | Public | Create a user account |
| `PUT` | `/users/vehicle` | User | Register one vehicle after account creation |
| `POST` | `/users/login` | Public | Sign in as a user |
| `POST` | `/users/admin/login` | Public | Sign in with the administrator access code |
| `POST` | `/users/logout` | Authenticated | Sign out |
| `GET` | `/users/profile` | Authenticated | Read the current profile |
| `POST` | `/violations/detect` | Administrator | Assess and save a violation with photo evidence |
| `GET` | `/violations/mine` | User | List the signed-in user's violation history |
| `GET` | `/violations/payable` | User | List the signed-in user's payable violations |
| `POST` | `/violations/lookup` | User | Look up fine records by any vehicle number; owner details are not returned |
| `GET` | `/violations/all` | Administrator | List violations |
| `GET` | `/violations/admin/all` | Administrator | List administrator records |
| `POST` | `/payments/violations/:id/order` | User | Create or resume a payment order for the user's vehicle |
| `POST` | `/payments/violations/:id/verify` | User | Verify a captured payment for the user's vehicle |
| `POST` | `/services/request` | Public | Submit a service request |

## Deploy on Render

The root [`render.yaml`](./render.yaml) Blueprint defines a Node API service and a React static site, including the API URL reference and a rewrite for client-side routes.

1. In Render, create a Blueprint from this repository and select the `main` branch.
2. Provide `MONGO_URI` for a dedicated production database. Do not use a local development database.
3. Provide Razorpay **test-mode** credentials if online test checkout is required. The Blueprint sets `PAYMENT_MODE=razorpay`; without valid keys, payment checkout will remain unavailable.
4. Set `ADMIN_ACCESS_CODE` in the API service's secret environment variables.
5. After the API service deploys, create the initial administrator against the production database using the API service's shell. Do not reuse local database credentials.
6. Configure optional Gemini and email credentials only if those features are needed.

The Blueprint uses Render's free API plan. Free services can sleep when idle and have cold-start delays; select an always-on plan if continuous availability is required. Test-mode Razorpay does not charge real money.

For deployments outside Render, set `REACT_APP_API_URL` to the public API origin before building the frontend:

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
