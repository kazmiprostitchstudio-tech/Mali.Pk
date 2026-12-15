import { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import {
  FiCheck,
  FiEdit2,
  FiEye,
  FiLock,
  FiPlus,
  FiRefreshCw,
  FiSearch,
  FiUnlock,
  FiX
} from 'react-icons/fi';
import { api, jsonBody } from '../services/api';

const userRoles = {
  customer: 'Customers',
  gardener: 'Gardeners',
  nurseryvendor: 'Nursery vendors',
  plantdoctor: 'Plant doctors'
};

const config = {
  users: { title: 'Account directory', description: 'Review registered accounts and control platform access.' },
  applications: { title: 'Provider applications', description: 'Review and decide on professional account applications.' },
  products: { title: 'Marketplace products', description: 'Moderate product listings and their public visibility.' },
  orders: { title: 'Marketplace orders', description: 'Track orders and update their fulfilment status.' },
  bookings: { title: 'Service bookings', description: 'Manage gardener and plant-doctor service requests.' },
  complaints: { title: 'Customer complaints', description: 'Track reported issues through to resolution.' },
  messages: { title: 'Contact inbox', description: 'Review public contact requests and update their progress.' },
  payments: { title: 'Payment review', description: 'Verify manual transfers and monitor Safepay payments confirmed by signed webhooks.' }
};

const titleCase = (value = '') => value.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
const dateLabel = (value) => value ? new Date(value).toLocaleDateString() : '—';
const moneyLabel = (value) => `Rs. ${Number(value || 0).toLocaleString()}`;

function AdminManagement() {
  const { section } = useParams();
  const [searchParams] = useSearchParams();
  const role = searchParams.get('role');
  const pageConfig = config[section];
  const [loadResult, setLoadResult] = useState({ key: '', data: null, error: '' });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [actionError, setActionError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState('');
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState(null);
  const [productFiles, setProductFiles] = useState([]);
  const [productFileError, setProductFileError] = useState('');
  const [savingProduct, setSavingProduct] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const endpoint = useMemo(() => {
    if (section === 'users') return `/admin/users?role=${encodeURIComponent(role || '')}&page=${page}&limit=50`;
    if (section === 'applications') return '/admin/applications';
    if (section === 'products') return `/admin/products?page=${page}&limit=50`;
    if (section === 'orders') return '/orders';
    if (section === 'payments') return '/admin/payments';
    if (section === 'bookings') return '/bookings';
    if (section === 'complaints') return '/admin/complaints';
    if (section === 'messages') return '/admin/contact-messages';
    return null;
  }, [page, role, section]);

  const requestKey = `${endpoint || ''}:${reloadKey}`;
  const loading = loadResult.key !== requestKey;
  const items = useMemo(
    () => loadResult.key === requestKey ? loadResult.data?.items || [] : [],
    [loadResult, requestKey]
  );
  const pages = loadResult.key === requestKey ? loadResult.data?.pages || 1 : 1;
  const total = loadResult.key === requestKey ? loadResult.data?.total ?? items.length : 0;
  const error = actionError || (loadResult.key === requestKey ? loadResult.error : '');

  useEffect(() => {
    let active = true;
    if (!endpoint) return () => { active = false; };
    api(endpoint)
      .then((data) => { if (active) setLoadResult({ key: requestKey, data, error: '' }); })
      .catch((loadError) => { if (active) setLoadResult({ key: requestKey, data: null, error: loadError.message }); });
    return () => { active = false; };
  }, [endpoint, requestKey]);

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return items;
    return items.filter((item) => JSON.stringify(item).toLowerCase().includes(query));
  }, [items, search]);

  const runAction = async (item, path, body, successMessage) => {
    setBusyId(String(item._id));
    setActionError('');
    setNotice('');
    try {
      await api(path, { method: 'PATCH', body: jsonBody(body) });
      setNotice(successMessage);
      setReloadKey((key) => key + 1);
    } catch (actionError) {
      setActionError(actionError.message);
    } finally {
      setBusyId('');
    }
  };

  const reviewApplication = (item, status) => runAction(
    item,
    `/admin/applications/${encodeURIComponent(item.reference)}`,
    { status },
    `Application ${status}.`
  );

  const updateStatus = (item, path, status, message) => {
    if (status) runAction(item, path, { status }, message);
  };

  const startEditingProduct = (product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      category: product.category,
      description: product.description,
      price: String(product.price),
      stock: String(product.stock),
      images: product.images || []
    });
    setProductFiles([]);
    setProductFileError('');
  };

  const saveProduct = async (event) => {
    event.preventDefault();
    if (!productForm) return;
    if (productFileError) {
      setActionError(productFileError);
      return;
    }
    setSavingProduct(true);
    setActionError('');
    setNotice('');
    try {
      let images = productForm.images;
      if (productFiles.length) {
        const upload = new FormData();
        productFiles.forEach((file) => upload.append('images', file));
        const uploaded = await api('/products/images', { method: 'POST', body: upload });
        images = [...images, ...uploaded.images];
      }
      if (editingProduct) {
        // Update existing product
        await api(`/products/${editingProduct._id}`, {
          method: 'PATCH',
          body: jsonBody({
            name: productForm.name.trim(),
            category: productForm.category.trim(),
            description: productForm.description.trim(),
            price: Number(productForm.price),
            stock: Number(productForm.stock),
            images
          })
        });
      } else {
        // Add new product
        await api('/products', {
          method: 'POST',
          body: jsonBody({
            name: productForm.name.trim(),
            category: productForm.category.trim(),
            description: productForm.description.trim(),
            price: Number(productForm.price),
            stock: Number(productForm.stock),
            images,
            isMasterCatalog: productForm.isMasterCatalog === true
          })
        });
      }
      setEditingProduct(null);
      setProductForm(null);
      setProductFiles([]);
      setNotice(editingProduct ? 'Product details saved.' : 'Product added.');
      setReloadKey((key) => key + 1);
    } catch (saveError) {
      setActionError(saveError.message);
    } finally {
      setSavingProduct(false);
    }
  };

  if (!pageConfig) return <div className="management-page"><div className="state-card error-state">This management section does not exist.</div></div>;

  const pageTitle = section === 'users' && userRoles[role] ? userRoles[role] : pageConfig.title;

  return (
    <section className="management-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">MALI.PK / CONTROL CENTER</p>
          <h1>{pageTitle}</h1>
          <p>{pageConfig.description}</p>
        </div>
        <div className="heading-count">
          <strong>{total.toLocaleString()}</strong>
          <span>records</span>
        </div>
      </div>

      <div className="management-toolbar">
        <label className="management-search">
          <FiSearch />
          <input
            type="search"
            placeholder="Search this list..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        <button className="quiet-button" onClick={() => { setActionError(''); setReloadKey((key) => key + 1); }} disabled={loading}>
          <FiRefreshCw className={loading ? 'spinning' : ''} />
          Refresh
        </button>
        <button className="editor-save" onClick={() => {
        setEditingProduct(null);
        setProductForm({
          name: '',
          category: '',
          description: '',
          price: '',
          stock: '',
          images: [],
          isMasterCatalog: false
        });
        setProductFiles([]);
        setProductFileError('');
      }} title="Add product">
          <FiPlus size={18} /> Add product
        </button>
      </div>

      {error && <div className="notice error-notice" role="alert">{error}</div>}
      {notice && <div className="notice success-notice" role="status">{notice}</div>}

      <div className="management-table-card">
        {loading ? (
          <div className="state-card"><span className="loader" /> Loading live records…</div>
        ) : filteredItems.length === 0 ? (
          <div className="state-card">
            <span className="empty-icon"><FiEye /></span>
            <strong>{search ? 'No matching records' : 'Nothing to review yet'}</strong>
            <span>{search ? 'Try another search.' : 'Records will appear here when they exist in the database.'}</span>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="management-table">
              <thead><tr>{renderHeaders(section)}</tr></thead>
              <tbody>
                {filteredItems.map((item) => (
                  <tr key={item._id || item.reference}>
                    {renderCells(section, item, {
                      busy: busyId === String(item._id),
                      onReview: (status) => reviewApplication(item, status),
                      onUserStatus: () => runAction(
                        item,
                        `/admin/users/${item._id}/status`,
                        { isActive: item.isActive === false },
                        item.isActive === false ? 'Account enabled.' : 'Account disabled.'
                      ),
                      onProductStatus: () => runAction(
                        item,
                        `/admin/products/${item._id}/status`,
                        { isActive: item.isActive === false },
                        item.isActive === false ? 'Product is now visible.' : 'Product hidden from the marketplace.'
                      ),
                      onEditProduct: () => startEditingProduct(item),
                      onOrderStatus: (status) => updateStatus(item, `/orders/${item._id}/status`, status, 'Order status updated.'),
                      onBookingStatus: (status) => updateStatus(item, `/bookings/${item._id}`, status, 'Booking status updated.'),
                      onComplaintStatus: (status) => updateStatus(item, `/admin/complaints/${item._id}`, status, 'Complaint status updated.'),
                      onMessageStatus: (status) => updateStatus(item, `/admin/contact-messages/${item._id}`, status, 'Message status updated.'),
                      onPaymentReview: (status) => updateStatus(item, `/admin/payments/${item._id}/status`, status, `Payment marked ${status}.`)
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {pages > 1 && (
        <div className="pagination">
          <span>Page {page} of {pages}</span>
          <div>
            <button className="quiet-button" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={page === 1 || loading}>Previous</button>
            <button className="quiet-button" onClick={() => setPage((value) => Math.min(pages, value + 1))} disabled={page === pages || loading}>Next</button>
          </div>
        </div>
      )}

      { productForm && (
        <div className="modal-backdrop" role="presentation">
          <section className="product-editor" role="dialog" aria-modal="true" aria-labelledby="product-editor-title">
            <div className="editor-heading">
              <div><p className="eyebrow">MARKETPLACE / PRODUCT DETAILS</p><h2 id="product-editor-title">Edit product</h2></div>
              <button type="button" className="editor-close" onClick={() => {
        setEditingProduct(null);
        setProductForm(null);
      }} aria-label="Close product editor">×</button>
            </div>
            <form onSubmit={saveProduct}>
              <label>Product name<input required maxLength="160" value={productForm.name} onChange={(event) => setProductForm({ ...productForm, name: event.target.value })} /></label>
              <div className="editor-fields">
                <label>Category<input required maxLength="100" value={productForm.category} onChange={(event) => setProductForm({ ...productForm, category: event.target.value })} /></label>
                <label>Price (PKR)<input type="number" min="0" step="0.01" required value={productForm.price} onChange={(event) => setProductForm({ ...productForm, price: event.target.value })} /></label>
                <label>Stock<input type="number" min="0" step="1" required value={productForm.stock} onChange={(event) => setProductForm({ ...productForm, stock: event.target.value })} /></label>
              </div>
              <label>Description<textarea required maxLength="5000" rows="4" value={productForm.description} onChange={(event) => setProductForm({ ...productForm, description: event.target.value })} /></label>
              {!editingProduct && (
                <label className="master-catalog-checkbox">
                  <input
                    type="checkbox"
                    checked={productForm.isMasterCatalog === true}
                    onChange={(event) => setProductForm({ ...productForm, isMasterCatalog: event.target.checked })}
                  />
                  Add to Universal Master Catalog
                </label>
              )}
              <label>Product images
                <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => {
                  const files = Array.from(event.target.files || []);
                  if (files.length > 5) {
                    setProductFiles([]);
                    setProductFileError('Select no more than 5 images at a time.');
                    return;
                  }
                  setProductFileError('');
                  setProductFiles(files);
                }} />
                <small className="editor-help">Up to 5 JPG, PNG, or WEBP images per upload. Current and new images stay attached.</small>
              </label>
              {productFileError && <p className="form-error" role="alert">{productFileError}</p>}
              {actionError && <p className="form-error" role="alert">{actionError}</p>}
              <div className="editor-actions">
                <button type="button" className="quiet-button" onClick={() => setEditingProduct(null)}>Cancel</button>
                <button type="submit" className="editor-save" disabled={savingProduct}>{savingProduct ? 'Saving…' : 'Save product'}</button>
              </div>
            </form>
          </section>
        </div>
      )}
    </section>
  );
}

function renderHeaders(section) {
  const headers = {
    users: ['Account', 'Role', 'City', 'Joined', 'Access'],
    applications: ['Applicant', 'Professional role', 'Location', 'Submitted', 'Review'],
    products: ['Product', 'Vendor', 'Price / stock', 'Added', 'Visibility'],
    orders: ['Order', 'Customer', 'Items', 'Total', 'Placed', 'Status'],
    bookings: ['Service', 'Customer / provider', 'Scheduled', 'Status'],
    complaints: ['Complaint', 'Customer', 'Category', 'Received', 'Status'],
    messages: ['Contact', 'Subject', 'Message', 'Received', 'Status'],
    payments: ['Order', 'Customer', 'Method', 'Amount', 'Reference', 'Status / review']
  };
  return (headers[section] || []).map((header) => <th key={header}>{header}</th>);
}

function StatusBadge({ value }) {
  const statusClass = String(value || 'unknown').toLowerCase().replace(/[^a-z0-9-]/g, '-');
  return <span className={`status-badge status-${statusClass}`}>{titleCase(value || 'Unknown')}</span>;
}

function StatusSelect({ value, options, onChange, disabled }) {
  return (
    <select className="status-select" value={value || ''} onChange={(event) => onChange(event.target.value)} disabled={disabled}>
      {value && !options.includes(value) && <option value={value} disabled>{titleCase(value)}</option>}
      {options.map((option) => <option value={option} key={option}>{titleCase(option)}</option>)}
    </select>
  );
}

function renderCells(section, item, actions) {
  const button = (label, className, icon, onClick) => (
    <button className={`row-action ${className}`} onClick={onClick} disabled={actions.busy}>
      {icon}{actions.busy ? 'Saving…' : label}
    </button>
  );

  if (section === 'users') {
    const active = item.isActive !== false;
    return <>
      <td><strong className="primary-cell">{item.fullName}</strong><span className="secondary-cell">{item.email}</span></td>
      <td><StatusBadge value={item.role} /></td>
      <td>{item.city || item.provider?.city || '—'}</td>
      <td>{dateLabel(item.createdAt)}</td>
      <td>{button(active ? 'Disable' : 'Enable', active ? 'danger-action' : 'success-action', active ? <FiLock /> : <FiUnlock />, actions.onUserStatus)}</td>
    </>;
  }
  if (section === 'applications') {
    return <>
      <td><strong className="primary-cell">{item.fullName}</strong><span className="secondary-cell">{item.email} · {item.reference}</span></td>
      <td><StatusBadge value={item.providerType} /></td>
      <td>{item.city || '—'}</td>
      <td>{dateLabel(item.createdAt)}</td>
      <td>{item.status === 'pending' ? <div className="row-actions">{button('Approve', 'success-action', <FiCheck />, () => actions.onReview('approved'))}{button('Reject', 'danger-action', <FiX />, () => actions.onReview('rejected'))}</div> : <StatusBadge value={item.status} />}</td>
    </>;
  }
  if (section === 'products') {
    const active = item.isActive !== false;
    return <>
      <td><strong className="primary-cell">{item.name}</strong><span className="secondary-cell">{item.category}</span></td>
      <td>{item.vendor?.fullName || 'Unknown vendor'}<span className="secondary-cell">{item.vendor?.email || ''}</span></td>
      <td>{moneyLabel(item.price)}<span className="secondary-cell">{item.stock} in stock</span></td>
      <td>{dateLabel(item.createdAt)}</td>
      <td><div className="row-actions">{button('Edit', 'edit-action', <FiEdit2 />, actions.onEditProduct)}{button(active ? 'Hide' : 'Publish', active ? 'danger-action' : 'success-action', active ? <FiEye /> : <FiUnlock />, actions.onProductStatus)}</div></td>
    </>;
  }
  if (section === 'orders') {
    return <>
      <td><strong className="primary-cell">#{String(item._id).slice(-8).toUpperCase()}</strong><span className="secondary-cell">{titleCase(item.paymentMethod || 'cash-on-delivery')}</span></td>
      <td>{item.customer?.fullName || item.guestInfo?.fullName || 'Unknown customer'}<span className="secondary-cell">{item.customer?.email || item.guestInfo?.phone || item.guestInfo?.city || ''}</span></td>
      <td>{item.items?.map((entry) => `${entry.name} × ${entry.quantity}`).join(', ') || '—'}</td>
      <td><strong>{moneyLabel(item.total)}</strong></td>
      <td>{dateLabel(item.createdAt)}</td>
      <td><StatusSelect value={item.status} options={['confirmed', 'processing', 'shipped', 'delivered', 'cancelled']} onChange={actions.onOrderStatus} disabled={actions.busy} /></td>
    </>;
  }
  if (section === 'bookings') {
    return <>
      <td><strong className="primary-cell">{item.service}</strong><span className="secondary-cell">{titleCase(item.serviceType)}</span></td>
      <td>{item.customer?.fullName || 'Unknown customer'}<span className="secondary-cell">Provider: {item.provider?.fullName || 'Unassigned'}</span></td>
      <td>{new Date(item.scheduledAt).toLocaleString()}</td>
      <td><StatusSelect value={item.status} options={['confirmed', 'in-progress', 'completed', 'cancelled']} onChange={actions.onBookingStatus} disabled={actions.busy} /></td>
    </>;
  }
  if (section === 'complaints') {
    return <>
      <td><strong className="primary-cell">{item.subject}</strong><span className="secondary-cell message-preview">{item.message}</span></td>
      <td>{item.customer?.fullName || 'Unknown customer'}<span className="secondary-cell">{item.customer?.email || ''}</span></td>
      <td>{item.category}</td>
      <td>{dateLabel(item.createdAt)}</td>
      <td><StatusSelect value={item.status} options={['pending', 'in-progress', 'resolved']} onChange={actions.onComplaintStatus} disabled={actions.busy} /></td>
    </>;
  }
  if (section === 'payments') {
    const canReview = item.status === 'awaiting-review' || (item.method === 'cash-on-delivery' && item.status === 'pending');
    const canReopen = item.status === 'failed' && ['bank-transfer', 'jazzcash', 'easypaisa'].includes(item.method);
    return <>
      <td><strong className="primary-cell">#{String(item.order?._id || '').slice(-8).toUpperCase()}</strong><span className="secondary-cell">{dateLabel(item.createdAt)}</span></td>
      <td>{item.customer?.fullName || item.order?.guestInfo?.fullName || 'Unknown customer'}<span className="secondary-cell">{item.customer?.email || item.order?.guestInfo?.phone || item.order?.guestInfo?.city || ''}</span></td>
      <td><StatusBadge value={item.method} /></td>
      <td><strong>{moneyLabel(item.amount)}</strong></td>
      <td>{item.paymentReference || '—'}</td>
      <td>{canReview ? <div className="row-actions">{button('Verify', 'success-action', <FiCheck />, () => actions.onPaymentReview('paid'))}{button('Reject', 'danger-action', <FiX />, () => actions.onPaymentReview('failed'))}</div> : canReopen ? button('Request new reference', 'edit-action', <FiRefreshCw />, () => actions.onPaymentReview('pending')) : <StatusBadge value={item.status} />}</td>
    </>;
  }
  return <>
    <td><strong className="primary-cell">{item.name}</strong><span className="secondary-cell">{item.email}</span></td>
    <td>{item.subject}</td>
    <td><span className="message-preview">{item.message}</span></td>
    <td>{dateLabel(item.createdAt)}</td>
    <td><StatusSelect value={item.status} options={['new', 'in-progress', 'resolved']} onChange={actions.onMessageStatus} disabled={actions.busy} /></td>
  </>;
}

export default AdminManagement;
