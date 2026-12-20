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

const buildPatients = (items) => {
  const patientMap = new Map();
  for (const item of items) {
    if (!item.customer) continue;
    const patientId = item.customer._id || item.customer.email;
    if (!patientId) continue;
    const current = patientMap.get(patientId) || {
      id: patientId,
      name: item.customer.fullName || 'Customer',
      email: item.customer.email || '',
      phone: item.customer.phone || '',
      plant: '—',
      consultations: 0
    };
    current.consultations += 1;
    if ((!current.plant || current.plant === '—') && item.plant) current.plant = item.plant;
    patientMap.set(patientId, current);
  }
  return [...patientMap.values()];
};

const mergeBooking = (existing, returned, fallbackPatch) => {
  const patch = returned || fallbackPatch || {};
  const merged = { ...existing, ...patch };
  if (existing.customer && (!returned?.customer || typeof returned.customer !== 'object')) {
    merged.customer = existing.customer;
  }
  return merged;
};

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
    const [notices, setNotices] = useState([]);
    const [notice, setNotice] = useState('');
    const [drafts, setDrafts] = useState({});
    const [doctorProfile, setDoctorProfile] = useState({
        name: '',
        email: '',
        phone: '',
        whatsappNumber: '',
        city: '',
        specialization: '',
        experience: '',
        qualification: '',
        consultationFee: ''
    });
    const [loading, setLoading] = useState(true);
    const [requestError, setRequestError] = useState('');

    useEffect(() => {
        let active = true;
        async function loadDashboard() {
            try {
                const [accountResult, bookingResult, noticesResult] = await Promise.all([api('/auth/me'), api('/bookings'), api('/notifications')]);
                if (!active) return;
                const currentUser = accountResult.user;
                setUser(currentUser);
                setDoctorProfile({
                    name: currentUser.fullName || '',
                    email: currentUser.email || '',
                    phone: currentUser.phone || '',
                    whatsappNumber: currentUser.whatsappNumber || '',
                    city: currentUser.city || currentUser.provider?.city || '',
                    specialization: currentUser.provider?.specialization || '',
                    experience: currentUser.provider?.experience || '',
                    qualification: currentUser.provider?.qualification || '',
                    consultationFee: currentUser.provider?.consultationFee ?? ''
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
                const patients = buildPatients(items);
                setPatients(patients);
                setNotices(noticesResult.notices || []);
                setDrafts(draftsResult.drafts || []);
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
        setNotice('');
        try {
            const result = await api(`/bookings/${booking._id}`, {
                method: 'PATCH',
                body: jsonBody({ status })
            });
            const updated = mergeBooking(booking, result?.booking, { status });
            const nextItems = consultations.map(b => b._id === booking._id ? updated : b);
            setAppointments(nextItems);
            setConsultations(nextItems);
            setPatients(buildPatients(nextItems));
            setNotice('Booking status updated.');
        } catch (error) {
            setRequestError(error.message);
        }
    };

    const saveProfile = async () => {
        setRequestError('');
        setNotice('');
        try {
            const result = await api('/auth/me', {
                method: 'PATCH',
                body: jsonBody({
                    fullName: doctorProfile.name,
                    phone: doctorProfile.phone,
                    whatsappNumber: doctorProfile.whatsappNumber,
                    city: doctorProfile.city,
                    provider: {
                        specialization: doctorProfile.specialization,
                        experience: doctorProfile.experience,
                        qualification: doctorProfile.qualification,
                        consultationFee: Math.max(0, Number(doctorProfile.consultationFee) || 0)
                    }
                })
            });
            if (result?.user) setUser(result.user);
            setNotice('Profile saved.');
        } catch (error) {
            setRequestError(error.message);
        }
    };

    const updateAvailability = async (available) => {
        setRequestError('');
        setNotice('');
        try {
            const result = await api('/auth/me', { method: 'PATCH', body: jsonBody({ provider: { available } }) });
            if (result?.user) setUser(result.user);
            setDoctorSettings((settings) => ({ ...settings, available }));
            setNotice('Availability updated.');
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
        setNotice('');
        try {
            const result = await api('/auth/me', { method: 'PATCH', body: jsonBody({ settings: { [apiKey]: value } }) });
            if (result?.user) setUser(result.user);
            setDoctorSettings((settings) => ({ ...settings, [key]: value }));
            setNotice('Settings updated.');
        } catch (error) {
            setRequestError(error.message);
        }
    };

    const saveConsultationNotes = async (booking) => {
        setRequestError('');
        setNotice('');
        const draft = drafts[booking._id] || {};
        try {
            const result = await api(`/bookings/${booking._id}`, {
                method: 'PATCH',
                body: jsonBody({
                    diagnosis: draft.diagnosis ?? booking.diagnosis,
                    treatment: draft.treatment ?? booking.treatment
                })
            });
            const updated = mergeBooking(booking, result?.booking, {});
            const nextItems = consultations.map(b => b._id === booking._id ? updated : b);
            setAppointments(nextItems);
            setConsultations(nextItems);
            setNotice('Consultation advice saved.');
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
        { name: 'Settings', icon: <FiSettings /> },
        { name: 'Notifications', icon: <FiMessageCircle /> }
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

            <button className="doctor-sidebar-overlay" onClick={() => setSidebarOpen(false)} />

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

                <div className="doctor-main-content">
{loading && <p role="status">Loading your consultations…</p>}
{requestError && <p role="alert" className="dashboard-error">{requestError}</p>}
{notice && <p role="status" style={{ color: '#166534', background: '#dcfce7', padding: '10px 14px', borderRadius: '8px', marginBottom: '12px' }}>{notice}</p>}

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
        {patients.length > 0 ? patients.map((item) => (
          <div className="doctor-patient-card" key={item.id}>
            <div className="doctor-patient-avatar">
              {(item.name || 'C').charAt(0).toUpperCase()}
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
        )) : <p>No patients found.</p>}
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
        {appointments.length > 0 ? appointments.map((item) => (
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
              <span className={`doctor-appointment-status ${(item.status || 'pending').toLowerCase().replace(/\s+/g, '-')}`}>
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
        )) : <p>No appointments found.</p>}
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
        {consultations.length > 0 ? consultations.map((item) => (
          <div className="doctor-consultation-card" key={item._id}>
            <div className="doctor-patient-avatar">
              {(item.customer?.fullName || 'C').charAt(0).toUpperCase()}
            </div>

            <div className="doctor-consultation-info">
              <h3>{item.customer?.fullName || 'Customer'}</h3>
              <span>{item.plant}</span>
              <p>{item.issue || item.details}</p>
              {item.images?.[0] && <img src={item.images[0]} alt="Plant" style={{ width: '96px', height: '96px', objectFit: 'cover', borderRadius: '8px', margin: '8px 0' }} />}
              <textarea
                placeholder="Diagnosis"
                value={drafts[item._id]?.diagnosis ?? item.diagnosis ?? ''}
                onChange={(e) => setDrafts(prev => ({ ...prev, [item._id]: { ...(prev[item._id] || {}), diagnosis: e.target.value } }))}
              />
              <textarea
                placeholder="Treatment & care instructions"
                value={drafts[item._id]?.treatment ?? item.treatment ?? ''}
                onChange={(e) => setDrafts(prev => ({ ...prev, [item._id]: { ...(prev[item._id] || {}), treatment: e.target.value } }))}
              />
              <button type="button" onClick={() => saveConsultationNotes(item)}>Save Advice</button>
              <small>Submitted: {new Date(item.createdAt).toLocaleDateString()}</small>
            </div>

            <div className="doctor-consultation-actions">
              <span className={`doctor-case-status ${(item.status || 'pending').toLowerCase().replace(/\s+/g, '-')}`}>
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
        )) : <p>No consultation requests found.</p>}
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

{activeMenu === 'Notifications' && (
  <section className="doctor-content">
    <div className="doctor-overview-panel">
      <div className="doctor-section-heading">
        <div>
          <h2>Notifications</h2>
          <p>View and manage your notifications.</p>
        </div>
      </div>

      <div className="doctor-notifications-list">
        {notices.map((item) => (
          <div className="doctor-notification-card" key={item.id}>
            <div className="doctor-notification-icon">
              {item.type === 'booking' ? <FiCalendar /> : <FiMessageCircle />}
            </div>

            <div className="doctor-notification-content">
              <h3>{item.title}</h3>
              <p>{item.message}</p>
              <small>{new Date(item.createdAt).toLocaleDateString()}</small>
            </div>

            <div className="doctor-notification-actions">
              <button onClick={() => setNotices((notices) => notices.filter((n) => n.id !== item.id))}>
                Mark as Read
              </button>
            </div>
          </div>
        ))}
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
          <label>WhatsApp Number</label>
          <input
            type="text"
            value={doctorProfile.whatsappNumber}
            onChange={(e) =>
              setDoctorProfile({ ...doctorProfile, whatsappNumber: e.target.value })
            }
          />
        </div>

        <div className="doctor-profile-field">
          <label>City</label>
          <input
            type="text"
            value={doctorProfile.city}
            onChange={(e) =>
              setDoctorProfile({ ...doctorProfile, city: e.target.value })
            }
          />
        </div>

        <div className="doctor-profile-field">
          <label>Consultation Fee (PKR)</label>
          <input
            type="number"
            min="0"
            value={doctorProfile.consultationFee}
            onChange={(e) =>
              setDoctorProfile({ ...doctorProfile, consultationFee: e.target.value })
            }
          />
        </div>

        <button type="button" onClick={saveProfile}>Save Profile</button>
      </div>
    </div>
  </section>
)}

</div>

<footer className="doctor-footer">
  <p>2024 Mali.pk. All rights reserved.</p>
</footer>
</main>
</div>
);
};

export default PlantDoctorDashboard;