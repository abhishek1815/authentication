# User Authentication System

A full-stack user authentication and profile management app built with **React**, **Express**, and **MongoDB**. It supports signup, login, JWT-protected routes, and an editable user profile dashboard.

## Features

- **Sign Up & Auto Sign-In**: Creates a new account with a `bcrypt`-hashed password, issues a 1-hour JWT, and redirects straight to the dashboard.
- **Login**: Authenticates users by email and password with inline error feedback and a password visibility toggle.
- **Protected Routes**: Blocks unauthenticated access to `/dash` and redirects to `/login` when no valid token is present.
- **Editable Profile Dashboard**: Users can view and update their profile (`name`, `city`, `phone`, `state`, `postcode`, `country`, and `bio`) with changes persisted in MongoDB.
- **Responsive UI**: Clean, single-viewport layouts for Home, Login, Sign Up, and Dashboard.

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, Vite, React Router DOM |
| **Backend** | Node.js (>= 20.12), Express 5, Mongoose, bcrypt, JSON Web Tokens, CORS |
| **Database** | MongoDB Atlas |
| **Deployment** | Vercel (Frontend), Render (Backend), MongoDB Atlas (Database) |

## Project Structure

```text
Login react/
├── Backend/
│   ├── index.js          # Express server, MongoDB schema, auth & profile routes
│   ├── package.json
│   ├── .env.example      # Sample backend environment variables
│   └── .gitignore
└── Frontend/
    ├── public/
    │   └── logo.jpg      # App logo and favicon
    ├── src/
    │   ├── App.jsx       # Route definitions
    │   ├── App.css       # Shared layout and component styles
    │   ├── index.css     # Base theme variables and background styles
    │   ├── config.js     # API base URL from VITE_API_URL
    │   ├── Icons.jsx     # Inline SVG icons and circular LogoMark
    │   ├── ProtectedRoute.jsx
    │   ├── Home.jsx
    │   ├── Login.jsx
    │   ├── SignUp.jsx
    │   └── Dashboard.jsx
    ├── vercel.json       # SPA rewrite rule for client-side routing
    ├── .env.example      # Sample frontend environment variables
    └── package.json
```

## Local Setup

### Prerequisites

- **Node.js** `>= 20.12.0`
- A **MongoDB Atlas** cluster (free M0 tier works)

### 1. Backend

```bash
cd "Login react/Backend"
npm install
```

Create a `.env` file in `Backend/` (use `.env.example` as a template):

```env
PORT=3000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/authentication?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_long_random_secret
```

You can generate a strong `JWT_SECRET` with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Start the server:

```bash
npm start
```

The API runs at `http://localhost:3000`.

### 2. Frontend

Open a second terminal:

```bash
cd "Login react/Frontend"
npm install
npm run dev
```

By default, the frontend connects to `http://localhost:3000`. To point it at another API URL locally, create `Frontend/.env` with:

```env
VITE_API_URL=http://localhost:3000
```

## Environment Variables

### Backend (`Backend/.env` or Render)

| Variable | Description |
| :--- | :--- |
| `PORT` | Server port (defaults to `3000`; set automatically by Render) |
| `MONGO_URI` | MongoDB Atlas connection string (include the database name, e.g. `/authentication`) |
| `JWT_SECRET` | Secret key used to sign and verify JWT tokens |
| `NODE_ENV` | Set to `production` when deployed |
| `FRONTEND_URL` | Allowed CORS origin(s), comma-separated (e.g. `https://your-app.vercel.app`) |

### Frontend (`Frontend/.env` or Vercel)

| Variable | Description |
| :--- | :--- |
| `VITE_API_URL` | Base URL of the backend API (no trailing slash required) |

## API Endpoints

| Method | Route | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | Health check (`Authentication API is running`) |
| `POST` | `/signup` | Public | Registers a user (`name`, `email`, `password`, `city`) and returns a JWT |
| `POST` | `/login` | Public | Verifies credentials (`email`, `password`) and returns a JWT |
| `GET` | `/profile` | Bearer JWT | Returns the authenticated user's profile (excluding `password`) |
| `PUT` | `/profile` | Bearer JWT | Updates `name`, `city`, `phone`, `state`, `postcode`, `country`, and `bio` |

Protected routes expect the header:

```text
Authorization: Bearer <token>
```

## Deployment (Atlas + Render + Vercel)

1. **MongoDB Atlas**: Create a cluster, add a database user, allow access from `0.0.0.0/0` in **Network Access**, and copy the connection string with `/authentication` before `?`.
2. **Render (Backend)**:
   - Root Directory: `Login react/Backend`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Add `MONGO_URI`, `JWT_SECRET`, and `NODE_ENV=production`.
3. **Vercel (Frontend)**:
   - Root Directory: `Login react/Frontend`
   - Add `VITE_API_URL` set to your deployed Render URL.
   - `vercel.json` is already included to handle React Router page refreshes.
4. **CORS Lock-down**: Once Vercel is live, add `FRONTEND_URL` on Render set to your Vercel URL (no trailing slash) and let it redeploy.

## Notes

- Passwords are hashed with `bcrypt` before being stored in MongoDB.
- JWTs expire after **1 hour** and are stored in `localStorage` for simplicity in this project.
- Logging out removes the token from `localStorage` on the client.
- Never commit `.env` files, database passwords, or JWT secrets to GitHub.
