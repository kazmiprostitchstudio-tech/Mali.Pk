
import { useEffect, useState } from 'react';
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
  FiSearch
} from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { api, jsonBody } from '../lib/api';
import { useAuth } from '../context/authContext';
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
  const navigate = useNavigate();
  const { user: account, setUser, signOut } = useAuth();
  const [activeMenu, setActiveMenu] = useState('Overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profile, setProfile] = useState({ fullName: '', email: '', phone: '', whatsappNumber: '', city: '', address: '' });
  const [saveNotice, setSaveNotice] = useState('');
  const [submittingComplaint, setSubmittingComplaint] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleOrders = orders.filter(
    (order) =>
      (order.id && order.id.toLowerCase().includes(normalizedQuery)) ||
      (order.product && order.product.toLowerCase().includes(normalizedQuery)) ||
      (order.category && order.category.toLowerCase().includes(normalizedQuery)) ||
      (order.status && order.status.toLowerCase().includes(normalizedQuery)) ||
      (order.payment && order.payment.toLowerCase().includes(normalizedQuery))
  );

  const visibleBookings = bookings.filter(
    (booking) =>
      (booking.id && booking.id.toLowerCase().includes(normalizedQuery)) ||
      (booking.gardener && booking.gardener.toLowerCase().includes(normalizedQuery)) ||
      (booking.service && booking.service.toLowerCase().includes(normalizedQuery)) ||
      (booking.status && booking.status.toLowerCase().includes(normalizedQuery))
  );

  const visibleConsultations = consultations.filter(
    (consultation) =>
      (consultation.id && consultation.id.toLowerCase().includes(normalizedQuery)) ||
      (consultation.doctor && consultation.doctor.toLowerCase().includes(normalizedQuery)) ||
      (consultation.problem && consultation.problem.toLowerCase().includes(normalizedQuery)) ||
      (consultation.status && consultation.status.toLowerCase().includes(normalizedQuery))
  );

  const visibleWishlist = wishlist.filter(
    (item) =>
      (item.name && item.name.toLowerCase().includes(normalizedQuery)) ||
      (item.category && item.category.toLowerCase().includes(normalizedQuery)) ||
      (item.price && item.price.toLowerCase().includes(normalizedQuery))
  );

  const [editProfile, setEditProfile] = useState(false);
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [consultations, setConsultations] = useState([]);
  const [selectedConsultation, setSelectedConsultation] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [settings, setSettings] = useState({});
  const [wishlist, setWishlist] = useState([]);
  const [requestError, setRequestError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      try {
        const [accountResult, orderResult, bookingResult, notificationResult, complaintResult, wishlistResult] = await Promise.all([
          api('/auth/me'),
          api('/orders'),
          api('/bookings'),
          api('/notifications'),
          api('/notifications/complaints'),
          api('/products/wishlist')
        ]);
        if (!active) return;
        const currentUser = accountResult.user;
        setUser(currentUser);
        setProfile({
          fullName: currentUser.fullName || '',
          email: currentUser.email || '',
          phone: currentUser.phone || '',
          whatsappNumber: currentUser.whatsappNumber || '',
          city: currentUser.city || currentUser.provider?.city || '',
          address: currentUser.address || ''
        });
        setSettings(currentUser.settings || {});
        const paymentLabels = { 'cash-on-delivery': 'Cash on Delivery', jazzcash: 'JazzCash', easypaisa: 'Easypaisa', 'bank-transfer': 'Bank Transfer', safepay: 'Safepay' };
        setOrders(orderResult.items.map((order) => ({
          id: order._id,
          product: order.items.map((item) => item.name).join(', '),
          category: order.items.map((item) => item.product?.category).filter(Boolean).join(', '),
          date: new Date(order.createdAt).toLocaleDateString('en-PK'),
          quantity: order.items.reduce((sum, item) => sum + item.quantity, 0),
          amount: `Rs. ${Number(order.total).toLocaleString('en-PK')}`,
          payment: paymentLabels[order.paymentMethod] || order.paymentMethod || 'Cash on Delivery',
          status: order.status
        })));
        const bookingItems = bookingResult.items;
        setBookings(bookingItems.filter((item) => item.serviceType === 'gardener').map((item) => ({
          id: item._id,
          gardener: item.provider?.fullName || 'Awaiting provider assignment',
          service: item.service,
          date: new Date(item.scheduledAt).toLocaleDateString('en-PK'),
          time: new Date(item.scheduledAt).toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' }),
          charges: item.price ? `Rs. ${Number(item.price).toLocaleString('en-PK')}` : 'Pending quote',
          status: item.status,
          raw: item
        })));
        setConsultations(bookingItems.filter((item) => item.serviceType === 'consultation').map((item) => ({
          id: item._id,
          doctor: item.provider?.fullName || 'Not assigned',
          problem: item.issue || item.service,
          date: new Date(item.scheduledAt).toLocaleDateString('en-PK'),
          status: item.status,
          diagnosis: item.diagnosis || 'No diagnosis has been added yet.',
          treatment: item.treatment || 'Treatment instructions will appear here after the doctor responds.',
          image: item.images?.[0] || '/favicon.svg'
        })));
        setNotifications(notificationResult.items.map((item) => ({
          ...item,
          id: item._id,
          date: new Date(item.createdAt).toLocaleDateString('en-PK'),
          unread: !item.readAt
        })));
        setComplaints(complaintResult.items.map((item) => ({
          ...item,
          id: item._id,
          date: new Date(item.createdAt).toLocaleDateString('en-PK')
        })));
        setWishlist(wishlistResult.items.map((item) => ({
          ...item,
          id: item._id,
          name: item.name,
          price: `Rs. ${Number(item.price).toLocaleString('en-PK')}`,
          image: item.images?.[0] || '/favicon.svg'
        })));
      } catch (error) {
        if (active) setRequestError(error.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDashboard();
    return () => { active = false; };
  }, [setUser]);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const saveProfile = async () => {
    setRequestError('');
    setSaveNotice('');
    try {
      const result = await api('/auth/me', {
        method: 'PATCH',
        body: jsonBody({ fullName: profile.fullName, phone: profile.phone, whatsappNumber: profile.whatsappNumber, city: profile.city, address: profile.address })
      });
      setProfile((prev) => ({
        ...prev,
        fullName: result.user.fullName ?? prev.fullName,
        phone: result.user.phone ?? prev.phone,
        whatsappNumber: result.user.whatsappNumber ?? prev.whatsappNumber,
        city: result.user.city ?? prev.city,
        address: result.user.address ?? prev.address
      }));
      setUser(result.user);
      setSaveNotice('Profile updated.');
      setEditProfile(false);
    } catch (error) {
      setRequestError(error.message);
    }
  };

  const stats = [
    { title: 'Total Orders', value: orders.length, icon: <FiShoppingBag />, note: 'All your purchases' },
    { title: 'My Bookings', value: bookings.length, icon: <FiCalendar />, note: 'Gardening services' },
    { title: 'Consultations', value: consultations.length, icon: <FiMessageCircle />, note: 'Plant doctor sessions' },
    { title: 'Wishlist Items', value: wishlist.length, icon: <FiHeart />, note: 'Saved favourites' }
  ];

  const activities = [
    ...orders.slice(0, 3).map((order) => ({
      key: `order-${order.id}`,
      title: `Order ${order.id.slice(-8)}`,
      detail: order.product,
      status: order.status,
      date: order.date
    })),
    ...bookings.slice(0, 3).map((booking) => ({
      key: `booking-${booking.id}`,
      title: booking.service,
      detail: booking.gardener,
      status: booking.status,
      date: booking.date
    })),
    ...consultations.slice(0, 3).map((consultation) => ({
      key: `consultation-${consultation.id}`,
      title: consultation.problem,
      detail: consultation.doctor,
      status: consultation.status,
      date: consultation.date
    }))
  ].slice(0, 5);

  const cancelBooking = async (booking) => {
    setRequestError('');
    try {
      await api(`/bookings/${booking.id}`, { method: 'PATCH', body: jsonBody({ status: 'cancelled' }) });
      setBookings((items) => items.map((item) => item.id === booking.id ? { ...item, status: 'cancelled' } : item));
      setSelectedBooking((item) => item ? { ...item, status: 'cancelled' } : item);
    } catch (error) {
      setRequestError(error.message);
    }
  };

  const updateSettings = async (key, value) => {
    const updatedSettings = { ...settings, [key]: value };
    setRequestError('');
    try {
      const result = await api('/auth/me', { method: 'PATCH', body: jsonBody({ settings: updatedSettings }) });
      setSettings(result.user.settings);
      setUser(result.user);
    } catch (error) {
      setRequestError(error.message);
    }
  };

  const submitComplaint = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setRequestError('');
    try {
      const result = await api('/notifications/complaints', {
        method: 'POST',
        body: jsonBody({
          subject: values.get('subject'),
          category: values.get('category'),
          message: values.get('message')
        })
      });
      setComplaints((items) => [{ ...result.complaint, id: result.complaint._id, date: new Date(result.complaint.createdAt).toLocaleDateString('en-PK') }, ...items]);
      form.reset();
    } catch (error) {
      setRequestError(error.message);
    }
  };

  const markNotificationRead = async (item) => {
    setRequestError('');
    try {
      await api(`/notifications/${item.id}/read`, { method: 'PATCH' });
      setNotifications((items) => items.map((notification) => notification.id === item.id ? { ...notification, unread: false } : notification));
    } catch (error) {
      setRequestError(error.message);
    }
  };

  const removeFromWishlist = async (item) => {
    setRequestError('');
    try {
      await api(`/products/${item.id}/wishlist`, { method: 'PUT' });
      setWishlist((items) => items.filter((product) => product.id !== item.id));
    } catch (error) {
      setRequestError(error.message);
    }
  };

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
        {visibleConsultations.length === 0 && <p>No matching items found.</p>}
        {visibleConsultations.map((consultation) => (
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
              <span className={`customer-order-status ${(consultation.status || 'unknown').toLowerCase().replace(/\s+/g, '-')}`}>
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

            {['pending', 'confirmed'].includes(selectedBooking.status) && (
                <button
                  className="customer-profile-save"
                  onClick={() => cancelBooking(selectedBooking)}
                >
                  Cancel Booking
                </button>
              )}
          </div>
        ) : (
          <div className="customer-orders-list">
            {bookings.length === 0 && <p>No gardener bookings yet. Find a professional and request a service.</p>}
            {visibleBookings.length === 0 && <p>No matching items found.</p>}
            {visibleBookings.map((booking) => (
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

                <span className={`customer-order-status ${(booking.status || 'unknown').toLowerCase().replace(/\s+/g, '-')}`}>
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
            <p className="customer-orders-subtitle">Manage your notification preferences.</p>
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
                  checked={settings[item.key] ?? true}
                  onChange={(e) => updateSettings(item.key, e.target.checked)}
                />
                <span className="customer-setting-slider"></span>
              </label>
            </div>
          ))}

          <div className="customer-settings-note">
            Your preferences are saved to your account.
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
          onSubmit={submitComplaint}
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
                <span className={`customer-complaint-status ${(item.status || 'unknown').toLowerCase().replace(/\s+/g, '-')}`}>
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
                {item.type === 'system' && <FiBell />}
              </div>

              <div className="customer-notification-content">
                <div className="customer-notification-heading">
                  <h3>{item.title}</h3>
                  <span>{item.date}</span>
                </div>

                <p>{item.message}</p>

                {item.unread && (
                  <button onClick={() => markNotificationRead(item)}>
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
            {visibleWishlist.length === 0 && <p>No matching items found.</p>}
            {visibleWishlist.map((item) => (
              <div className="customer-wishlist-card" key={item.id}>
                <img src={item.image} alt={item.name} />

                <div className="customer-wishlist-info">
                  <span>{item.category}</span>
                  <h3>{item.name}</h3>
                  <strong>{item.price}</strong>

                  <div className="customer-wishlist-actions">
                    <button
                      onClick={() => removeFromWishlist(item)}
                    >
                      <FiHeart /> Remove
                    </button>

                    <button onClick={() => navigate(`/marketplace?product=${item.id}`)}>
                      <FiShoppingBag /> Shop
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
            {orders.length === 0 && <p>You have not placed any orders yet. Visit the marketplace to explore products.</p>}
            {visibleOrders.length === 0 && <p>No matching items found.</p>}
            {visibleOrders.map((order) => (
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

                <span className={`customer-order-status ${(order.status || 'unknown').toLowerCase().replace(/\s+/g, '-')}`}>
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

        <button onClick={() => setEditProfile((editing) => !editing)}>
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
            disabled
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

        <div>
          <label>WhatsApp Number</label>
          <input
            name="whatsappNumber"
            value={profile.whatsappNumber}
            onChange={handleProfileChange}
            placeholder="03XX-XXXXXXX"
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
          onClick={saveProfile}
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
            <h1>Welcome back, {account?.fullName || 'Customer'}! <span>🌿</span></h1>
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
                <div className="customer-activity-item" key={item.key}>
                  <span className="customer-activity-icon"><FiFeather /></span>
                  <div className="customer-activity-info">
                    <h3>{item.title}</h3>
                    <p>{item.detail}</p>
                    <span>{item.date}</span>
                  </div>
                  <span className={`customer-status ${(item.status || 'unknown').toLowerCase().replace(/\s+/g, '-')}`}>
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="customer-panel customer-quick-panel">
            <span className="customer-eyebrow">QUICK ACCESS</span>
            <h2>What would you like to do?</h2>
            <button onClick={() => navigate('/request-service?type=consultation')}>
              <span><FiMessageCircle /></span>
              <div><strong>Consult a Plant Doctor</strong><small>Get help with plant problems</small></div>
              <FiArrowUpRight />
            </button>
            <button onClick={() => navigate('/request-service?type=gardener')}>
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
          <div className="customer-tip-icon"><FiMessageCircle /></div>
          <div>
            <span>GARDENING COMMUNITY</span>
            <h3>Learn and share with plant lovers.</h3>
            <button type="button" onClick={() => navigate('/community')}>Visit community</button>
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
          <div className="customer-avatar">{(account?.fullName || 'U').charAt(0).toUpperCase()}</div>
          <div><strong>{account?.fullName || 'Customer'}</strong><small>Customer Account</small></div>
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
              {item.label === 'Notifications' && notifications.some((notification) => notification.unread) && <i>{notifications.filter((notification) => notification.unread).length}</i>}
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
          <button type="button" onClick={async () => { await signOut(); navigate('/login', { replace: true }); }}>
            <FiLogOut /> Sign Out
          </button>
        </div>
      </aside>

      {sidebarOpen && <div className="customer-sidebar-overlay" onClick={() => setSidebarOpen(false)} />}

      <main className="customer-main">
        <header className="customer-topbar">
          <button className="customer-mobile-menu" onClick={() => setSidebarOpen(true)}><FiMenu /></button>
          <div className="customer-search">
            <FiSearch />
            <input type="text" placeholder="Search dashboard..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)} />
          </div>
          <div className="customer-topbar-right">
            <button className="customer-notification-button" onClick={() => setActiveMenu('Notifications')}>
              <FiBell />{notifications.some((notification) => notification.unread) && <i>{notifications.filter((notification) => notification.unread).length}</i>}
            </button>
            <div className="customer-topbar-user">
              <div className="customer-avatar small">{(account?.fullName || 'U').charAt(0).toUpperCase()}</div>
              <div><strong>{account?.fullName || 'Customer'}</strong><small>Customer</small></div>
            </div>
          </div>
        </header>

        <div className="customer-dashboard-content">
          {loading && <p role="status">Loading your account data…</p>}
          {requestError && <p role="alert" className="dashboard-error">{requestError}</p>}
          {saveNotice && <p role="status" style={{ color: '#166534', background: '#dcfce7', padding: '10px 14px', borderRadius: '8px', marginBottom: '12px' }}>{saveNotice}</p>}
          {renderContent()}
        </div>
      </main>
    </div>
  );
}

export default CustomerDashboard;
