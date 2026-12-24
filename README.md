# PizzaHub — Pizza Ordering & Delivery Platform

🔗 **Live Demo:** [https://pizza-hub-client-rra1.vercel.app/](https://pizza-hub-client-rra1.vercel.app/)

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-black?style=for-the-badge&logo=vercel)](https://pizza-hub-client-rra1.vercel.app/)

# PizzaHub Client

PizzaHub is the Next.js 16 App Router frontend for the PizzaHub marketplace. It uses Better Auth for accounts and MongoDB-backed JWT authentication, and communicates with the separate Express API.

## Features

- Email/password and Google authentication
- Customer, vendor, and administrator dashboards
- Public approved-product menu and product details
- Customer COD demo orders
- Vendor product approval workflow
- Lifetime Vendor Premium checkout through Stripe
- Profile and product image uploads
- Responsive navigation and light/dark themes

## Requirements

- Node.js 20 or newer
- npm
- MongoDB
- A running PizzaHub Express server
- Google OAuth credentials (optional)
- ImgBB API key (optional, for hosted uploads)

## Setup

```bash
cd "PizzaHub Client"
npm install
```

Create `.env.local` in this directory:

```dotenv
# Better Auth
BETTER_AUTH_SECRET=replace-with-a-long-random-secret
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Express API
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
NEXT_PUBLIC_SERVER_URL=http://localhost:8000

# JWT configuration must match PizzaHub Server
AUTH_ISSUER=http://localhost:3000
AUTH_AUDIENCE=http://localhost:8000
AUTH_JWKS_URL=http://localhost:3000/api/auth/jwks

# MongoDB
MONGODB_URI=mongodb://127.0.0.1:27017
MONGODB_DATABASE=PizzaHub

# Optional Google sign-in
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

`BETTER_AUTH_SECRET` must be the same stable secret used by the deployed authentication service. `AUTH_AUDIENCE` must match `AUTH_AUDIENCE` on the server.

Start the frontend:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Scripts

```bash
npm run dev    # Start Next.js development mode
npm run build  # Create a production build
npm run start  # Start the production build
npm run lint   # Run ESLint
```

## API Integration

All Express requests should use `src/lib/api.js`. It:

- adds a short-lived Better Auth JWT Bearer token for authenticated routes
- retries once after refreshing an expired token
- supports public API calls and multipart image uploads
- provides consistent network and API error messages

## Project Structure

- `src/app`: App Router pages and auth route handlers
- `src/components`: dashboard, providers, and shared UI
- `src/lib`: authentication, API, MongoDB, and constants
- `public`: static assets

## Production

Set public HTTPS URLs explicitly. Use a persistent MongoDB connection and configure CORS with the deployed frontend origin on the Express server:

```dotenv
BETTER_AUTH_URL=https://app.example.com
NEXT_PUBLIC_APP_URL=https://app.example.com
NEXT_PUBLIC_API_BASE_URL=https://api.example.com
NEXT_PUBLIC_SERVER_URL=https://api.example.com
AUTH_ISSUER=https://app.example.com
AUTH_AUDIENCE=https://api.example.com
AUTH_JWKS_URL=https://app.example.com/api/auth/jwks
```
