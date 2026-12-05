
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Home from './pages/Home'
import About from './pages/About'
import Services from './pages/Services'
import PlantDoctors from './pages/PlantDoctors'
import FindGardener from './pages/FindGardener'
import Contact from './pages/Contact'
import Login from './pages/Login'
import Signup from './pages/Signup'
import ForgotPassword from './pages/ForgotPassword'
import ProviderApplication from './pages/ProviderApplication'
import ApplicationStatus from './pages/ApplicationStatus'
import CustomerDashboard from './customer/CustomerDashboard'
import PlantDoctorDashboard from './doctor/PlantDoctorDashboard'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route path="/plant-doctors" element={<PlantDoctors />} />
        <Route path="/find-a-gardener" element={<FindGardener />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/provider-application" element={<ProviderApplication />} />
        <Route path="/application-status" element={<ApplicationStatus />} />
        <Route path="/customer-dashboard" element={<CustomerDashboard />} />
        <Route path="/plant-doctor-dashboard" element={<PlantDoctorDashboard />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
