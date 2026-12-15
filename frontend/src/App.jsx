
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import Home from './pages/Home'
import About from './pages/About'
import Services from './pages/Services'
import PlantDoctors from './pages/PlantDoctors'
import FindGardener from './pages/FindGardener'
import Contact from './pages/Contact'
import Login from './pages/Login'
import Signup from './pages/Signup'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import ProviderApplication from './pages/ProviderApplication'
import ApplicationStatus from './pages/ApplicationStatus'
import Marketplace from './pages/Marketplace'
import Community from './pages/Community'
import RequestService from './pages/RequestService'
import ProviderDashboard from './pages/ProviderDashboard'
import Chat from './pages/Chat'
import CustomerDashboard from './customer/CustomerDashboard'
import PlantDoctorDashboard from './doctor/PlantDoctorDashboard'
import ProtectedRoute from './auth/ProtectedRoute'
import AdminLogin from './admin/AdminLogin'
import AdminLayout from './admin/AdminLayout'
import AdminProtectedRoute from './admin/AdminProtectedRoute'
import AdminDashboard from './admin/Dashboard'
import AdminManagement from './admin/AdminManagement'
import VerificationCenter from './admin/VerificationCenter'
import Customers from './admin/Customers'
import Gardeners from './admin/Gardeners'
import Vendors from './admin/Vendors'
import Doctors from './admin/Doctors'
import Bookings from './admin/Bookings'
import Orders from './admin/Orders'
import Payments from './admin/Payments'
import Settings from './admin/Settings'
import ActivityLogs from './admin/ActivityLogs'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route path="/marketplace" element={<Marketplace />} />
        <Route path="/community" element={<Community />} />
        <Route path="/plant-doctors" element={<PlantDoctors />} />
        <Route path="/find-a-gardener" element={<FindGardener />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/provider-application" element={<ProviderApplication />} />
        <Route path="/application-status" element={<ApplicationStatus />} />
        <Route path="/request-service" element={<RequestService />} />
        <Route path="/messages/:peerId" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
        <Route path="/customer-dashboard" element={<ProtectedRoute allowedRoles={['customer']}><CustomerDashboard /></ProtectedRoute>} />
        <Route path="/plant-doctor-dashboard" element={<ProtectedRoute allowedRoles={['plantdoctor']}><PlantDoctorDashboard /></ProtectedRoute>} />
        <Route path="/provider-dashboard" element={<ProtectedRoute allowedRoles={['gardener', 'nurseryvendor']}><ProviderDashboard /></ProtectedRoute>} />
        <Route
          path="/admin"
          element={
            <AdminProtectedRoute>
              <AdminLayout />
            </AdminProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="verification-center" element={<VerificationCenter />} />
          <Route path="manage/:section" element={<AdminManagement />} />
          <Route path="customers" element={<Customers />} />
          <Route path="gardeners" element={<Gardeners />} />
          <Route path="nursery-vendors" element={<Vendors />} />
          <Route path="plant-doctors" element={<Doctors />} />
          <Route path="bookings" element={<Bookings />} />
          <Route path="orders" element={<Orders />} />
          <Route path="payments" element={<Payments />} />
          <Route path="settings" element={<Settings />} />
          <Route path="activity-logs" element={<ActivityLogs />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
