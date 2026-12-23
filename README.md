# User Authentication System

Simple React + Express + MongoDB authentication project using bcrypt and JWT.

## Backend setup

1. Make sure MongoDB is running locally.
2. Open a terminal in `Backend`.
3. Run `npm install`.
4. Open `Backend/index.js` and update `JWT_SECRET` with your own long, private random secret. Update `MONGO_URI` if your MongoDB connection is different.
5. Run `npm start`.

The backend runs at `http://localhost:3000`.

## Frontend setup

1. Open another terminal in `Frontend`.
2. Run `npm install`.
3. Run `npm run dev`.
4. Open the local URL shown by Vite.

## Routes

- `POST /signup` - creates a user and stores a bcrypt password hash.
- `POST /login` - checks email/password and returns a JWT that expires in one hour.
- `GET /profile` - protected route; requires `Authorization: Bearer <token>`.

## Notes

- The token is stored in browser localStorage for this basic assignment.
- Logout removes the token from localStorage. It does not revoke a copied token; the token expires after one hour.
- The separate e-commerce cart routes are not part of this authentication assignment. Email OTP is also not required by the given assignment, so the cart and OTP code have not been added to this project.
- Do not commit real credentials or secrets to GitHub.
