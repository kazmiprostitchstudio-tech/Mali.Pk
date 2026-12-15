import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import './AdminControlCenter.css';

export default function AdminProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="admin-control-center auth-loading" role="status">Checking secure session…</div>;
  }
  if (!user || user.role !== 'admin') {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }
  return children;
}
