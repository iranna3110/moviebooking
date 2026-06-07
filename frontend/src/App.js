import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';

// User pages
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import MovieDetail from './pages/MovieDetail';
import BookingPage from './pages/BookingPage';
import MyBookings from './pages/MyBookings';

// Admin pages
import AdminLogin from './pages/admin/AdminLogin';
import AdminSignup from './pages/admin/AdminSignup';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminMovies from './pages/admin/AdminMovies';
import AdminMovieForm from './pages/admin/AdminMovieForm';
import AdminTheaters from './pages/admin/AdminTheaters';
import AdminTheaterForm from './pages/admin/AdminTheaterForm';
import AdminShows from './pages/admin/AdminShows';
import AdminShowForm from './pages/admin/AdminShowForm';
import AdminBookings from './pages/admin/AdminBookings';

// ── Guards ───────────────────────────────────────────────────────

// Requires logged-in user (any role)
const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  return user ? children : <Navigate to="/login" replace />;
};

// Requires logged-in non-admin user
const UserRoute = ({ children }) => {
  const { user, loading, isAdmin } = useAuth();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (isAdmin) return <Navigate to="/admin" replace />;
  return children;
};

// Requires admin — redirects to admin login if not authed
const AdminRoute = ({ children }) => {
  const { user, loading, isAdmin } = useAuth();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/admin/login" replace />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return children;
};

// Redirect already-logged-in users away from auth pages
const GuestOnlyRoute = ({ children, adminPortal = false }) => {
  const { user, loading, isAdmin } = useAuth();
  if (loading) return <Spinner />;
  if (user) {
    if (isAdmin) return <Navigate to="/admin" replace />;
    return <Navigate to="/" replace />;
  }
  return children;
};

const Spinner = () => (
  <div className="loading-center"><div className="spinner" /></div>
);

// ── Routes ───────────────────────────────────────────────────────
function AppRoutes() {
  const { isAdmin } = useAuth();

  return (
    <>
      {/* Only show user Navbar on user-facing pages */}
      {!isAdmin && <Navbar />}

      <Routes>
        {/* ── Public user routes ── */}
        <Route path="/" element={<Home />} />
        <Route path="/movie/:id" element={<MovieDetail />} />

        {/* ── User auth (redirect if already logged in) ── */}
        <Route path="/login" element={
          <GuestOnlyRoute><Login /></GuestOnlyRoute>
        } />
        <Route path="/signup" element={
          <GuestOnlyRoute><Signup /></GuestOnlyRoute>
        } />

        {/* ── Authenticated user routes ── */}
        <Route path="/book/:showId" element={
          <UserRoute><BookingPage /></UserRoute>
        } />
        <Route path="/my-bookings" element={
          <UserRoute><MyBookings /></UserRoute>
        } />

        {/* ── Admin auth (fully separate, no Navbar) ── */}
        <Route path="/admin/login" element={
          <GuestOnlyRoute adminPortal><AdminLogin /></GuestOnlyRoute>
        } />
        <Route path="/admin/signup" element={
          <GuestOnlyRoute adminPortal><AdminSignup /></GuestOnlyRoute>
        } />

        {/* ── Admin panel (requires admin role) ── */}
        <Route path="/admin" element={
          <AdminRoute><AdminLayout /></AdminRoute>
        }>
          <Route index element={<AdminDashboard />} />
          <Route path="movies" element={<AdminMovies />} />
          <Route path="movies/new" element={<AdminMovieForm />} />
          <Route path="movies/edit/:id" element={<AdminMovieForm />} />
          <Route path="theaters" element={<AdminTheaters />} />
          <Route path="theaters/new" element={<AdminTheaterForm />} />
          <Route path="theaters/edit/:id" element={<AdminTheaterForm />} />
          <Route path="shows" element={<AdminShows />} />
          <Route path="shows/new" element={<AdminShowForm />} />
          <Route path="shows/edit/:id" element={<AdminShowForm />} />
          <Route path="bookings" element={<AdminBookings />} />
        </Route>

        {/* ── Catch-all ── */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
