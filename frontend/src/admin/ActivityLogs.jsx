import { FiActivity } from 'react-icons/fi';

export default function ActivityLogs() {
  return (
    <section className="management-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">MALI.PK / CONTROL CENTER</p>
          <h1>Activity logs</h1>
          <p>Track recent activities across the platform.</p>
        </div>
      </div>
      <div className="dashboard-panel">
        <FiActivity size={26} />
        <h2>Activity records are unavailable</h2>
        <p>The backend does not currently expose an activity-log endpoint.</p>
      </div>
    </section>
  );
}
