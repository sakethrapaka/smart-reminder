# Full-Stack Authentication System

A production-ready authentication system built with **MERN Stack** (MongoDB, Express, React, Node.js). features JWT Authentication, Refresh Tokens, OTP Verification, and a modern UI.

## Features

- **Backend**: Node.js & Express
- **Database**: MongoDB & Mongoose
- **Frontend**: React (Vite) & Tailwind CSS
- **Security**:
  - JWT Access & Refresh Tokens (HttpOnly Cookies)
  - Bcrypt Password Hashing
  - Protected Routes
- **UI/UX**:
  - Modern Glassmorphism Design
  - Dark/Light Mode Toggle
  - OTP Input
  - Toast Notifications
  - Responsive Layout

## Prerequisites

- Node.js (v14+)
- MongoDB (Running locally or Atlas URI)

## Setup Instructions

### 1. Database Setup
Ensure you have MongoDB running locally on `mongodb://localhost:27017/smart_auth` OR update the `MONGO_URI` in `server/.env`.

### 2. Backend Setup

Open a terminal in the root directory:

```bash
cd server
npm install
npm run dev
```
The server will start on port **5000**.

### 3. Frontend Setup

Open a **new** terminal:

```bash
cd client
npm install
npm run dev
```
The frontend will start on [http://localhost:5173](http://localhost:5173).

## Environment Variables

### Server (.env)
Located in `server/.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/smart_auth
JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_refresh_secret
# Helper credentials (optional for demo)
TWILIO_...
EMAIL_...
```

## How to Use

1. Go to `http://localhost:5173`.
2. Click **Sign Up** to create an account.
3. Enter details (Name, Email, Phone, Password).
4. You will be redirected to the **OTP Verification** page.
   - *Note: Since Twilio is mocked, check the **Server Console** to see the generated OTP.*
5. Enter the OTP code.
6. Upon success, you will be logged in and redirected to the **Dashboard**.
7. Try refreshing the page (session persists via cookies).
8. Try **Dark Mode** using the sun/moon icon.

## Project Structure

- **server/**: Backend API
  - `config/`: DB connection
  - `controllers/`: Request logic
  - `models/`: DB Schemas
  - `routes/`: API Endpoints
  - `middleware/`: Auth protection
- **client/**: React Frontend
  - `src/context/`: Auth State
  - `src/components/`: Reusable UI
  - `src/pages/`: Application Views
