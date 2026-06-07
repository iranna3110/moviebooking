# 🎬 CineBook — MERN Movie Ticket Booking App

A full-stack movie ticket booking app built with **MongoDB Atlas, Express, React, Node.js**.

## Features
- 🔐 JWT + bcrypt Authentication (Login / Signup)
- 🎥 Movie listing with genre/language filters & search
- 🗓️ Showtime selection (date + time)
- 💺 Interactive seat map (8 rows × 15 seats)
- ✅ Booking confirmation with booking ID
- 📋 My Bookings — view & cancel tickets
- 🎨 Dark cinema-themed UI (Bebas Neue + DM Sans)

---

## Project Structure

```
movieapp/
├── backend/          # Express + Mongoose API
│   ├── models/       # User, Movie, Booking
│   ├── routes/       # auth, movies, bookings
│   ├── middleware/   # JWT auth
│   ├── .env          # MongoDB URI + JWT secret
│   └── server.js
└── frontend/         # React app
    └── src/
        ├── pages/    # Home, Login, Signup, MovieDetail, BookingPage, MyBookings
        ├── components/ # Navbar, MovieCard, Toast
        └── context/  # AuthContext (JWT)
```

---

## Setup & Run

### 1. MongoDB Atlas IP Whitelist
> ⚠️ **IMPORTANT:** Before running, go to your MongoDB Atlas dashboard:
> - Cluster → Network Access → Add IP Address
> - Add `0.0.0.0/0` (Allow from anywhere) **or** your specific machine IP

### 2. Backend
```bash
cd backend
npm install
node server.js
# Server runs on http://localhost:5000
# Movies are auto-seeded on first run
```

### 3. Frontend
```bash
cd frontend
npm install
npm start
# React app runs on http://localhost:3000
# Proxies API requests to :5000 automatically
```

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/signup` | No | Register user |
| POST | `/api/auth/login` | No | Login user |
| GET | `/api/movies` | No | Get all movies (filter: genre, language, search) |
| GET | `/api/movies/:id` | No | Get single movie with showtimes |
| GET | `/api/bookings/seats/:movieId?date=&time=` | No | Get booked seats |
| POST | `/api/bookings` | Yes | Create booking |
| GET | `/api/bookings/my` | Yes | Get user's bookings |
| PATCH | `/api/bookings/:id/cancel` | Yes | Cancel booking |

---

## Tech Stack
- **Frontend:** React 18, React Router v6, Axios, CSS Variables
- **Backend:** Node.js, Express.js, Mongoose
- **Database:** MongoDB Atlas
- **Auth:** JWT (jsonwebtoken) + bcryptjs
- **Fonts:** Bebas Neue (display) + DM Sans (body)
