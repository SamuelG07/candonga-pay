import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import PassengerHome from './pages/passenger/Home';
import CollectorHome from './pages/collector/Home';
import AdminHome from './pages/admin/Home';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import NotFound from './pages/NotFound';
import ErrorBoundary from './components/ErrorBoundary';

export default function App() {
  const { user } = useAuth();

  return (
    <ErrorBoundary>
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {user?.role === 'PASSENGER' && <Route path="/passenger/*" element={<PassengerHome />} />}
      {user?.role === 'COLLECTOR' && <Route path="/collector/*" element={<CollectorHome />} />}
      {user?.role === 'ADMIN' && <Route path="/admin/*" element={<AdminHome />} />}

      <Route path="*" element={<Navigate to={user ? `/${user.role.toLowerCase()}` : '/'} replace />} />
    </Routes>
    </ErrorBoundary>
  );
}
