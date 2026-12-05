
import './App.css';

import { Routes, Route } from 'react-router-dom';

// Gardener Components
import Navbar from './components/gardener/Navbar';
import Hero from './components/gardener/Hero';
import SearchFilters from './components/gardener/SearchFilters';
import GardenerCard from './components/gardener/GardenerCard';
import HowItWorks from './components/gardener/HowItWorks';
import Footer from './components/gardener/Footer';
import Register from './components/gardener/Register';

// Pages
import GardenerProfile from './components/pages/GardenerProfile';
import GardenerBooking from './components/pages/GardenerBooking';
import GardenerDashboard from './components/pages/GardenerDashboard';
import AdminDashboard from './components/pages/AdminDashboard';
import FindGardeners from './components/pages/FindGardeners';
import Login from './components/pages/Login';

// Authentication
import ProtectedRoute from './components/auth/ProtectedRoute';

// HOME PAGE
function HomePage() {
  return (
    <>
      <Navbar />
      <Hero />
      <SearchFilters />
      <GardenerCard />
      <HowItWorks />
      <Footer />
    </>
  );
}

// FIND GARDENERS PAGE
function FindGardenersPage() {
  return (
    <>
      <Navbar />
      <FindGardeners />
      <Footer />
    </>
  );
}

// GARDENER PROFILE PAGE
function GardenerProfilePage() {
  return (
    <>
      <Navbar />
      <GardenerProfile />
      <Footer />
    </>
  );
}

// GARDENER BOOKING PAGE
function GardenerBookingPage() {
  return (
    <>
      <Navbar />
      <GardenerBooking />
      <Footer />
    </>
  );
}

// MAIN APP
function App() {
  return (
    <div className="app">
      <Routes>

        {/* Public Pages */}
        <Route path="/" element={<HomePage />} />

        <Route
          path="/find-gardeners"
          element={<FindGardenersPage />}
        />

        <Route
          path="/gardeners/:id"
          element={<GardenerProfilePage />}
        />

        <Route
          path="/gardeners/:id/book"
          element={<GardenerBookingPage />}
        />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        {/* Gardener Dashboard */}
        <Route element={<ProtectedRoute allowedRoles={['gardener']} />}>
          <Route
            path="/gardener-dashboard"
            element={<GardenerDashboard />}
          />
        </Route>

        {/* Customer Dashboard */}
        <Route element={<ProtectedRoute allowedRoles={['customer']} />}>
          <Route
            path="/customer-dashboard"
            element={<h1>Customer Dashboard</h1>}
          />
        </Route>

        {/* Super Admin Dashboard */}
        <Route element={<ProtectedRoute allowedRoles={['superadmin']} />}>
          <Route
            path="/admin-dashboard"
            element={<AdminDashboard />}
          />
        </Route>

        {/* Nursery Vendor Dashboard */}
        <Route element={<ProtectedRoute allowedRoles={['nurseryvendor']} />}>
          <Route
            path="/vendor-dashboard"
            element={<h1>Vendor Dashboard</h1>}
          />
        </Route>

        {/* Plant Doctor Dashboard */}
        <Route element={<ProtectedRoute allowedRoles={['plantdoctor']} />}>
          <Route
            path="/doctor-dashboard"
            element={<h1>Plant Doctor Dashboard</h1>}
          />
        </Route>

        {/* Page Not Found */}
        <Route
          path="*"
          element={<h1>404 - Page Not Found</h1>}
        />

      </Routes>
    </div>
  );
}

export default App;
