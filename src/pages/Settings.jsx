
import { useState } from 'react';
import {
  FiUser,
  FiGlobe,
  FiShield,
  FiSettings
} from 'react-icons/fi';

import './Settings.css';

function Settings() {
  const [platform, setPlatform] = useState({
    name: 'Mali.pk',
    email: 'support@mali.pk'
  });

  const [permissions, setPermissions] = useState({
    customer: true,
    gardener: true,
    vendor: true,
    doctor: true,
    maintenance: false
  });

  const toggleSetting = (name) => {
    setPermissions((previous) => ({
      ...previous,
      [name]: !previous[name]
    }));
  };

  const handleChange = (e) => {
    setPlatform({
      ...platform,
      [e.target.name]: e.target.value
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    alert('Demo settings saved successfully!');
  };

  return (
    <div className="settings-page">

      <div className="settings-heading">
        <h1>Platform Settings</h1>
        <p>Manage your Mali.pk platform configuration.</p>
      </div>

      <form onSubmit={handleSave}>

        <section className="settings-card">

          <div className="settings-card-heading">
            <FiGlobe />
            <div>
              <h3>General Settings</h3>
              <p>Basic platform information.</p>
            </div>
          </div>

          <div className="settings-form-group">
            <label>Platform Name</label>
            <input
              type="text"
              name="name"
              value={platform.name}
              onChange={handleChange}
            />
          </div>

          <div className="settings-form-group">
            <label>Support Email</label>
            <input
              type="email"
              name="email"
              value={platform.email}
              onChange={handleChange}
            />
          </div>

        </section>

        <section className="settings-card">

          <div className="settings-card-heading">
            <FiShield />
            <div>
              <h3>Registration Permissions</h3>
              <p>Control which users can register on the platform.</p>
            </div>
          </div>

          <div className="setting-row">
            <div>
              <strong>Customer Registration</strong>
              <p>Allow new customers to create accounts.</p>
            </div>

            <button
              type="button"
              className={`setting-toggle ${permissions.customer ? 'enabled' : ''}`}
              onClick={() => toggleSetting('customer')}
              aria-label="Toggle customer registration"
              aria-pressed={permissions.customer}
            />
          </div>

          <div className="setting-row">
            <div>
              <strong>Gardener Registration</strong>
              <p>Allow gardeners to submit applications.</p>
            </div>

            <button
              type="button"
              className={`setting-toggle ${permissions.gardener ? 'enabled' : ''}`}
              onClick={() => toggleSetting('gardener')}
              aria-label="Toggle gardener registration"
              aria-pressed={permissions.gardener}
            />
          </div>

          <div className="setting-row">
            <div>
              <strong>Nursery Vendor Registration</strong>
              <p>Allow nursery vendors to apply.</p>
            </div>

            <button
              type="button"
              className={`setting-toggle ${permissions.vendor ? 'enabled' : ''}`}
              onClick={() => toggleSetting('vendor')}
              aria-label="Toggle vendor registration"
              aria-pressed={permissions.vendor}
            />
          </div>

          <div className="setting-row">
            <div>
              <strong>Plant Doctor Registration</strong>
              <p>Allow plant doctors to submit applications.</p>
            </div>

            <button
              type="button"
              className={`setting-toggle ${permissions.doctor ? 'enabled' : ''}`}
              onClick={() => toggleSetting('doctor')}
              aria-label="Toggle doctor registration"
              aria-pressed={permissions.doctor}
            />
          </div>

        </section>

        <section className="settings-card">

          <div className="settings-card-heading">
            <FiSettings />
            <div>
              <h3>Maintenance Mode</h3>
              <p>Temporarily restrict public platform access.</p>
            </div>
          </div>

          <div className="setting-row">
            <div>
              <strong>Enable Maintenance Mode</strong>
              <p>Display a maintenance notice to visitors.</p>
            </div>

            <button
              type="button"
              className={`setting-toggle ${permissions.maintenance ? 'enabled' : ''}`}
              onClick={() => toggleSetting('maintenance')}
              aria-label="Toggle maintenance mode"
              aria-pressed={permissions.maintenance}
            />
          </div>

        </section>

        <button type="submit" className="settings-save-btn">
          Save Settings
        </button>

      </form>

      <div className="settings-admin-info">
        <FiUser />
        <div>
          <strong>Super Admin Access</strong>
          <p>These settings are available to platform administrators.</p>
        </div>
      </div>

    </div>
  );
}

export default Settings;
