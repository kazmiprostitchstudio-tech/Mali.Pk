import { useState } from 'react';
import { Routes, Route, Navigate, Outlet, Link } from 'react-router-dom';
import { FiArrowUpRight } from 'react-icons/fi';

import { useAuth } from './context/contextStore';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AdminManagement from './pages/AdminManagement';
import ResetPassword from './pages/ResetPassword';

import Sidebar from './components/layout/Sidebar';
import Topbar from './components/layout/Topbar';
import AdminErrorMonitor from './components/AdminErrorMonitor';

function ProtectedRoute({ children }) {
  const { admin, loading } = useAuth();

  if (loading) return <div className="auth-loading">Checking secure session…</div>;
  if (!admin || admin.role !== 'admin') {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return (
    <div className="admin-layout">
      <Sidebar open={sidebarOpen} onNavigate={() => setSidebarOpen(false)} />
      {sidebarOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />}
      <AdminErrorMonitor />

      <main className="admin-main">
        <Topbar onMenuClick={() => setSidebarOpen((open) => !open)} />
        <Outlet />
      </main>
    </div>
  );
}

function HomePage() {
  return (
    <main className="control-home">
      <section className="control-home-card">
        <div className="control-home-logo" aria-hidden="true">m<span>.</span></div>
        <p className="control-home-eyebrow">MALI.PK CONTROL CENTER</p>
        <h1>Welcome to your control panel</h1>
        <p className="control-home-description">
          Sign in to manage the Mali.pk platform, users, orders, and bookings.
        </p>
        <Link className="control-home-login" to="/login">
          Admin Login <FiArrowUpRight aria-hidden="true" />
        </Link>
        <p className="control-home-note">Secure access for authorized administrators only</p>
      </section>
    </main>
  );
}

function App() {
  const { admin, loading } = useAuth();
  if (loading) return <div className="auth-loading">Checking secure session…</div>;

  return (
    <Routes>

      <Route
        path="/"
        element={
          admin ? <Navigate to="/dashboard" replace /> : <HomePage />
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
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Protected Admin Routes */}
      <Route
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/manage/:section" element={<AdminManagement />} />
        <Route path="/customers" element={<Navigate to="/manage/users?role=customer" replace />} />
        <Route path="/gardeners" element={<Navigate to="/manage/users?role=gardener" replace />} />
        <Route path="/vendors" element={<Navigate to="/manage/users?role=nurseryvendor" replace />} />
        <Route path="/doctors" element={<Navigate to="/manage/users?role=plantdoctor" replace />} />
        <Route path="/orders" element={<Navigate to="/manage/orders" replace />} />
        <Route path="/bookings" element={<Navigate to="/manage/bookings" replace />} />
        <Route path="/payments" element={<Navigate to="/manage/orders" replace />} />
        <Route path="/settings" element={<Navigate to="/manage/users" replace />} />
        <Route path="/activity-logs" element={<Navigate to="/dashboard" replace />} />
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