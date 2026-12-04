
import React, { useState } from 'react';
import {
  FiGrid,
  FiUser,
  FiShoppingBag,
  FiCalendar,
  FiMessageCircle,
  FiHeart,
  FiBell,
  FiHelpCircle,
  FiSettings,
  FiLogOut,
  FiMenu,
  FiX,
  FiFeather,
  FiArrowUpRight,
  FiClock,
  FiCheckCircle,
  FiPlus,
  FiSearch
} from 'react-icons/fi';
import { Link } from 'react-router-dom';
import '../App.css';

const menuItems = [
  { label: 'Overview', icon: <FiGrid /> },
  { label: 'My Profile', icon: <FiUser /> },
  { label: 'My Orders', icon: <FiShoppingBag /> },
  { label: 'My Bookings', icon: <FiCalendar /> },
  { label: 'Plant Consultations', icon: <FiMessageCircle /> },
  { label: 'Wishlist', icon: <FiHeart /> },
  { label: 'Notifications', icon: <FiBell /> },
  { label: 'Complaints & Support', icon: <FiHelpCircle /> },
  { label: 'Settings', icon: <FiSettings /> }
];

function CustomerDashboard() {
  const [activeMenu, setActiveMenu] = useState('Overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profile, setProfile] = useState({
  fullName: 'Green Lover',
  email: 'customer@example.com',
  phone: '',
  city: '',
  address: ''
});

const [editProfile, setEditProfile] = useState(false);

const [orders] = useState([
  {
    id: 'MALI-1024',
    product: 'Monstera Deliciosa',
    category: 'Indoor Plant',
    date: '04 December 2026',
    quantity: 2,
    amount: 'Rs. 3,500',
    payment: 'Cash on Delivery',
    status: 'Processing'
  },
  {
    id: 'MALI-1023',
    product: 'Peace Lily',
    category: 'Flowering Plant',
    date: '02 December 2026',
    quantity: 1,
    amount: 'Rs. 1,800',
    payment: 'Cash on Delivery',
    status: 'Delivered'
  },
  {
    id: 'MALI-1022',
    product: 'Garden Soil Mix',
    category: 'Gardening Supplies',
    date: '28 November 2026',
    quantity: 3,
    amount: 'Rs. 2,400',
    payment: 'Cash on Delivery',
    status: 'Pending'
  }
]);

const [selectedOrder, setSelectedOrder] = useState(null);

const [bookings, setBookings] = useState([
  {
    id: 'BOOK-1001',
    gardener: 'Ahmed Garden Care',
    service: 'Garden Maintenance',
    date: '06 December 2026',
    time: '10:00 AM',
    charges: 'Rs. 2,500',
    status: 'Confirmed'
  },
  {
    id: 'BOOK-1002',
    gardener: 'Green Touch Services',
    service: 'Lawn Cleaning',
    date: '08 December 2026',
    time: '02:00 PM',
    charges: 'Rs. 1,800',
    status: 'Pending'
  },
  {
    id: 'BOOK-1003',
    gardener: 'Nature Garden Experts',
    service: 'Plant Care',
    date: '29 November 2026',
    time: '11:30 AM',
    charges: 'Rs. 1,500',
    status: 'Completed'
  }
]);

const [selectedBooking, setSelectedBooking] = useState(null);
const [consultations, setConsultations] = useState([
  {
    id: 'CONS-1001',
    doctor: 'Dr. Ayesha Khan',
    problem: 'Yellow Leaves on Money Plant',
    date: '04 December 2026',
    status: 'Completed',
    diagnosis: 'Possible overwatering and poor drainage.',
    treatment: 'Reduce watering, ensure proper drainage, and keep the plant in indirect sunlight.',
    image: 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?w=500'
  },
  {
    id: 'CONS-1002',
    doctor: 'Dr. Ahmed Raza',
    problem: 'White Spots on Rose Plant',
    date: '03 December 2026',
    status: 'In Review',
    diagnosis: 'Doctor is reviewing your plant symptoms.',
    treatment: 'Treatment instructions will be available after the review.',
    image: 'https://images.unsplash.com/photo-1497250681960-ef046c08a56e?w=500'
  },
  {
    id: 'CONS-1003',
    doctor: 'Not Assigned',
    problem: 'Tomato Plant Leaves Curling',
    date: '02 December 2026',
    status: 'Pending',
    diagnosis: 'Waiting for a Plant Doctor.',
    treatment: 'Please wait for the doctor to review your request.',
    image: 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?w=500'
  }
]);

const [selectedConsultation, setSelectedConsultation] = useState(null);
const [notifications, setNotifications] = useState([
    
  {
    id: 1,
    title: 'Order Confirmed',
    message: 'Your order ORD-1001 has been confirmed successfully.',
    date: 'Today',
    type: 'order',
    unread: true
  },
  {
    id: 2,
    title: 'Booking Confirmed',
    message: 'Your gardener service booking has been confirmed.',
    date: 'Yesterday',
    type: 'booking',
    unread: true
  },
  {
    id: 3,
    title: 'Plant Consultation Update',
    message: 'Dr. Ayesha Khan has completed your plant consultation.',
    date: '2 days ago',
    type: 'consultation',
    unread: false
  },
  {
    id: 4,
    title: 'Welcome to Mali.pk',
    message: 'Thank you for joining our gardening community.',
    date: '3 days ago',
    type: 'general',
    unread: false
  }
]);
const [complaints, setComplaints] = useState([
  {
    id: 1,
    subject: 'Order delivery delay',
    category: 'Order Issue',
    message: 'My order has not arrived yet.',
    date: '2026-12-02',
    status: 'In Progress'
  },
  {
    id: 2,
    subject: 'Gardener booking query',
    category: 'Booking Issue',
    message: 'I need an update about my gardener booking.',
    date: '2026-12-03',
    status: 'Resolved'
  }
]);
const [settings, setSettings] = useState({
  emailNotifications: true,
  orderUpdates: true,
  bookingUpdates: true,
  consultationUpdates: true
});
const [wishlist, setWishlist] = useState([
  {
    id: 1,
    name: 'Monstera Deliciosa',
    category: 'Indoor Plant',
    price: 'Rs. 3,500',
    image: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=500'
  },
  {
    id: 2,
    name: 'Peace Lily',
    category: 'Flowering Plant',
    price: 'Rs. 1,800',
    image: 'https://images.unsplash.com/photo-1593691509543-c55fb32e5cee?w=500'
  },
  {
    id: 3,
    name: 'Snake Plant',
    category: 'Air Purifying Plant',
    price: 'Rs. 2,200',
    image: 'https://images.unsplash.com/photo-1593482892290-f54927ae2c7e?w=500'
  },
  {
    id: 4,
    name: 'Garden Soil Mix',
    category: 'Gardening Supplies',
    price: 'Rs. 800',
    image: 'https://images.unsplash.com/photo-1589923188900-85dae523342b?w=500'
  }
]);



const handleProfileChange = (e) => {
  const { name, value } = e.target;
  setProfile((prev) => ({ ...prev, [name]: value }));
};

  const stats = [
    { title: 'Total Orders', value: '08', icon: <FiShoppingBag />, note: 'All your purchases' },
    { title: 'My Bookings', value: '03', icon: <FiCalendar />, note: 'Gardening services' },
    { title: 'Consultations', value: '05', icon: <FiMessageCircle />, note: 'Plant doctor sessions' },
    { title: 'Wishlist Items', value: '12', icon: <FiHeart />, note: 'Saved favourites' }
  ];

  const activities = [
    { title: 'Order #MALI-1024', detail: 'Your plant order is being processed.', status: 'Processing', date: 'Today' },
    { title: 'Gardener Booking', detail: 'Your garden maintenance request.', status: 'Confirmed', date: 'Yesterday' },
    { title: 'Plant Consultation', detail: 'Your doctor has replied to your query.', status: 'Completed', date: '2 days ago' }
  ];

  const renderContent = () => {

    if (activeMenu === 'Plant Consultations' && !selectedConsultation) {
  return (
    <div className="customer-orders-section">
      <div className="customer-section-heading">
        <div>
          <h2>Plant Consultations</h2>
          <p>Track your plant health questions and doctor's advice.</p>
        </div>
        <span className="customer-total-count">
          {consultations.length} Consultations
        </span>
      </div>

      <div className="customer-orders-list">
        {consultations.map((consultation) => (
          <div className="customer-order-card" key={consultation.id}>
            <div className="customer-order-product-icon">
              <FiMessageCircle size={22} />
            </div>

            <div className="customer-order-info">
              <h3>{consultation.problem}</h3>
              <p>Doctor: {consultation.doctor}</p>
              <span>{consultation.date}</span>
            </div>

            <div className="customer-order-actions">
              <span className={`customer-order-status ${consultation.status.toLowerCase().replace(' ', '-')}`}>
                {consultation.status}
              </span>

              <button
                className="customer-order-view-btn"
                onClick={() => setSelectedConsultation(consultation)}
              >
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
if (activeMenu === 'Plant Consultations' && selectedConsultation) {
  return (
    <div className="customer-orders-section">
      <button
        className="customer-order-back"
        onClick={() => setSelectedConsultation(null)}
      >
        ← Back to Consultations
      </button>

      <div className="customer-order-details">
        <h2>Consultation Details</h2>

        <div className="consultation-detail-image">
          <img
            src={selectedConsultation.image}
            alt={selectedConsultation.problem}
          />
        </div>

        <h3>{selectedConsultation.problem}</h3>

        <p><strong>Consultation ID:</strong> {selectedConsultation.id}</p>
        <p><strong>Plant Doctor:</strong> {selectedConsultation.doctor}</p>
        <p><strong>Date:</strong> {selectedConsultation.date}</p>
        <p><strong>Status:</strong> {selectedConsultation.status}</p>

        <div className="consultation-advice">
          <h3>Doctor's Diagnosis</h3>
          <p>{selectedConsultation.diagnosis}</p>

          <h3>Treatment & Care Instructions</h3>
          <p>{selectedConsultation.treatment}</p>
        </div>
      </div>
    </div>
  );
}
  if (activeMenu === 'My Bookings') {
    return (
    <section className="customer-orders-section">
      <div className="customer-panel customer-orders-panel">
        <div className="customer-panel-heading">
          <div>
            <span className="customer-eyebrow">GARDENING SERVICES</span>
            <h2>My Bookings</h2>
            <p className="customer-orders-subtitle">
              Manage your gardener appointments and service requests.
            </p>
          </div>
          <span className="customer-orders-count">
            {bookings.length} Bookings
          </span>
        </div>

        {selectedBooking ? (
          <div className="customer-order-details">
            <button
              className="customer-order-back"
              onClick={() => setSelectedBooking(null)}
            >
              ← Back to Bookings
            </button>

            <h3>Booking Details</h3>
            <p><strong>Booking ID:</strong> {selectedBooking.id}</p>
            <p><strong>Gardener:</strong> {selectedBooking.gardener}</p>
            <p><strong>Service:</strong> {selectedBooking.service}</p>
            <p><strong>Date:</strong> {selectedBooking.date}</p>
            <p><strong>Time:</strong> {selectedBooking.time}</p>
            <p><strong>Charges:</strong> {selectedBooking.charges}</p>
            <p><strong>Status:</strong> {selectedBooking.status}</p>

            {selectedBooking.status !== 'Completed' &&
              selectedBooking.status !== 'Cancelled' && (
                <button
                  className="customer-profile-save"
                  onClick={() => {
                    setBookings((prev) =>
                      prev.map((booking) =>
                        booking.id === selectedBooking.id
                          ? { ...booking, status: 'Cancelled' }
                          : booking
                      )
                    );
                    setSelectedBooking({
                      ...selectedBooking,
                      status: 'Cancelled'
                    });
                  }}
                >
                  Cancel Booking
                </button>
              )}
          </div>
        ) : (
          <div className="customer-orders-list">
            {bookings.map((booking) => (
              <div className="customer-order-card" key={booking.id}>
                <div className="customer-order-product-icon">
                  <FiCalendar />
                </div>

                <div className="customer-order-info">
                  <span className="customer-order-id">{booking.id}</span>
                  <h3>{booking.service}</h3>
                  <p>{booking.gardener}</p>
                  <small>{booking.date} · {booking.time}</small>
                </div>

                <div className="customer-order-payment">
                  <strong>{booking.charges}</strong>
                  <small>Service Charges</small>
                </div>

                <span className={`customer-order-status ${booking.status.toLowerCase()}`}>
                  {booking.status}
                </span>

                <button
                  className="customer-order-view"
                  onClick={() => setSelectedBooking(booking)}
                >
                  View Details
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
if (activeMenu === 'Settings') {
  return (
    <section className="customer-orders-section">
      <div className="customer-panel customer-orders-panel">
        <div className="customer-panel-heading">
          <div>
            <span className="customer-eyebrow">ACCOUNT PREFERENCES</span>
            <h2>Settings</h2>
            <p className="customer-orders-subtitle">
              Manage your notification preferences.
            </p>
          </div>
        </div>

        <div className="customer-settings-panel">
          <h3>Notification Preferences</h3>
          <p>Choose which updates you want to receive.</p>

          {[
            { key: 'emailNotifications', label: 'Email Notifications', description: 'Receive important updates through email.' },
            { key: 'orderUpdates', label: 'Order Updates', description: 'Get updates about your orders.' },
            { key: 'bookingUpdates', label: 'Booking Updates', description: 'Get updates about gardener bookings.' },
            { key: 'consultationUpdates', label: 'Plant Consultation Updates', description: 'Get updates from plant doctors.' }
          ].map((item) => (
            <div className="customer-setting-row" key={item.key}>
              <div>
                <h4>{item.label}</h4>
                <span>{item.description}</span>
              </div>

              <label className="customer-setting-toggle">
                <input
                  type="checkbox"
                  checked={settings[item.key]}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      [item.key]: e.target.checked
                    }))
                  }
                />
                <span className="customer-setting-slider"></span>
              </label>
            </div>
          ))}

          <div className="customer-settings-note">
            Your preferences are currently saved for this demo session only.
          </div>
        </div>
      </div>
    </section>
  );
}
if (activeMenu === 'Complaints & Support') {
  return (
    <section className="customer-orders-section">
      <div className="customer-panel customer-orders-panel">
        <div className="customer-panel-heading">
          <div>
            <span className="customer-eyebrow">WE ARE HERE TO HELP</span>
            <h2>Complaints & Support</h2>
            <p className="customer-orders-subtitle">
              Submit a complaint and track its progress.
            </p>
          </div>
          <span className="customer-orders-count">
            {complaints.length} Complaints
          </span>
        </div>

        <form
          className="customer-complaint-form"
          onSubmit={(e) => {
            e.preventDefault();

            const form = e.currentTarget;
            const formData = new FormData(form);

            const subject = formData.get('subject');
            const category = formData.get('category');
            const message = formData.get('message');

            if (!subject || !category || !message) return;

            setComplaints((prev) => [
              {
                id: Date.now(),
                subject,
                category,
                message,
                date: new Date().toISOString().slice(0, 10),
                status: 'Pending'
              },
              ...prev
            ]);

            form.reset();
            alert('Your complaint has been submitted successfully (Demo).');
          }}
        >
          <h3>Submit a New Complaint</h3>

          <label>Complaint Subject</label>
          <input name="subject" type="text" placeholder="Enter complaint subject" required />

          <label>Complaint Category</label>
          <select name="category" required defaultValue="">
            <option value="" disabled>Select category</option>
            <option>Order Issue</option>
            <option>Booking Issue</option>
            <option>Plant Consultation</option>
            <option>Payment Issue</option>
            <option>Other</option>
          </select>

          <label>Describe Your Complaint</label>
          <textarea name="message" rows="4" placeholder="Write your complaint here..." required />

          <button type="submit">Submit Complaint</button>
        </form>

        <div className="customer-complaints-list">
          <h3>My Complaints</h3>

          {complaints.map((item) => (
            <div className="customer-complaint-card" key={item.id}>
              <div className="customer-complaint-heading">
                <div>
                  <span>{item.category}</span>
                  <h4>{item.subject}</h4>
                </div>
                <span className={`customer-complaint-status ${item.status.toLowerCase().replace(' ', '-')}`}>
                  {item.status}
                </span>
              </div>

              <p>{item.message}</p>
              <small>Submitted: {item.date}</small>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
if (activeMenu === 'Notifications') {
  return (
    <section className="customer-orders-section">
      <div className="customer-panel customer-orders-panel">
        <div className="customer-panel-heading">
          <div>
            <span className="customer-eyebrow">STAY UPDATED</span>
            <h2>Notifications</h2>
            <p className="customer-orders-subtitle">
              Stay informed about your orders, bookings and consultations.
            </p>
          </div>

          <span className="customer-orders-count">
            {notifications.filter((item) => item.unread).length} Unread
          </span>
        </div>

        <div className="customer-notifications-list">
          {notifications.map((item) => (
            <div
              className={`customer-notification-card ${item.unread ? 'unread' : ''}`}
              key={item.id}
            >
              <div className="customer-notification-icon">
                {item.type === 'order' && <FiShoppingBag />}
                {item.type === 'booking' && <FiCalendar />}
                {item.type === 'consultation' && <FiMessageCircle />}
                {item.type === 'general' && <FiBell />}
              </div>

              <div className="customer-notification-content">
                <div className="customer-notification-heading">
                  <h3>{item.title}</h3>
                  <span>{item.date}</span>
                </div>

                <p>{item.message}</p>

                {item.unread && (
                  <button
                    onClick={() =>
                      setNotifications((prev) =>
                        prev.map((notification) =>
                          notification.id === item.id
                            ? { ...notification, unread: false }
                            : notification
                        )
                      )
                    }
                  >
                    Mark as read
                  </button>
                )}
              </div>

              {item.unread && (
                <span className="customer-notification-dot"></span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
if (activeMenu === 'Wishlist') {
  return (
    <section className="customer-orders-section">
      <div className="customer-panel customer-orders-panel">
        <div className="customer-panel-heading">
          <div>
            <span className="customer-eyebrow">YOUR FAVOURITES</span>
            <h2>My Wishlist</h2>
            <p className="customer-orders-subtitle">
              Your favourite plants and gardening products.
            </p>
          </div>

          <span className="customer-orders-count">
            {wishlist.length} Items
          </span>
        </div>

        {wishlist.length === 0 ? (
          <div className="customer-placeholder">
            <div className="customer-placeholder-icon">
              <FiHeart />
            </div>
            <h2>Your Wishlist is Empty</h2>
            <p>Add your favourite plants to see them here.</p>
          </div>
        ) : (
          <div className="customer-wishlist-grid">
            {wishlist.map((item) => (
              <div className="customer-wishlist-card" key={item.id}>
                <img src={item.image} alt={item.name} />

                <div className="customer-wishlist-info">
                  <span>{item.category}</span>
                  <h3>{item.name}</h3>
                  <strong>{item.price}</strong>

                  <div className="customer-wishlist-actions">
                    <button
                      onClick={() =>
                        setWishlist((prev) =>
                          prev.filter((product) => product.id !== item.id)
                        )
                      }
                    >
                      <FiHeart /> Remove
                    </button>

                    <button
                      onClick={() =>
                        alert(`${item.name} added to cart (Demo)`)
                      }
                    >
                      <FiShoppingBag /> Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

if (activeMenu === 'My Orders') {
  return (
    <section className="customer-orders-section">
      <div className="customer-panel customer-orders-panel">
        <div className="customer-panel-heading">
          <div>
            <span className="customer-eyebrow">PURCHASE HISTORY</span>
            <h2>My Orders</h2>
            <p className="customer-orders-subtitle">
              Track and manage your recent purchases.
            </p>
          </div>
          <span className="customer-orders-count">
            {orders.length} Orders
          </span>
        </div>

        {selectedOrder ? (
          <div className="customer-order-details">
            <button
              className="customer-order-back"
              onClick={() => setSelectedOrder(null)}
            >
              ← Back to Orders
            </button>

            <h3>Order Details</h3>
            <p><strong>Order ID:</strong> {selectedOrder.id}</p>
            <p><strong>Product:</strong> {selectedOrder.product}</p>
            <p><strong>Category:</strong> {selectedOrder.category}</p>
            <p><strong>Order Date:</strong> {selectedOrder.date}</p>
            <p><strong>Quantity:</strong> {selectedOrder.quantity}</p>
            <p><strong>Total:</strong> {selectedOrder.amount}</p>
            <p><strong>Payment:</strong> {selectedOrder.payment}</p>
            <p><strong>Status:</strong> {selectedOrder.status}</p>
          </div>
        ) : (
          <div className="customer-orders-list">
            {orders.map((order) => (
              <div className="customer-order-card" key={order.id}>
                <div className="customer-order-product-icon">
                  <FiFeather />
                </div>

                <div className="customer-order-info">
                  <span className="customer-order-id">{order.id}</span>
                  <h3>{order.product}</h3>
                  <p>{order.category}</p>
                  <small>{order.date} · Qty: {order.quantity}</small>
                </div>

                <div className="customer-order-payment">
                  <strong>{order.amount}</strong>
                  <small>{order.payment}</small>
                </div>

                <span className={`customer-order-status ${order.status.toLowerCase()}`}>
                  {order.status}
                </span>

                <button
                  className="customer-order-view"
                  onClick={() => setSelectedOrder(order)}
                >
                  View Details
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

    if (activeMenu === 'My Profile') {
  return (
    <section className="customer-panel customer-profile-section">
      <div className="customer-panel-heading">
        <div>
          <span className="customer-eyebrow">ACCOUNT SETTINGS</span>
          <h2>My Profile</h2>
        </div>

        <button onClick={() => setEditProfile(!editProfile)}>
          {editProfile ? 'Cancel' : 'Edit Profile'}
        </button>
      </div>

      <div className="customer-profile-header">
        <div className="customer-profile-avatar">G</div>
        <div>
          <h3>{profile.fullName}</h3>
          <p>Customer Account</p>
        </div>
      </div>

      <div className="customer-profile-form">
        <div>
          <label>Full Name</label>
          <input
            name="fullName"
            value={profile.fullName}
            onChange={handleProfileChange}
            disabled={!editProfile}
          />
        </div>

        <div>
          <label>Email Address</label>
          <input
            name="email"
            type="email"
            value={profile.email}
            onChange={handleProfileChange}
            disabled={!editProfile}
          />
        </div>

        <div>
          <label>Phone Number</label>
          <input
            name="phone"
            value={profile.phone}
            onChange={handleProfileChange}
            placeholder="Enter phone number"
            disabled={!editProfile}
          />
        </div>

        <div>
          <label>City</label>
          <input
            name="city"
            value={profile.city}
            onChange={handleProfileChange}
            placeholder="Enter your city"
            disabled={!editProfile}
          />
        </div>

        <div className="customer-profile-full">
          <label>Address</label>
          <textarea
            name="address"
            value={profile.address}
            onChange={handleProfileChange}
            placeholder="Enter your complete address"
            disabled={!editProfile}
          />
        </div>
      </div>

      {editProfile && (
        <button
          className="customer-profile-save"
          onClick={() => setEditProfile(false)}
        >
          Save Changes
        </button>
      )}
    </section>
  );
}
    if (activeMenu !== 'Overview' && activeMenu !== 'Plant Consultations') {
      return (
        <div className="customer-placeholder">
          <div className="customer-placeholder-icon"><FiFeather /></div>
          <h2>{activeMenu}</h2>
          <p>This section will be developed in the next steps.</p>
          <button onClick={() => setActiveMenu('Overview')}>Back to Overview</button>
        </div>
      );
    }

    return (
      <>
        <div className="customer-welcome">
          <div>
            <span className="customer-eyebrow">CUSTOMER PORTAL</span>
            <h1>Welcome back, Green Lover! <span>🌿</span></h1>
            <p>Here's what's happening with your garden and orders.</p>
          </div>
          <div className="customer-welcome-icon"><FiFeather /></div>
        </div>

        <div className="customer-stats-grid">
          {stats.map((item) => (
            <div className="customer-stat-card" key={item.title}>
              <div className="customer-stat-top">
                <span className="customer-stat-icon">{item.icon}</span>
                <FiArrowUpRight className="customer-stat-arrow" />
              </div>
              <h2>{item.value}</h2>
              <h3>{item.title}</h3>
              <p>{item.note}</p>
            </div>
          ))}
        </div>

        <div className="customer-content-grid">
          <section className="customer-panel customer-activity-panel">
            <div className="customer-panel-heading">
              <div>
                <span className="customer-eyebrow">RECENT UPDATES</span>
                <h2>Recent Activity</h2>
              </div>
              <button onClick={() => setActiveMenu('My Orders')}>View All</button>
            </div>

            <div className="customer-activity-list">
              {activities.map((item) => (
                <div className="customer-activity-item" key={item.title}>
                  <span className="customer-activity-icon"><FiFeather /></span>
                  <div className="customer-activity-info">
                    <h3>{item.title}</h3>
                    <p>{item.detail}</p>
                    <span>{item.date}</span>
                  </div>
                  <span className={`customer-status ${item.status === 'Confirmed' ? 'confirmed' : item.status === 'Completed' ? 'completed' : ''}`}>
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="customer-panel customer-quick-panel">
            <span className="customer-eyebrow">QUICK ACCESS</span>
            <h2>What would you like to do?</h2>
            <button onClick={() => setActiveMenu('Plant Consultations')}>
              <span><FiMessageCircle /></span>
              <div><strong>Consult a Plant Doctor</strong><small>Get help with plant problems</small></div>
              <FiArrowUpRight />
            </button>
            <button onClick={() => setActiveMenu('My Bookings')}>
              <span><FiCalendar /></span>
              <div><strong>Book a Gardener</strong><small>Find professional garden care</small></div>
              <FiArrowUpRight />
            </button>
            <button onClick={() => setActiveMenu('Wishlist')}>
              <span><FiHeart /></span>
              <div><strong>View Wishlist</strong><small>See your saved items</small></div>
              <FiArrowUpRight />
            </button>
          </section>
        </div>

        <section className="customer-tip">
          <div className="customer-tip-icon"><FiFeather /></div>
          <div>
            <span>GARDENING TIP OF THE DAY</span>
            <h3>Healthy plants start with healthy soil.</h3>
            <p>Check soil moisture before watering to help keep your plants thriving.</p>
          </div>
        </section>
      </>
    );
  };

  return (
    <div className="customer-dashboard">
      <aside className={`customer-sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="customer-brand">
          <span className="customer-brand-icon"><FiFeather /></span>
          <span>Mali<span>.pk</span><small>GROW WITH NATURE</small></span>
          <button className="customer-mobile-close" onClick={() => setSidebarOpen(false)}><FiX /></button>
        </div>

        <div className="customer-user-card">
          <div className="customer-avatar">G</div>
          <div><strong>Green Lover</strong><small>Customer Account</small></div>
        </div>

        <span className="customer-menu-label">MAIN MENU</span>
        <nav className="customer-nav">
          {menuItems.map((item) => (
            <button
              key={item.label}
              className={activeMenu === item.label ? 'active' : ''}
              onClick={() => {
                setActiveMenu(item.label);
                setSidebarOpen(false);
              }}
            >
              {item.icon}<span>{item.label}</span>
              {item.label === 'Notifications' && <i>3</i>}
            </button>
          ))}
        </nav>

        <div className="customer-sidebar-bottom">
          <div className="customer-help-card">
            <FiHelpCircle />
            <strong>Need Help?</strong>
            <p>We're here to support your gardening journey.</p>
            <button onClick={() => setActiveMenu('Complaints & Support')}>Get Support <FiArrowUpRight /></button>
          </div>
          <Link to="/"><FiLogOut /> Back to Website</Link>
        </div>
      </aside>

      {sidebarOpen && <div className="customer-sidebar-overlay" onClick={() => setSidebarOpen(false)} />}

      <main className="customer-main">
        <header className="customer-topbar">
          <button className="customer-mobile-menu" onClick={() => setSidebarOpen(true)}><FiMenu /></button>
          <div className="customer-search">
            <FiSearch />
            <input type="text" placeholder="Search dashboard..." />
          </div>
          <div className="customer-topbar-right">
            <button className="customer-notification-button" onClick={() => setActiveMenu('Notifications')}>
              <FiBell /><i>3</i>
            </button>
            <div className="customer-topbar-user">
              <div className="customer-avatar small">G</div>
              <div><strong>Green Lover</strong><small>Customer</small></div>
            </div>
          </div>
        </header>

        <div className="customer-dashboard-content">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}

export default CustomerDashboard;
