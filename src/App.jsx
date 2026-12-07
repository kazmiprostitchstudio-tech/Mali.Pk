
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';

import { useAuth } from './context/AuthContext';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import Gardeners from './pages/Gardeners';
import Vendors from './pages/Vendors';
import Doctors from './pages/Doctors';
import Orders from './pages/Orders';
import Bookings from './pages/Bookings';
import Payments from './pages/Payments';
import Settings from './pages/Settings';
import ActivityLogs from './pages/ActivityLogs';

import Sidebar from './components/layout/Sidebar';
import Topbar from './components/layout/Topbar';

function ProtectedRoute({ children }) {
  const { admin } = useAuth();

  if (!admin || admin.role !== 'superadmin') {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function AdminLayout() {
  return (
    <div className="admin-layout">
      <Sidebar />

      <main className="admin-main">
        <Topbar />

        <Outlet />
      </main>
    </div>
  );
}

function App() {
  const { admin } = useAuth();

  return (
    <Routes>

      {/* Home Redirect */}
      <Route
        path="/"
        element={
          <Navigate
            to={admin ? '/dashboard' : '/login'}
            replace
          />
        }
      />

      {/* Login */}
      <Route
        path="/login"
        element={
          admin
            ? <Navigate to="/dashboard" replace />
            : <Login />
        }
      />

      {/* Protected Admin Routes */}
      <Route
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/customers" element={<Customers />} />

        <Route path="/gardeners" element={<Gardeners />} />

        <Route path="/vendors" element={<Vendors />} />

        <Route path="/doctors" element={<Doctors />} />

        <Route path="/orders" element={<Orders />} />

        <Route path="/bookings" element={<Bookings />} />

        <Route path="/payments" element={<Payments />} />

        <Route path="/settings" element={<Settings />} />

        <Route path="/activity-logs" element={<ActivityLogs />} />
      </Route>

      {/* Invalid Routes */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
}

export default App;
