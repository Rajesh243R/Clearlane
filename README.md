# ClearLane

ClearLane is a traffic violation recording and reporting application. Officers can enter vehicle details, check common violations, attach camera snapshots or uploaded image evidence, save records to MongoDB, and review them in a dashboard.

## Features

- User registration and sign-in
- Manual checks for speeding, signal jumping, and missing motorcycle helmets
- Multiple simultaneous violation checks with server-calculated combined fines
- Optional camera-captured or uploaded image evidence on violation records (4 MB image limit)
- On-device OCR to read Indian vehicle plates from evidence images; recognized numbers must be reviewed before submission
- MongoDB-backed user accounts with an administrator role and protected operations records
- Violation history and dashboard totals
- Razorpay test-mode checkout for recorded violation fines, with server-side payment verification
- Reference page for traffic penalties
- Traffic-service request form
- Optional Gemini-generated text report when a Gemini API key is configured

Automated video-based detection is not included.

Detection records speeding over 80 km/h (₹1,000), signal jumping (₹1,500), no helmet (₹1,000), drunken driving (₹10,000), driving without a license (₹5,000), mobile use while driving (₹5,000), no seat belt (₹1,000), no insurance (₹2,000), minor driving (₹25,000), and blocking emergency vehicles (₹10,000). Multiple selected fines are added together. Confirm applicable local penalties before issuing a citation.

## MERN stack

- **MongoDB** — stores users and violation records
- **Express 5 / Node.js** — REST API
- **React 19** — single-page web application
- **Mongoose** — MongoDB models and database connection

The frontend uses React Router, Axios, and regular CSS. The backend also uses `bcryptjs` for password hashing. Service requests are sent to the backend, which emails them using the configured email account.

## Project structure

```text
Hawk/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── mailConfig.js
│   │   ├── middleware/
│   │   │   └── auth.js
│   │   ├── controllers/
│   │   │   ├── service.controller.js
│   │   │   ├── user.controller.js
│   │   │   └── violation.controller.js
│   │   ├── models/
│   │   │   ├── user.model.js
│   │   │   └── violation.model.js
│   │   ├── scripts/
│   │   │   └── createAdmin.js
│   │   ├── routes/
│   │   │   ├── service.routes.js
│   │   │   ├── user.routes.js
│   │   │   └── violation.routes.js
│   │   └── app.js
│   ├── .env.example
│   ├── package.json
│   └── package-lock.json
├── frontend/
│   ├── public/
│   │   ├── index.html
│   │   ├── manifest.json
│   │   └── robots.txt
│   ├── src/
│   │   ├── api/
│   │   │   └── api.js
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Admin.jsx
│   │   │   ├── DetectViolation.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Penalties.jsx
│   │   │   ├── Register.jsx
│   │   │   └── Services.jsx
│   │   ├── styles/
│   │   │   ├── auth.css
│   │   │   ├── dashboard.css
│   │   │   ├── detect.css
│   │   │   ├── form.css
│   │   │   ├── home.css
│   │   │   ├── navbar.css
│   │   │   ├── admin.css
│   │   │   ├── penalties.css
│   │   │   └── services.css
│   │   ├── utils/
│   │   │   └── licensePlate.js
│   │   ├── App.jsx
│   │   ├── environment.js
│   │   ├── index.css
│   │   ├── index.js       # Create React App entry adapter
│   │   └── index.jsx      # React application root
│   ├── package.json
│   └── package-lock.json
├── .gitignore
└── README.md
```

## Requirements

- Node.js 20.19.0 or newer and npm
- A running MongoDB instance, either local or MongoDB Atlas

## Run locally

### 1. Configure MongoDB

The backend connects to `mongodb://127.0.0.1:27017/hawk_react` by default. It creates the `hawk_react` database and its collections at startup. The existing `hawk` database is not modified. To use another MongoDB instance, set `MONGO_URI` in `backend/.env`.

Copy the example environment file in PowerShell to configure the MongoDB URI and optional Gemini reports or service-request emails:

```powershell
Copy-Item .\backend\.env.example .\backend\.env
```

### Create the initial administrator

After installing backend dependencies, run this from the `backend` directory. The script creates an administrator only if the email is unused, stores a bcrypt password hash, and prints a generated initial password to the terminal.

```powershell
$env:ADMIN_EMAIL = "admin@clearlane.local"
npm run create-admin
```

Save the generated password securely. The admin role is enforced for the operations records endpoint. Do not put an administrator password in source control or `.env.example`.

### 2. Start the backend

In a terminal:

```powershell
cd .\backend
npm install
npm run dev
```

The Express API listens on `http://localhost:5000` by default. Set `PORT` in `backend/.env` to use another port.

### 3. Start the frontend

In a second terminal:

```powershell
cd .\frontend
npm install
npm start
```

The React development server opens at `http://localhost:3000` and uses the local API at `http://localhost:5000`. Set `REACT_APP_API_URL` before starting the frontend to use a different API address.

To test from another device on the same Wi-Fi network, start both servers on the host computer and open `http://<host-LAN-IP>:3000` on the other device. Development and production builds opened on a private LAN address use that same host for API requests; public deployments continue to use the configured hosted API. The backend must be reachable on port `5000`. Allow inbound connections to ports `3000` and `5000` on the private network in the host computer's firewall if prompted. Each device must sign in, and payment status is shared through the configured MongoDB database.

Plate OCR runs in the browser using Tesseract.js; the selected image is not uploaded for OCR. The image is uploaded only when saving the violation as evidence.

## Environment variables

`backend/.env.example` contains the local defaults:

| Variable | Purpose |
| --- | --- |
| `PORT` | Express port; defaults to `5000` |
| `MONGO_URI` | MongoDB connection string; defaults to the local `hawk_react` database |
| `GEMINI_API_KEY` | Optional key for Gemini report generation |
| `EMAIL_USER` | Gmail account used to send service-request emails |
| `EMAIL_PASS` | Gmail app password used to send service-request emails |
| `PAYMENT_MODE` | Optional gateway mode: `fake` for development only, or `razorpay` with test keys. If omitted, development uses Razorpay when valid keys are configured and otherwise uses the demo gateway; production never uses the demo gateway. |
| `RAZORPAY_KEY_ID` | Razorpay test-mode key ID (must start with `rzp_test_`) |
| `RAZORPAY_KEY_SECRET` | Razorpay test-mode key secret; keep it only in `backend/.env` |

The service-request form uses the backend email endpoint. Configure `EMAIL_USER` and `EMAIL_PASS` in `backend/.env` for your deployment.

To test payments without external API keys, leave `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` unset in development or set `PAYMENT_MODE=fake` in `backend/.env`. ClearLane will open a clearly labeled simulated checkout modal that lets you simulate either a successful or failed payment without charging real money. The backend rejects fake payments in production.

To enable Razorpay test payments instead, create test-mode API keys in the Razorpay dashboard, add them to `backend/.env`, and set `PAYMENT_MODE=razorpay`. Never commit or share the key secret. The backend creates orders using the saved fine amount and marks a violation paid only after validating Razorpay's checkout signature and confirming that the payment is captured. Test-mode checkout does not charge real money.

## API routes

All API routes are served by the Express backend:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/home` | Backend health check |
| `POST` | `/api/users/register` | Register a user |
| `POST` | `/api/users/login` | Sign in and receive a token |
| `POST` | `/api/users/logout` | Sign out and invalidate the current token |
| `GET` | `/api/users/profile` | Read the signed-in user's profile |
| `POST` | `/api/violations/detect` | Check and save a manually entered violation |
| `GET` | `/api/violations/all` | List saved violations |
| `GET` | `/api/violations/admin/all` | List records for administrators only |
| `POST` | `/api/payments/violations/:id/order` | Create or resume a test payment order for a violation |
| `POST` | `/api/payments/violations/:id/verify` | Verify and record a captured checkout payment |
| `POST` | `/api/services/request` | Send a service request using backend email settings |

The legacy `GET /api/users/logout?token=...` endpoint remains supported.

Example violation request:

```json
{
  "vehicleType": "bike",
  "vehicleNumber": "UP32 AB 1234",
  "speed": 85,
  "signalJumped": false,
  "helmetWorn": true,
  "location": "Main Junction"
}
```

The violation endpoint applies the project's current rules: speed above 80 km/h is recorded as overspeeding, signal jumping is recorded as signal jumping, and a bike without a helmet is recorded as a no-helmet violation.

## Production API

Production builds currently use the existing hosted API URL configured in `frontend/src/environment.js`. Update that URL to your own deployed Express API before deploying ClearLane separately.

## Contributions
Haneesree,
Rajesh,
Midhun,
Revathi pathi,
Sushanth,