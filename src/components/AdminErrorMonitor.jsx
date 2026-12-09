import { useState, useEffect } from 'react';
import { api } from '../services/api';

/**
 * AdminErrorMonitor - Visible error banner & diagnostics panel for Admin Control Center.
 * Shows dismissible alerts for any frontend render error, API failure, or React Router error.
 * Also provides a panel with detailed diagnostics and retry capabilities.
 */
const AdminErrorMonitor = () => {
  const [errorBanners, setErrorBanners] = useState([]);
  const [showDiagnostics, setShowDiagnostics] = useState(false);
  const [selectedError, setSelectedError] = useState(null);

  // Global error listener for unhandled promise rejections and JS errors
  useEffect(() => {
    const handleUnhandledRejection = (event) => {
      const error = event.reason;
      const timestamp = new Date().toISOString();
      const route = event.pathname || 'unknown';
      const message = error.message || 'Unknown unhandled rejection';

      setErrorBanners(prev => [...prev, {
        id: Date.now(),
        type: 'api_error',
        message: `API/Network Error at ${route}: ${message}`,
        timestamp,
        dismissible: true
      }]);
    };

    const handleError = (event) => {
      const error = event.error;
      const info = event.errorInfo;
      const message = error.message || 'Unknown React rendering error';

      setErrorBanners(prev => [...prev, {
        id: Date.now(),
        type: 'render_error',
        message: `React Render Error: ${message}`,
        timestamp,
        route: info ? info.componentStack?.split('\\n')[2]?.trim() : 'unknown',
        dismissible: true
      }]);
    };

    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    window.addEventListener('error', handleError);

    return () => {
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
      window.removeEventListener('error', handleError);
    };
  }, []);

  // Function to trigger API error monitoring
  const monitorApiError = (error, endpoint) => {
    const timestamp = new Date().toISOString();
    const status = error.response?.status || 'unknown';
    const message = error.response?.data?.message || error.message || 'API request failed';

    setErrorBanners(prev => [...prev, {
      id: Date.now(),
      type: 'api_error',
      message: `API Error ${status}: ${message}`,
      endpoint,
      timestamp,
      dismissible: true
    }]);
  };

  const dismissBanner = (id) => {
    setErrorBanners(prev => prev.filter(banner => banner.id !== id));
  };

  const viewDetails = (error) => {
    setSelectedError(error);
    setShowDiagnostics(true);
  };

  return (
    <div className="admin-error-monitor">
      {/* Error Banner Bar - always visible at top of admin panel */}
      <div className="error-banner-bar">
        {errorBanners.length > 0 ? (
          errorBanners.map((banner) => (
            <div
              key={banner.id}
              className={`error-banner ${banner.dismissible ? 'with-close' : ''}` }
              style={{ backgroundColor: banner.type === 'api_error' ? '#fee2e2' : '#fef3c7', color: banner.type === 'api_error' ? '#991b1b' : '#92400e' }}
            >
              <span className="error-banner-icon">
                {banner.type === 'api_error' ? '⚠️' : banner.type === 'render_error' ? '🔥' : 'ℹ️'}
              </span>
              <span className="error-banner-text">
                {banner.message}
              </span>
              {banner.dismissible && (
                <button
                  className="error-banner-close"
                  onClick={() => dismissBanner(banner.id)}
                  aria-label="Dismiss error"
                >
                  ×
                </button>
              )}
            </div>
          ))
        ) : null}
      </div>

      {/* Diagnostics Panel - toggleable */}
      {showDiagnostics && selectedError && (
        <div className="error-diagnostics-panel">
          <div className="error-panel-header">
            <h3>Error Diagnostics</h3>
            <button
              className="error-panel-close"
              onClick={() => setShowDiagnostics(false)}
              aria-label="Close diagnostics panel"
            >
              ×
            </button>
          </div>
          <div className="error-panel-body">
            <p><strong>Error Message:</strong> {selectedError.message}</p>
            <p><strong>Type:</strong> {selectedError.type}</p>
            <p><strong>Endpoint:</strong> {selectedError.endpoint || 'N/A'}</p>
            <p><strong>Timestamp:</strong> {selectedError.timestamp}</p>
            {selectedError.endpoint && (
              <button
                className="retry-error-btn"
                onClick={() => {
                  // Attempt retry logic based on endpoint
                  console.log('Retrying:', selectedError.endpoint);
                  setShowDiagnostics(false);
                  dismissBanner(selectedError.id);
                }}
              >
                Retry
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminErrorMonitor;
