import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import PassengerHome from './pages/passenger/Home';
import CollectorHome from './pages/collector/Home';
import AdminHome from './pages/admin/Home';

export default function App() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      {user?.role === 'PASSENGER' && (
        <Route path="/passenger/*" element={<PassengerHome />} />
      )}
      {user?.role === 'COLLECTOR' && (
        <Route path="/collector/*" element={<CollectorHome />} />
      )}
      {user?.role === 'ADMIN' && (
        <Route path="/admin/*" element={<AdminHome />} />
      )}
      <Route
        path="*"
        element={
          <Navigate to={user ? `/${user.role.toLowerCase()}` : '/login'} replace />
        }
      />
    </Routes>
  );
}
