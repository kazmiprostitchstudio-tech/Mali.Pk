
import { FiActivity } from 'react-icons/fi';

function ActivityLogs() {
  return (
    <div style={{ padding: '30px', color: 'white' }}>
      <h1>Activity Logs</h1>
      <p style={{ color: '#8b9bad', marginTop: '10px' }}>
        Track recent activities across your Mali.pk platform.
      </p>

      <div style={{
        background: '#111c2c',
        border: '1px solid #263344',
        borderRadius: '12px',
        padding: '25px',
        marginTop: '25px'
      }}>
        <FiActivity size={30} color="#0ef" />
        <h3 style={{ marginTop: '15px' }}>
          Activity Tracking
        </h3>
        <p style={{ color: '#8b9bad', marginTop: '8px' }}>
          Live activity records will appear after backend integration.
        </p>
      </div>
    </div>
  );
}

export default ActivityLogs;
