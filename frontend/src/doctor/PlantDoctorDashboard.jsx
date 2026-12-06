
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, jsonBody } from '../lib/api';
import { useAuth } from '../context/authContext';
import {
    FiGrid,
    FiUser,
    FiClipboard,
    FiMessageCircle,
    FiCalendar,
    FiSettings,
    FiLogOut,
    FiMenu,
    FiX,
    FiCheckCircle,
    FiClock,
    FiUsers
} from 'react-icons/fi';

const PlantDoctorDashboard = () => {
    const navigate = useNavigate();
    const { user, setUser, signOut } = useAuth();
    const [activeMenu, setActiveMenu] = useState('Overview');
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [consultations, setConsultations] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [patients, setPatients] = useState([]);
    const [doctorSettings, setDoctorSettings] = useState({
        available: true,
        emailNotifications: true,
        appointmentAlerts: true,
        consultationAlerts: true
    });
    const [doctorProfile, setDoctorProfile] = useState({
        name: '',
        email: '',
        phone: '',
        specialization: '',
        experience: '',
        qualification: ''
    });
    const [loading, setLoading] = useState(true);
    const [requestError, setRequestError] = useState('');

    useEffect(() => {
        let active = true;
        async function loadDashboard() {
            try {
                const [accountResult, bookingResult] = await Promise.all([api('/auth/me'), api('/bookings')]);
                if (!active) return;
                const currentUser = accountResult.user;
                setUser(currentUser);
                setDoctorProfile({
                    name: currentUser.fullName || '',
                    email: currentUser.email || '',
                    phone: currentUser.phone || '',
                    specialization: currentUser.provider?.specialization || '',
                    experience: currentUser.provider?.experience || '',
                    qualification: currentUser.provider?.qualification || ''
                });
                setDoctorSettings({
                    available: currentUser.provider?.available ?? true,
                    emailNotifications: currentUser.settings?.emailNotifications ?? true,
                    appointmentAlerts: currentUser.settings?.bookingUpdates ?? true,
                    consultationAlerts: currentUser.settings?.consultationUpdates ?? true
                });
                const items = bookingResult.items.filter((item) => item.serviceType === 'consultation');
                setAppointments(items);
                setConsultations(items);
                const patientMap = new Map();
                for (const item of items) {
                    if (!item.customer) continue;
                    const patientId = item.customer._id;
                    const current = patientMap.get(patientId) || {
                        id: patientId,
                        name: item.customer.fullName,
                        email: item.customer.email,
                        phone: item.customer.phone,
                        plant: item.plant,
                        consultations: 0
                    };
                    current.consultations += 1;
                    if (!current.plant && item.plant) current.plant = item.plant;
                    patientMap.set(patientId, current);
                }
                setPatients([...patientMap.values()]);
            } catch (error) {
                if (active) setRequestError(error.message);
            } finally {
                if (active) setLoading(false);
            }
        }
        loadDashboard();
        return () => { active = false; };
    }, [setUser]);

    const updateBooking = async (booking, status) => {
        setRequestError('');
        try {
            await api(`/bookings/${booking._id}`, {
                method: 'PATCH',
                body: jsonBody({ status })
            });
            const result = await api('/bookings');
            const items = result.items.filter((item) => item.serviceType === 'consultation');
            setAppointments(items);
            setConsultations(items);
        } catch (error) {
            setRequestError(error.message);
        }
    };

    const saveProfile = async () => {
        setRequestError('');
        try {
            const result = await api('/auth/me', {
                method: 'PATCH',
                body: jsonBody({
                    fullName: doctorProfile.name,
                    phone: doctorProfile.phone,
                    provider: {
                        specialization: doctorProfile.specialization,
                        experience: doctorProfile.experience,
                        qualification: doctorProfile.qualification
                    }
                })
            });
            setUser(result.user);
        } catch (error) {
            setRequestError(error.message);
        }
    };

    const updateAvailability = async (available) => {
        setRequestError('');
        try {
            await api('/auth/me', { method: 'PATCH', body: jsonBody({ provider: { available } }) });
            setDoctorSettings((settings) => ({ ...settings, available }));
        } catch (error) {
            setRequestError(error.message);
        }
    };

    const updateDoctorSetting = async (key, value) => {
        const apiKey = {
            emailNotifications: 'emailNotifications',
            appointmentAlerts: 'bookingUpdates',
            consultationAlerts: 'consultationUpdates'
        }[key];
        setRequestError('');
        try {
            await api('/auth/me', { method: 'PATCH', body: jsonBody({ settings: { [apiKey]: value } }) });
            setDoctorSettings((settings) => ({ ...settings, [key]: value }));
        } catch (error) {
            setRequestError(error.message);
        }
    };


    const menuItems = [
        { name: 'Overview', icon: <FiGrid /> },
        { name: 'My Profile', icon: <FiUser /> },
        { name: 'Consultations', icon: <FiMessageCircle /> },
        { name: 'Appointments', icon: <FiCalendar /> },
        { name: 'Patients', icon: <FiUsers /> },
        { name: 'Settings', icon: <FiSettings /> }
    ];

    const stats = [
        { title: 'Total Consultations', value: consultations.length, icon: <FiClipboard /> },
        { title: 'Pending Requests', value: consultations.filter((item) => item.status === 'pending').length, icon: <FiClock /> },
        { title: 'Completed Cases', value: consultations.filter((item) => item.status === 'completed').length, icon: <FiCheckCircle /> },
        { title: 'Total Patients', value: patients.length, icon: <FiUsers /> }
    ];

    return (
        <div className="doctor-dashboard">
            <aside className={`doctor-sidebar ${sidebarOpen ? 'open' : ''}`}>
                <div className="doctor-sidebar-header">
                    <h2>Mali<span>.pk</span></h2>
                    <button
                        className="doctor-close-menu"
                        onClick={() => setSidebarOpen(false)}
                    >
                        <FiX />
                    </button>
                </div>

                <div className="doctor-profile">
                    <div className="doctor-avatar">{(user?.fullName || 'D').charAt(0).toUpperCase()}</div>
                    <h3>{user?.fullName || 'Plant Doctor'}</h3>
                    <span>{user?.provider?.specialization || 'Plant Specialist'}</span>
                </div>

                <nav className="doctor-nav">
                    {menuItems.map((item) => (
                        <button
                            key={item.name}
                            className={activeMenu === item.name ? 'active' : ''}
                            onClick={() => {
                                setActiveMenu(item.name);
                                setSidebarOpen(false);
                            }}
                        >
                            {item.icon}
                            <span>{item.name}</span>
                        </button>
                    ))}
                </nav>

                <button className="doctor-logout" onClick={async () => { await signOut(); navigate('/login', { replace: true }); }}>
                    <FiLogOut />
                    <span>Logout</span>
                </button>
            </aside>

            {sidebarOpen && (
                <div
                    className="doctor-sidebar-overlay"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <main className="doctor-main">
                <header className="doctor-topbar">
                    <button
                        className="doctor-menu-toggle"
                        onClick={() => setSidebarOpen(true)}
                    >
                        <FiMenu />
                    </button>

                    <div>
                        <h1>{activeMenu}</h1>
                        <p>Welcome back, {user?.fullName || 'Doctor'}.</p>
                    </div>

                    <div className="doctor-topbar-user">
                        <div className="doctor-avatar small">{(user?.fullName || 'D').charAt(0).toUpperCase()}</div>
                        <span>{user?.fullName || 'Plant Doctor'}</span>
                    </div>
                </header>

{loading && <p role="status">Loading your consultations…</p>}
{requestError && <p role="alert" className="dashboard-error">{requestError}</p>}

{activeMenu === 'Patients' && (
  <section className="doctor-content">
    <div className="doctor-overview-panel">
      <div className="doctor-section-heading">
        <div>
          <h2>My Patients</h2>
          <p>View your registered patients and their plant details.</p>
        </div>
        <span>{patients.length} Patients</span>
      </div>

      <div className="doctor-patient-list">
        {patients.map((item) => (
          <div className="doctor-patient-card" key={item.id}>
            <div className="doctor-patient-avatar">
              {item.name.charAt(0)}
            </div>

            <div className="doctor-patient-info">
              <h3>{item.name}</h3>
              <p>{item.email}</p>
              <p>{item.phone}</p>
            </div>

            <div className="doctor-patient-plant">
              <span>Plant</span>
              <strong>{item.plant}</strong>
              <small>{item.consultations} Consultations</small>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
)}

{activeMenu === 'Appointments' && (
  <section className="doctor-content">
    <div className="doctor-overview-panel">
      <div className="doctor-section-heading">
        <div>
          <h2>My Appointments</h2>
          <p>Manage your upcoming patient appointments.</p>
        </div>
        <span>{appointments.length} Appointments</span>
      </div>

      <div className="doctor-appointment-list">
        {appointments.map((item) => (
          <div className="doctor-appointment-card" key={item._id}>
            <div className="doctor-appointment-date">
              <FiCalendar />
              <strong>{new Date(item.scheduledAt).toLocaleDateString()}</strong>
              <span>{new Date(item.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>

            <div className="doctor-appointment-info">
              <h3>{item.customer?.fullName || 'Customer'}</h3>
              <p>{item.service}</p>
            </div>

            <div className="doctor-appointment-actions">
              <span className={`doctor-appointment-status ${item.status.toLowerCase()}`}>
                {item.status}
              </span>

              <select
                value={item.status}
                onChange={(e) => updateBooking(item, e.target.value)}
              >
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
)}

                {activeMenu === 'Consultations' && (
                    <section className="doctor-content">
                        <div className="doctor-overview-panel">
                            <div className="doctor-section-heading">
                                <div>
                                    <h2>Patient Consultations</h2>
                                    <p>Review and manage plant consultation requests.</p>
                                </div>
                                <span>{consultations.length} Requests</span>
                            </div>

                            <div className="doctor-consultation-list">
                                {consultations.map((item) => (
                                    <div className="doctor-consultation-card" key={item._id}>
                                        <div className="doctor-patient-avatar">
                                            {(item.customer?.fullName || 'C').charAt(0)}
                                        </div>

                                        <div className="doctor-consultation-info">
                                            <h3>{item.customer?.fullName || 'Customer'}</h3>
                                            <span>{item.plant}</span>
                                            <p>{item.issue || item.details}</p>
                                            <small>Submitted: {new Date(item.createdAt).toLocaleDateString()}</small>
                                        </div>

                                        <div className="doctor-consultation-actions">
                                            <span className={`doctor-case-status ${item.status.toLowerCase().replace(' ', '-')}`}>
                                                {item.status}
                                            </span>

                                            <select
                                                value={item.status}
                                                onChange={(e) => updateBooking(item, e.target.value)}
                                            >
                                                <option value="pending">Pending</option>
                                                <option value="in-progress">In Progress</option>
                                                <option value="completed">Completed</option>
                                            </select>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>
                )}

                {activeMenu === 'Overview' && (
                    <section className="doctor-content">
                        <div className="doctor-welcome">
                            <div>
                                <span>PLANT DOCTOR PANEL</span>
                                <h2>Good to see you, {user?.fullName || 'Doctor'}!</h2>
                                <p>Manage your plant consultations and help your patients.</p>
                            </div>
                            <div className="doctor-welcome-icon">🌿</div>
                        </div>

                        <div className="doctor-stats-grid">
                            {stats.map((item) => (
                                <div className="doctor-stat-card" key={item.title}>
                                    <div className="doctor-stat-icon">{item.icon}</div>
                                    <div>
                                        <p>{item.title}</p>
                                        <h3>{item.value}</h3>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="doctor-overview-panel">
                            <h2>Dashboard Overview</h2>
                            <p>
                                Your plant doctor dashboard is ready. Use the sidebar to
                                manage consultations, appointments and patient information.
                            </p>
                        </div>
                    </section>
                )}

{activeMenu === 'Settings' && (
  <section className="doctor-content">
    <div className="doctor-overview-panel">
      <div className="doctor-section-heading">
        <div>
          <h2>Account Settings</h2>
          <p>Manage your availability and notifications.</p>
        </div>
      </div>

      <div className="doctor-settings-list">
        <label className="doctor-setting-item">
          <div>
            <strong>Available for Consultations</strong>
            <p>Allow patients to request consultations.</p>
          </div>
          <input
            type="checkbox"
            checked={doctorSettings.available}
            onChange={(e) => updateAvailability(e.target.checked)}
          />
        </label>

        <label className="doctor-setting-item">
          <div>
            <strong>Email Notifications</strong>
            <p>Receive updates through email.</p>
          </div>
          <input
            type="checkbox"
            checked={doctorSettings.emailNotifications}
            onChange={(e) => updateDoctorSetting('emailNotifications', e.target.checked)}
          />
        </label>

        <label className="doctor-setting-item">
          <div>
            <strong>Appointment Alerts</strong>
            <p>Get notified about appointment updates.</p>
          </div>
          <input
            type="checkbox"
            checked={doctorSettings.appointmentAlerts}
            onChange={(e) => updateDoctorSetting('appointmentAlerts', e.target.checked)}
          />
        </label>

        <label className="doctor-setting-item">
          <div>
            <strong>Consultation Alerts</strong>
            <p>Get notified about new consultation requests.</p>
          </div>
          <input
            type="checkbox"
            checked={doctorSettings.consultationAlerts}
            onChange={(e) => updateDoctorSetting('consultationAlerts', e.target.checked)}
          />
        </label>
      </div>
    </div>
  </section>
)}

{activeMenu === 'My Profile' && (
  <section className="doctor-content">
    <div className="doctor-overview-panel">
      <div className="doctor-section-heading">
        <div>
          <h2>My Profile</h2>
          <p>View and update your professional information.</p>
        </div>
      </div>

      <div className="doctor-profile-form">
        <div className="doctor-profile-field">
          <label>Full Name</label>
          <input
            type="text"
            value={doctorProfile.name}
            onChange={(e) =>
              setDoctorProfile({ ...doctorProfile, name: e.target.value })
            }
          />
        </div>

        <div className="doctor-profile-field">
          <label>Email Address</label>
          <input
            type="email"
            value={doctorProfile.email}
            disabled
          />
        </div>

        <div className="doctor-profile-field">
          <label>Phone Number</label>
          <input
            type="text"
            value={doctorProfile.phone}
            onChange={(e) =>
              setDoctorProfile({ ...doctorProfile, phone: e.target.value })
            }
          />
        </div>

        <div className="doctor-profile-field">
          <label>Specialization</label>
          <input
            type="text"
            value={doctorProfile.specialization}
            onChange={(e) =>
              setDoctorProfile({ ...doctorProfile, specialization: e.target.value })
            }
          />
        </div>

        <div className="doctor-profile-field">
          <label>Experience</label>
          <input
            type="text"
            value={doctorProfile.experience}
            onChange={(e) =>
              setDoctorProfile({ ...doctorProfile, experience: e.target.value })
            }
          />
        </div>

        <div className="doctor-profile-field">
          <label>Qualification</label>
          <input
            type="text"
            value={doctorProfile.qualification}
            onChange={(e) =>
              setDoctorProfile({ ...doctorProfile, qualification: e.target.value })
            }
          />
        </div>
      </div>
      <button type="button" onClick={saveProfile}>Save Profile</button>
    </div>
  </section>
)}

            </main>
        </div>
    );
};

export default PlantDoctorDashboard;
