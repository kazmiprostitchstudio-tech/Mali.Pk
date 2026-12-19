import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  FiCheck,
  FiEdit2,
  FiEye,
  FiLock,
  FiPlus,
  FiRefreshCw,
  FiSearch,
  FiUnlock,
  FiX,
} from 'react-icons/fi';
import {
  useParams,
  useSearchParams,
} from 'react-router-dom';

import {
  api,
  jsonBody,
} from '../lib/api';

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

const titleCase = (value = '') => String(value).replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());

const dateLabel = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString();
};

const dateTimeLabel = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString();
};

const moneyLabel = (value) => `Rs. ${Number(value || 0).toLocaleString()}`;

function safeUrl(value) {
  if (!value || typeof value !== 'string') return '';
  if (value.startsWith('/')) return value;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : '';
  } catch {
    return '';
  }
}

function getApprovalLabel(item) {
  if (item.role === 'customer' || item.role === 'admin') return item.role === 'admin' ? 'Admin' : 'Active user';
  const appStatus = item.provider?.applicationStatus;
  if (item.isApproved || appStatus === 'approved') return item.isVerified ? 'verified' : 'approved';
  return appStatus || 'pending';
}

function AdminManagement() {
  const { section } = useParams();
  const [searchParams] = useSearchParams();
  const role = searchParams.get('role');
  const pageConfig = config[section];
  const filterScope = `${section || ''}:${role || ''}`;

  const [scope, setScope] = useState(filterScope);
  const [loadResult, setLoadResult] = useState({ key: '', data: null, error: '' });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [actionError, setActionError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyState, setBusyState] = useState({ rowId: '', key: '' });
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState(null);
  const [productFiles, setProductFiles] = useState([]);
  const [productFileError, setProductFileError] = useState('');
  const [savingProduct, setSavingProduct] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  if (scope !== filterScope) {
    setScope(filterScope);
    setPage(1);
    setSearch('');
    setActionError('');
    setNotice('');
    setEditingProduct(null);
    setProductForm(null);
    setProductFiles([]);
    setProductFileError('');
  }

  const closeProductModal = useCallback(() => {
    setEditingProduct(null);
    setProductForm(null);
    setProductFiles([]);
    setProductFileError('');
    setActionError('');
  }, []);

  useEffect(() => {
    if (!productForm) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !savingProduct) closeProductModal();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [closeProductModal, productForm, savingProduct]);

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
    () => (loadResult.key === requestKey ? loadResult.data?.items || [] : []),
    [loadResult, requestKey]
  );
  const pages = loadResult.key === requestKey ? loadResult.data?.pages || 1 : 1;
  const total = loadResult.key === requestKey ? loadResult.data?.total ?? items.length : 0;
  const listError = loadResult.key === requestKey ? loadResult.error : '';
  const bannerError = !productForm ? (actionError || listError) : listError;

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

  const runAction = async (item, actionKey, path, body, successMessage) => {
    const rowId = String(item._id || item.reference);
    setBusyState({ rowId, key: `${rowId}:${actionKey}` });
    setActionError('');
    setNotice('');
    try {
      await api(path, { method: 'PATCH', body: jsonBody(body) });
      setNotice(successMessage);
      setReloadKey((key) => key + 1);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyState({ rowId: '', key: '' });
    }
  };

  const reviewApplication = (item, status) => {
    let reason = '';
    if (status === 'rejected') {
      const response = window.prompt('Optional rejection reason (Cancel to abort):', '');
      if (response === null) return;
      reason = response.trim();
    }
    const payload = reason ? { status, reason } : { status };
    runAction(
      item,
      status,
      `/admin/applications/${encodeURIComponent(item.reference)}`,
      payload,
      `Application ${status}.`
    );
  };

  const updateStatus = (item, path, status, message) => {
    if (status) runAction(item, 'status', path, { status }, message);
  };

  const startAddingProduct = () => {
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
    setActionError('');
  };

  const startEditingProduct = (product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name || '',
      category: product.category || '',
      description: product.description || '',
      price: String(product.price ?? ''),
      stock: String(product.stock ?? ''),
      images: Array.isArray(product.images) ? product.images : [],
      isMasterCatalog: product.isMasterCatalog === true
    });
    setProductFiles([]);
    setProductFileError('');
    setActionError('');
  };

  const removeExistingImage = (imageUrl) => {
    setProductForm((current) => current ? ({
      ...current,
      images: current.images.filter((url) => url !== imageUrl)
    }) : current);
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
        images = [...images, ...(uploaded.images || [])];
      }
      const payload = {
        name: productForm.name.trim(),
        category: productForm.category.trim(),
        description: productForm.description.trim(),
        price: Number(productForm.price),
        stock: Number(productForm.stock),
        images
      };
      if (editingProduct) {
        await api(`/products/${editingProduct._id}`, {
          method: 'PATCH',
          body: jsonBody(payload)
        });
      } else {
        await api('/products', {
          method: 'POST',
          body: jsonBody({
            ...payload,
            isMasterCatalog: productForm.isMasterCatalog === true
          })
        });
      }
      const wasEditing = Boolean(editingProduct);
      closeProductModal();
      setNotice(wasEditing ? 'Product details saved.' : 'Product added.');
      setReloadKey((key) => key + 1);
    } catch (saveError) {
      setActionError(saveError.message);
    } finally {
      setSavingProduct(false);
    }
  };

  if (!pageConfig) {
    return <div className="management-page"><div className="state-card error-state">This management section does not exist.</div></div>;
  }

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
        {section === 'products' && (
          <button className="editor-save" onClick={startAddingProduct} title="Add product">
            <FiPlus size={18} /> Add product
          </button>
        )}
      </div>

      {bannerError && <div className="notice error-notice" role="alert">{bannerError}</div>}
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
                {filteredItems.map((item) => {
                  const rowId = String(item._id || item.reference);
                  return (
                    <tr key={rowId}>
                      {renderCells(section, item, {
                        rowId,
                        isRowBusy: busyState.rowId === rowId,
                        busyKey: busyState.key,
                        onReview: (status) => reviewApplication(item, status),
                        onUserStatus: () => runAction(
                          item,
                          'access',
                          `/admin/users/${item._id}/status`,
                          { isActive: item.isActive === false },
                          item.isActive === false ? 'Account enabled.' : 'Account disabled.'
                        ),
                        onProductStatus: () => runAction(
                          item,
                          'visibility',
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
                  );
                })}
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

      {productForm && (
        <div className="modal-backdrop" role="presentation" onClick={() => { if (!savingProduct) closeProductModal(); }}>
          <section className="product-editor" role="dialog" aria-modal="true" aria-labelledby="product-editor-title" onClick={(event) => event.stopPropagation()}>
            <div className="editor-heading">
              <div>
                <p className="eyebrow">{editingProduct ? 'MARKETPLACE / EDIT PRODUCT' : 'MARKETPLACE / NEW PRODUCT'}</p>
                <h2 id="product-editor-title">{editingProduct ? 'Edit product' : 'Add product'}</h2>
              </div>
              <button type="button" className="editor-close" onClick={closeProductModal} disabled={savingProduct} aria-label="Close product editor">×</button>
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
              {productForm.images.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
                  {productForm.images.map((imageUrl) => (
                    <div key={imageUrl} style={{ position: 'relative', width: '64px', height: '64px' }}>
                      <img src={imageUrl} alt="Product" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '6px' }} />
                      <button
                        type="button"
                        onClick={() => removeExistingImage(imageUrl)}
                        aria-label="Remove image"
                        style={{ position: 'absolute', top: '-6px', right: '-6px', width: '20px', height: '20px', borderRadius: '50%', border: 'none', background: '#b91c1c', color: '#fff', cursor: 'pointer', lineHeight: 1 }}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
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
                <button type="button" className="quiet-button" onClick={closeProductModal} disabled={savingProduct}>Cancel</button>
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
    users: ['Account', 'Role', 'Contact / WhatsApp', 'City', 'Verification', 'Joined', 'Access'],
    applications: ['Applicant', 'Professional role', 'Contact / Location', 'Credentials / Docs', 'Submitted', 'Review'],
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
  const button = (actionKey, label, className, icon, onClick) => (
    <button
      className={`row-action ${className}`}
      onClick={onClick}
      disabled={actions.isRowBusy}
    >
      {icon}{actions.busyKey === `${actions.rowId}:${actionKey}` ? 'Saving…' : label}
    </button>
  );

  if (section === 'users') {
    const active = item.isActive !== false;
    const whatsapp = item.whatsappNumber || item.provider?.whatsappNumber || '';
    return <>
      <td><strong className="primary-cell">{item.fullName}</strong><span className="secondary-cell">{item.email}</span></td>
      <td><StatusBadge value={item.role} /></td>
      <td>{item.phone || '—'}<span className="secondary-cell">{whatsapp ? `WA: ${whatsapp}` : 'WA: —'}</span></td>
      <td>{item.city || item.provider?.city || '—'}</td>
      <td><StatusBadge value={getApprovalLabel(item)} /></td>
      <td>{dateLabel(item.createdAt)}</td>
      <td>{button('access', active ? 'Disable' : 'Enable', active ? 'danger-action' : 'success-action', active ? <FiLock /> : <FiUnlock />, actions.onUserStatus)}</td>
    </>;
  }
  if (section === 'applications') {
    const docs = Array.isArray(item.documents) ? item.documents : (item.documentUrl ? [item.documentUrl] : []);
    return <>
      <td><strong className="primary-cell">{item.fullName}</strong><span className="secondary-cell">{item.email} · {item.reference}</span></td>
      <td><StatusBadge value={item.providerType} /></td>
      <td>{item.city || '—'}<span className="secondary-cell">{item.phone || '—'}{item.whatsappNumber ? ` · WA: ${item.whatsappNumber}` : ''}</span></td>
      <td>
        <span className="secondary-cell">{item.cnicNumber ? `CNIC: ${item.cnicNumber}` : item.licenseNumber ? `Lic: ${item.licenseNumber}` : 'No ID recorded'}</span>
        {docs.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '4px' }}>
            {docs.map((doc, index) => {
              const url = safeUrl(typeof doc === 'string' ? doc : doc?.url);
              if (!url) return null;
              return <a key={url} href={url} target="_blank" rel="noreferrer" className="secondary-cell" style={{ textDecoration: 'underline' }}>Doc {index + 1}</a>;
            })}
          </div>
        )}
      </td>
      <td>{dateLabel(item.createdAt)}</td>
      <td>{item.status === 'pending' ? <div className="row-actions">{button('approved', 'Approve', 'success-action', <FiCheck />, () => actions.onReview('approved'))}{button('rejected', 'Reject', 'danger-action', <FiX />, () => actions.onReview('rejected'))}</div> : <StatusBadge value={item.status} />}</td>
    </>;
  }
  if (section === 'products') {
    const active = item.isActive !== false;
    return <>
      <td>
        <strong className="primary-cell">{item.name}</strong>
        <span className="secondary-cell">{item.category}{item.isMasterCatalog ? ' · Master Catalog' : ''}</span>
      </td>
      <td>{item.vendor?.fullName || 'Unknown vendor'}<span className="secondary-cell">{item.vendor?.email || ''}</span></td>
      <td>{moneyLabel(item.price)}<span className="secondary-cell">{item.stock} in stock</span></td>
      <td>{dateLabel(item.createdAt)}</td>
      <td><div className="row-actions">{button('edit', 'Edit', 'edit-action', <FiEdit2 />, actions.onEditProduct)}{button('visibility', active ? 'Hide' : 'Publish', active ? 'danger-action' : 'success-action', active ? <FiEye /> : <FiUnlock />, actions.onProductStatus)}</div></td>
    </>;
  }
  if (section === 'orders') {
    return <>
      <td><strong className="primary-cell">#{String(item._id).slice(-8).toUpperCase()}</strong><span className="secondary-cell">{titleCase(item.paymentMethod || 'cash-on-delivery')}</span></td>
      <td>{item.customer?.fullName || item.guestInfo?.fullName || 'Unknown customer'}<span className="secondary-cell">{item.customer?.email || item.guestInfo?.phone || item.guestInfo?.city || ''}</span></td>
      <td>{item.items?.map((entry) => `${entry.name} × ${entry.quantity}`).join(', ') || '—'}</td>
      <td><strong>{moneyLabel(item.total)}</strong></td>
      <td>{dateLabel(item.createdAt)}</td>
      <td><StatusSelect value={item.status} options={['confirmed', 'processing', 'shipped', 'delivered', 'cancelled']} onChange={actions.onOrderStatus} disabled={actions.isRowBusy} /></td>
    </>;
  }
  if (section === 'bookings') {
    return <>
      <td><strong className="primary-cell">{item.service}</strong><span className="secondary-cell">{titleCase(item.serviceType)}</span></td>
      <td>{item.customer?.fullName || 'Unknown customer'}<span className="secondary-cell">Provider: {item.provider?.fullName || 'Unassigned'}</span></td>
      <td>{dateTimeLabel(item.scheduledAt)}</td>
      <td><StatusSelect value={item.status} options={['pending', 'confirmed', 'in-progress', 'completed', 'cancelled']} onChange={actions.onBookingStatus} disabled={actions.isRowBusy} /></td>
    </>;
  }
  if (section === 'complaints') {
    return <>
      <td><strong className="primary-cell">{item.subject}</strong><span className="secondary-cell message-preview">{item.message}</span></td>
      <td>{item.customer?.fullName || 'Unknown customer'}<span className="secondary-cell">{item.customer?.email || ''}</span></td>
      <td>{item.category}</td>
      <td>{dateLabel(item.createdAt)}</td>
      <td><StatusSelect value={item.status} options={['pending', 'in-progress', 'resolved']} onChange={actions.onComplaintStatus} disabled={actions.isRowBusy} /></td>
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
      <td>{canReview ? <div className="row-actions">{button('paid', 'Verify', 'success-action', <FiCheck />, () => actions.onPaymentReview('paid'))}{button('failed', 'Reject', 'danger-action', <FiX />, () => actions.onPaymentReview('failed'))}</div> : canReopen ? button('pending', 'Request new reference', 'edit-action', <FiRefreshCw />, () => actions.onPaymentReview('pending')) : <StatusBadge value={item.status} />}</td>
    </>;
  }
  return <>
    <td><strong className="primary-cell">{item.name}</strong><span className="secondary-cell">{item.email}</span></td>
    <td>{item.subject}</td>
    <td><span className="message-preview">{item.message}</span></td>
    <td>{dateLabel(item.createdAt)}</td>
    <td><StatusSelect value={item.status} options={['new', 'in-progress', 'resolved']} onChange={actions.onMessageStatus} disabled={actions.isRowBusy} /></td>
  </>;
}

export default AdminManagement;