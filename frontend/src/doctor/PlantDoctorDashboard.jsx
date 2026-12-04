
import React, { useState } from 'react';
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
    const [activeMenu, setActiveMenu] = useState('Overview');
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [consultations, setConsultations] = useState([
        {
            id: 1,
            patient: 'Ali Ahmed',
            plant: 'Money Plant',
            issue: 'Yellow leaves and weak growth',
            date: '2026-12-02',
            status: 'Pending'
        },
        {
            id: 2,
            patient: 'Sara Khan',
            plant: 'Rose Plant',
            issue: 'White spots on leaves',
            date: '2026-12-03',
            status: 'In Progress'
        },
        {
            id: 3,
            patient: 'Ahmed Raza',
            plant: 'Snake Plant',
            issue: 'Leaves turning brown',
            date: '2026-12-04',
            status: 'Completed'
        }
    ]);
    const [appointments, setAppointments] = useState([
  {
    id: 1,
    patient: 'Ali Ahmed',
    service: 'Money Plant Consultation',
    date: '2026-12-05',
    time: '10:00 AM',
    status: 'Confirmed'
  },
  {
    id: 2,
    patient: 'Sara Khan',
    service: 'Rose Plant Treatment',
    date: '2026-12-06',
    time: '12:30 PM',
    status: 'Pending'
  },
  {
    id: 3,
    patient: 'Ahmed Raza',
    service: 'Plant Health Checkup',
    date: '2026-12-07',
    time: '03:00 PM',
    status: 'Confirmed'
  }
]);
const [patients, setPatients] = useState([
  {
    id: 1,
    name: 'Ali Ahmed',
    email: 'ali@example.com',
    phone: '03001234567',
    plant: 'Money Plant',
    consultations: 3
  },
  {
    id: 2,
    name: 'Sara Khan',
    email: 'sara@example.com',
    phone: '03111234567',
    plant: 'Rose Plant',
    consultations: 2
  },
  {
    id: 3,
    name: 'Ahmed Raza',
    email: 'ahmed@example.com',
    phone: '03221234567',
    plant: 'Snake Plant',
    consultations: 1
  }
]);
const [doctorSettings, setDoctorSettings] = useState({
  available: true,
  emailNotifications: true,
  appointmentAlerts: true,
  consultationAlerts: true
});

const [doctorProfile, setDoctorProfile] = useState({
  name: 'Dr. Ayesha Khan',
  email: 'doctor@example.com',
  phone: '03001234567',
  specialization: 'Plant Pathology',
  experience: '5 Years',
  qualification: 'MSc Agriculture'
});


    const menuItems = [
        { name: 'Overview', icon: <FiGrid /> },
        { name: 'My Profile', icon: <FiUser /> },
        { name: 'Consultations', icon: <FiMessageCircle /> },
        { name: 'Appointments', icon: <FiCalendar /> },
        { name: 'Patients', icon: <FiUsers /> },
        { name: 'Settings', icon: <FiSettings /> }
    ];

    const stats = [
        { title: 'Total Consultations', value: '48', icon: <FiClipboard /> },
        { title: 'Pending Requests', value: '08', icon: <FiClock /> },
        { title: 'Completed Cases', value: '32', icon: <FiCheckCircle /> },
        { title: 'Total Patients', value: '40', icon: <FiUsers /> }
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
                    <div className="doctor-avatar">PD</div>
                    <h3>Plant Doctor</h3>
                    <span>Plant Specialist</span>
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

                <button className="doctor-logout">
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
                        <p>Welcome back to your Mali.pk dashboard.</p>
                    </div>

                    <div className="doctor-topbar-user">
                        <div className="doctor-avatar small">PD</div>
                        <span>Plant Doctor</span>
                    </div>
                </header>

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
          <div className="doctor-appointment-card" key={item.id}>
            <div className="doctor-appointment-date">
              <FiCalendar />
              <strong>{item.date}</strong>
              <span>{item.time}</span>
            </div>

            <div className="doctor-appointment-info">
              <h3>{item.patient}</h3>
              <p>{item.service}</p>
            </div>

            <div className="doctor-appointment-actions">
              <span className={`doctor-appointment-status ${item.status.toLowerCase()}`}>
                {item.status}
              </span>

              <select
                value={item.status}
                onChange={(e) =>
                  setAppointments((prev) =>
                    prev.map((appointment) =>
                      appointment.id === item.id
                        ? { ...appointment, status: e.target.value }
                        : appointment
                    )
                  )
                }
              >
                <option>Pending</option>
                <option>Confirmed</option>
                <option>Completed</option>
                <option>Cancelled</option>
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
                                    <div className="doctor-consultation-card" key={item.id}>
                                        <div className="doctor-patient-avatar">
                                            {item.patient.charAt(0)}
                                        </div>

                                        <div className="doctor-consultation-info">
                                            <h3>{item.patient}</h3>
                                            <span>{item.plant}</span>
                                            <p>{item.issue}</p>
                                            <small>Submitted: {item.date}</small>
                                        </div>

                                        <div className="doctor-consultation-actions">
                                            <span className={`doctor-case-status ${item.status.toLowerCase().replace(' ', '-')}`}>
                                                {item.status}
                                            </span>

                                            <select
                                                value={item.status}
                                                onChange={(e) =>
                                                    setConsultations((prev) =>
                                                        prev.map((consultation) =>
                                                            consultation.id === item.id
                                                                ? { ...consultation, status: e.target.value }
                                                                : consultation
                                                        )
                                                    )
                                                }
                                            >
                                                <option>Pending</option>
                                                <option>In Progress</option>
                                                <option>Completed</option>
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
                                <h2>Good to see you, Doctor!</h2>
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
            onChange={(e) =>
              setDoctorSettings({
                ...doctorSettings,
                available: e.target.checked
              })
            }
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
            onChange={(e) =>
              setDoctorSettings({
                ...doctorSettings,
                emailNotifications: e.target.checked
              })
            }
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
            onChange={(e) =>
              setDoctorSettings({
                ...doctorSettings,
                appointmentAlerts: e.target.checked
              })
            }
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
            onChange={(e) =>
              setDoctorSettings({
                ...doctorSettings,
                consultationAlerts: e.target.checked
              })
            }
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
            onChange={(e) =>
              setDoctorProfile({ ...doctorProfile, email: e.target.value })
            }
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
    </div>
  </section>
)}

                {activeMenu !== 'Overview' && (
                    <section className="doctor-content">
                        <div className="doctor-overview-panel">
                            <h2>{activeMenu}</h2>
                            <p>This section will be developed next.</p>
                        </div>
                    </section>
                )}
            </main>
        </div>
    );
};

export default PlantDoctorDashboard;
