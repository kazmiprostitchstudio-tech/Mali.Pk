import { useEffect, useState } from 'react';
import { api, jsonBody } from '../services/api';
import './VerificationCenter.css';

const MANUAL_PAYMENT_METHODS = ['bank-transfer', 'jazzcash', 'easypaisa'];

function getItems(result, label, errors) {
  if (result.status === 'rejected') {
    errors[label] = result.reason?.message || `Unable to load ${label}.`;
    return [];
  }
  if (!Array.isArray(result.value?.items)) {
    errors[label] = `The ${label} response did not contain an item list.`;
    return [];
  }
  return result.value.items;
}

function safeDocumentUrl(value) {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

function formatMoney(value) {
  const amount = Number(value);
  return Number.isFinite(amount) ? `Rs. ${amount.toLocaleString()} PKR` : 'Amount unavailable';
}

function ProviderDocuments({ documents = [] }) {
  const validDocuments = (Array.isArray(documents) ? documents : [])
    .map((url, index) => ({ url: safeDocumentUrl(url), index }))
    .filter((document) => document.url);

  if (validDocuments.length === 0) {
    return <p className="verification-muted">No supporting documents were supplied.</p>;
  }

  return (
    <div className="verification-documents">
      <strong>Supporting documents</strong>
      <div>
        {validDocuments.map(({ url, index }) => (
          <a key={`${url}-${index}`} href={url} target="_blank" rel="noreferrer">
            Open document {index + 1}
          </a>
        ))}
      </div>
    </div>
  );
}

function ApplicationCard({ application, busy, actionsDisabled, onDecision }) {
  const photoUrl = safeDocumentUrl(application.profilePhoto);
  return (
    <article className="verification-record">
      {photoUrl && <img className="verification-profile-photo" src={photoUrl} alt={`${application.fullName} profile`} />}
      <div className="verification-record-heading">
        <div>
          <h4>{application.fullName}</h4>
          <span>{application.providerType}</span>
        </div>
        <span className="verification-status">Pending</span>
      </div>
      <dl className="verification-details">
        <div><dt>Email</dt><dd>{application.email}</dd></div>
        <div><dt>Phone</dt><dd>{application.phone}</dd></div>
        <div><dt>City</dt><dd>{application.city || '—'}</dd></div>
        <div><dt>Qualification</dt><dd>{application.qualification || '—'}</dd></div>
        <div><dt>Experience</dt><dd>{application.experience || '—'}</dd></div>
      </dl>
      {application.description && <p className="verification-description">{application.description}</p>}
      <ProviderDocuments documents={application.documents} />
      <div className="verification-actions">
        <button type="button" className="verification-approve" disabled={actionsDisabled} onClick={() => onDecision(application.reference, 'approved')}>
          {busy ? 'Saving…' : 'Approve'}
        </button>
        <button type="button" className="verification-reject" disabled={actionsDisabled} onClick={() => onDecision(application.reference, 'rejected')}>
          {busy ? 'Saving…' : 'Reject'}
        </button>
      </div>
    </article>
  );
}

function PaymentCard({ payment, busy, actionsDisabled, onDecision }) {
  const guest = payment.order?.guestInfo;
  const customerName = payment.customer?.fullName || guest?.fullName || 'Guest customer';
  return (
    <article className="verification-record">
      <div className="verification-record-heading">
        <div>
          <h4>{customerName}</h4>
          <span>{payment.method}</span>
        </div>
        <span className="verification-status">Awaiting review</span>
      </div>
      <dl className="verification-details">
        <div><dt>Amount</dt><dd>{formatMoney(payment.amount)}</dd></div>
        <div><dt>Transaction reference</dt><dd>{payment.paymentReference || 'Not submitted'}</dd></div>
        <div><dt>Order</dt><dd>{payment.order?._id ? `#${String(payment.order._id).slice(-8).toUpperCase()}` : '—'}</dd></div>
        <div><dt>Customer email</dt><dd>{payment.customer?.email || '—'}</dd></div>
        {guest?.phone && <div><dt>Guest phone</dt><dd>{guest.phone}</dd></div>}
      </dl>
      <div className="verification-actions">
        <button type="button" className="verification-approve" disabled={actionsDisabled} onClick={() => onDecision(payment._id, 'paid')}>
          {busy ? 'Saving…' : 'Mark paid'}
        </button>
        <button type="button" className="verification-reject" disabled={actionsDisabled} onClick={() => onDecision(payment._id, 'failed')}>
          {busy ? 'Saving…' : 'Mark failed'}
        </button>
      </div>
    </article>
  );
}

export default function VerificationCenter() {
  const [applications, setApplications] = useState([]);
  const [payments, setPayments] = useState([]);
  const [overview, setOverview] = useState(null);
  const [errors, setErrors] = useState({});
  const [actionError, setActionError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyAction, setBusyAction] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    Promise.allSettled([
      api('/admin/applications', { signal: controller.signal }),
      api('/admin/payments', { signal: controller.signal }),
      api('/admin/overview', { signal: controller.signal })
    ]).then(([applicationResult, paymentResult, overviewResult]) => {
      if (!active) return;
      const nextErrors = {};
      setApplications(getItems(applicationResult, 'provider applications', nextErrors));
      setPayments(getItems(paymentResult, 'order payments', nextErrors));

      if (overviewResult.status === 'rejected') {
        nextErrors.overview = overviewResult.reason?.message || 'Unable to load the financial overview.';
        setOverview(null);
      } else if (!Number.isFinite(Number(overviewResult.value?.fulfilledSales))) {
        nextErrors.overview = 'The financial overview did not contain a valid delivered-order total.';
        setOverview(null);
      } else {
        setOverview(overviewResult.value);
      }
      setErrors(nextErrors);
    }).finally(() => {
      if (active) setLoading(false);
    });

    return () => {
      active = false;
      controller.abort();
    };
  }, [refreshKey]);

  const handleApplicationDecision = async (reference, status) => {
    setBusyAction(reference);
    setActionError('');
    setNotice('');
    try {
      await api(`/admin/applications/${encodeURIComponent(reference)}`, {
        method: 'PATCH',
        body: jsonBody({ status })
      });
      setNotice(`Application ${status}.`);
      setLoading(true);
      setRefreshKey((key) => key + 1);
    } catch (error) {
      setActionError(error.message || 'Unable to update this application.');
    } finally {
      setBusyAction('');
    }
  };

  const handlePaymentDecision = async (id, status) => {
    setBusyAction(id);
    setActionError('');
    setNotice('');
    try {
      await api(`/admin/payments/${encodeURIComponent(id)}/status`, {
        method: 'PATCH',
        body: jsonBody({ status })
      });
      setNotice(`Order payment marked ${status}.`);
      setLoading(true);
      setRefreshKey((key) => key + 1);
    } catch (error) {
      setActionError(error.message || 'Unable to update this payment.');
    } finally {
      setBusyAction('');
    }
  };

  const pendingApplications = applications.filter((application) => application.status === 'pending');
  const professionalQueue = pendingApplications.filter((application) => (
    ['gardener', 'plantdoctor'].includes(application.providerType)
  ));
  const nurseryQueue = pendingApplications.filter((application) => application.providerType === 'nurseryvendor');
  const paymentQueue = payments.filter((payment) => (
    payment.status === 'awaiting-review' && MANUAL_PAYMENT_METHODS.includes(payment.method)
  ));

  return (
    <section className="verification-center">
      <header className="verification-page-header">
        <div>
          <p className="verification-eyebrow">MALI.PK / ADMIN CONTROL CENTER</p>
          <h1>Verification &amp; Finance Center</h1>
          <p>Review provider applications and manual order-payment references using live platform records.</p>
        </div>
        <button
          type="button"
          className="verification-refresh"
          disabled={loading}
          onClick={() => {
            setLoading(true);
            setActionError('');
            setNotice('');
            setRefreshKey((key) => key + 1);
          }}
        >
          {loading ? 'Refreshing…' : 'Refresh queues'}
        </button>
      </header>

      {actionError && <p className="verification-alert error" role="alert">{actionError}</p>}
      {notice && <p className="verification-alert success" role="status">{notice}</p>}
      {Object.entries(errors).map(([key, message]) => (
        <p className="verification-alert error" role="alert" key={key}>{message}</p>
      ))}

      <section className="verification-finance-card" aria-label="Financial overview">
        <div>
          <span>Delivered order value</span>
          <strong>{overview ? formatMoney(overview.fulfilledSales) : 'Unavailable'}</strong>
          <small>Based on delivered marketplace orders; this is not subscription revenue.</small>
        </div>
        {errors.overview && <p className="verification-inline-error">{errors.overview}</p>}
      </section>

      {loading ? (
        <p className="verification-loading" role="status">Loading live verification queues…</p>
      ) : (
        <div className="verification-grid">
          <QueueSection
            title="Professional applications"
            description="Gardener and plant-doctor applications with generic uploaded supporting documents."
            error={errors['provider applications']}
            isEmpty={professionalQueue.length === 0}
            emptyText="No pending professional applications."
          >
            {professionalQueue.map((application) => (
              <ApplicationCard
                key={application.reference}
                application={application}
                busy={busyAction === application.reference}
                actionsDisabled={Boolean(busyAction)}
                onDecision={handleApplicationDecision}
              />
            ))}
          </QueueSection>

          <QueueSection
            title="Nursery vendor applications"
            description="Review nursery-vendor profile and supporting documents."
            error={errors['provider applications']}
            isEmpty={nurseryQueue.length === 0}
            emptyText="No pending nursery-vendor applications."
          >
            {nurseryQueue.map((application) => (
              <ApplicationCard
                key={application.reference}
                application={application}
                busy={busyAction === application.reference}
                actionsDisabled={Boolean(busyAction)}
                onDecision={handleApplicationDecision}
              />
            ))}
          </QueueSection>

          <QueueSection
            title="Manual order-payment review"
            description="JazzCash, EasyPaisa, and bank-transfer order references; these are not subscription receipts."
            error={errors['order payments']}
            isEmpty={paymentQueue.length === 0}
            emptyText="No manual order payments are awaiting review."
          >
            {paymentQueue.map((payment) => (
              <PaymentCard
                key={payment._id}
                payment={payment}
                busy={busyAction === payment._id}
                actionsDisabled={Boolean(busyAction)}
                onDecision={handlePaymentDecision}
              />
            ))}
          </QueueSection>
        </div>
      )}
    </section>
  );
}

function QueueSection({ title, description, error, isEmpty, emptyText, children }) {
  return (
    <section className="verification-queue">
      <header>
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </header>
      {error ? (
        <p className="verification-queue-error" role="alert">This queue could not be loaded.</p>
      ) : isEmpty ? (
        <p className="verification-empty">{emptyText}</p>
      ) : (
        <div className="verification-record-list">{children}</div>
      )}
    </section>
  );
}
