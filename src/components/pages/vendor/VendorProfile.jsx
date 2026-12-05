
import { useState } from 'react';
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  Store,
  Save,
  Leaf
} from 'lucide-react';

import VendorLayout from '../../vendor/VendorLayout';
import './VendorProfile.css';

function VendorProfile() {
  const [profile, setProfile] = useState({
    name: 'Mali Nursery Vendor',
    email: 'vendor@mali.pk',
    phone: '0300-1234567',
    nursery: 'Green Paradise Nursery',
    address: 'Karachi, Pakistan',
    description: 'Providing quality indoor and outdoor plants for your home and garden.'
  });

  const [saved, setSaved] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value
    }));

    setSaved(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    localStorage.setItem('vendorProfile', JSON.stringify(profile));
    setSaved(true);
  };

  return (
    <VendorLayout>
      <div className="vendor-profile-page">

        <div className="vendor-profile-heading">
          <span>ACCOUNT SETTINGS</span>
          <h1>Vendor Profile</h1>
          <p>Manage your personal and nursery information.</p>
        </div>

        <div className="vendor-profile-card">

          <div className="vendor-profile-banner">
            <div className="vendor-profile-avatar">
              <Leaf size={34} />
            </div>

            <div>
              <h2>{profile.nursery}</h2>
              <p>Nursery Vendor Account</p>
            </div>
          </div>

          <form
            className="vendor-profile-form"
            onSubmit={handleSubmit}
          >

            <div className="vendor-profile-section-title">
              <UserRound size={19} />
              <h3>Personal Information</h3>
            </div>

            <div className="vendor-profile-fields">

              <div className="vendor-profile-field">
                <label>Vendor Name</label>
                <div className="vendor-profile-input">
                  <UserRound size={17} />
                  <input
                    type="text"
                    name="name"
                    value={profile.name}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="vendor-profile-field">
                <label>Email Address</label>
                <div className="vendor-profile-input">
                  <Mail size={17} />
                  <input
                    type="email"
                    name="email"
                    value={profile.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="vendor-profile-field">
                <label>Phone Number</label>
                <div className="vendor-profile-input">
                  <Phone size={17} />
                  <input
                    type="tel"
                    name="phone"
                    value={profile.phone}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

            </div>

            <div className="vendor-profile-section-title">
              <Store size={19} />
              <h3>Nursery Information</h3>
            </div>

            <div className="vendor-profile-fields">

              <div className="vendor-profile-field">
                <label>Nursery Name</label>
                <div className="vendor-profile-input">
                  <Store size={17} />
                  <input
                    type="text"
                    name="nursery"
                    value={profile.nursery}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="vendor-profile-field">
                <label>Location</label>
                <div className="vendor-profile-input">
                  <MapPin size={17} />
                  <input
                    type="text"
                    name="address"
                    value={profile.address}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="vendor-profile-field full-width">
                <label>About Your Nursery</label>
                <textarea
                  name="description"
                  value={profile.description}
                  onChange={handleChange}
                  rows="4"
                  placeholder="Write something about your nursery..."
                />
              </div>

            </div>

            <div className="vendor-profile-footer">
              {saved && (
                <span className="vendor-profile-success">
                  Profile saved successfully!
                </span>
              )}

              <button type="submit">
                <Save size={17} />
                Save Changes
              </button>
            </div>

          </form>
        </div>
      </div>
    </VendorLayout>
  );
}

export default VendorProfile;
