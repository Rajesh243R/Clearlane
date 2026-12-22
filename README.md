# Hawk

Hawk is a traffic violation recording and reporting application. Officers can enter vehicle details, check common violations, save records to MongoDB, and review them in a dashboard.

## Features

- User registration and sign-in
- Manual checks for speeding, signal jumping, and missing motorcycle helmets
- Violation history and dashboard totals
- Reference page for traffic penalties
- Traffic-service request form
- Optional Gemini-generated text report when a Gemini API key is configured

Video-based detection is not included.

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
│   │   ├── config/          # Email transport
│   │   ├── controllers/     # Request handlers
│   │   ├── models/          # Mongoose user and violation models
│   │   ├── routes/          # Express API routes
│   │   └── app.js           # Express app and MongoDB startup
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/             # Axios API client
│   │   ├── components/
│   │   ├── pages/
│   │   └── styles/
│   └── package.json
└── README.md
```

## Requirements

- Node.js 20.19.0 or newer and npm
- A running MongoDB instance, either local or MongoDB Atlas

## Run locally

### 1. Configure MongoDB

The backend reads `MONGO_URI` from `backend/.env`. In PowerShell:

```powershell
Copy-Item .\backend\.env.example .\backend\.env
```

The example URI uses a local MongoDB database named `hawk`:

```env
MONGO_URI=mongodb://127.0.0.1:27017/hawk
```

Start MongoDB before starting the backend. MongoDB creates the database and its `users` and `violations` collections as data is first written. To use Atlas, replace the example URI with your Atlas connection string.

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

The React development server opens at `http://localhost:3000` and uses the local API at `http://localhost:5000`. The API base URL is selected in `frontend\src\environment.js`.

## Environment variables

`backend/.env.example` contains the local defaults:

| Variable | Purpose |
| --- | --- |
| `PORT` | Express port; defaults to `5000` |
| `MONGO_URI` | MongoDB connection string; required |
| `JWT_SECRET` | Reserved; the current login flow uses a generated database token instead of JWT |
| `GEMINI_API_KEY` | Optional key for Gemini report generation |
| `EMAIL_USER` | Gmail account used to send service-request emails |
| `EMAIL_PASS` | Gmail app password used to send service-request emails |

The service-request form uses the backend email endpoint. Configure `EMAIL_USER` and `EMAIL_PASS` in `backend/.env` for your deployment.

## API routes

All API routes are served by the Express backend:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/home` | Backend health check |
| `POST` | `/api/users/register` | Register a user |
| `POST` | `/api/users/login` | Sign in and receive a token |
| `POST` | `/api/users/logout` | Sign out and invalidate the current token |
| `GET` | `/api/users/profile?token=...` | Read the signed-in user's profile |
| `POST` | `/api/violations/detect` | Check and save a manually entered violation |
| `GET` | `/api/violations/all` | List saved violations |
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

Production builds currently use the existing hosted API URL configured in `frontend/src/environment.js`. Update that URL to your own deployed Express API before deploying Hawk separately.

## Contributions
Haneesree,
Rajesh,
Midhun,
Revathi pathi,
Sushanth,