import { useEffect, useState } from 'react';
import { api, jsonBody } from '../../../services/api';
import './UniversalMasterCatalogModal.css';

const PAGE_SIZE = 12;

export default function UniversalMasterCatalogModal({ onClose, onAdded }) {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [customValues, setCustomValues] = useState({});
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState(null);
  const [error, setError] = useState('');
  const [addError, setAddError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const timeoutId = window.setTimeout(async () => {
      const params = new URLSearchParams({
        isMasterCatalog: 'true',
        page: String(page),
        limit: String(PAGE_SIZE)
      });
      if (search.trim()) params.set('search', search.trim());
      if (category) params.set('category', category);

      setLoading(true);
      setError('');
      try {
        const result = await api(`/products?${params.toString()}`, { signal: controller.signal });
        if (!active) return;
        setItems(Array.isArray(result?.items) ? result.items : []);
        setCategories(Array.isArray(result?.categories) ? result.categories : []);
        setPages(Math.max(1, Number(result?.pages) || 1));
      } catch (requestError) {
        if (active && !controller.signal.aborted) {
          setItems([]);
          setError(requestError.message || 'Unable to load the master catalog.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [search, category, page]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleAddToShop = async (item) => {
    const values = customValues[item._id] || {};
    const rawPrice = values.price ?? item.price;
    const rawStock = values.stock ?? 20;
    const price = Number(rawPrice);
    const stock = Number(rawStock);
    if (rawPrice === '' || !Number.isFinite(price) || price < 0) {
      setAddError('Enter a valid product price.');
      return;
    }
    if (rawStock === '' || !Number.isInteger(stock) || stock < 0) {
      setAddError('Enter a valid stock quantity.');
      return;
    }

    setAddingId(item._id);
    setAddError('');
    setSuccess('');
    try {
      const result = await api('/products/clone-master', {
        method: 'POST',
        body: jsonBody({ masterProductId: item._id, price, stock })
      });
      setSuccess(`${item.name} was added to your shop.`);
      await onAdded?.(result?.product || item);
    } catch (requestError) {
      setAddError(requestError.message || 'Unable to add this item to your shop.');
    } finally {
      setAddingId(null);
    }
  };

  const updateCustomValue = (id, field, value) => {
    setCustomValues((previous) => ({
      ...previous,
      [id]: { ...previous[id], [field]: value }
    }));
  };

  return (
    <div
      className="master-catalog-backdrop"
      onClick={onClose}
    >
      <section
        className="master-catalog-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="master-catalog-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="master-catalog-header">
          <div>
            <h2 id="master-catalog-title">Universal Master Catalog</h2>
            <p>Choose an item and set its price and stock for your shop.</p>
          </div>
          <button type="button" className="master-catalog-close" onClick={onClose} aria-label="Close catalog">
            ×
          </button>
        </header>

        <div className="master-catalog-filters">
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search master catalog..."
            aria-label="Search master catalog"
          />
          <select
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setPage(1);
            }}
            aria-label="Filter by category"
          >
            <option value="">All Categories</option>
            {categories.map((itemCategory) => (
              <option key={itemCategory} value={itemCategory}>{itemCategory}</option>
            ))}
          </select>
        </div>

        {error && <p className="master-catalog-error" role="alert">{error}</p>}
        {addError && <p className="master-catalog-error" role="alert">{addError}</p>}
        {success && <p className="master-catalog-success" role="status">{success}</p>}

        {loading ? (
          <p className="master-catalog-message" role="status">Loading master catalog…</p>
        ) : !error && items.length === 0 ? (
          <p className="master-catalog-message">No master catalog items found.</p>
        ) : (
          <div className="master-catalog-grid">
            {items.map((item) => {
              const values = customValues[item._id] || {};
              const image = item.images?.[0];
              return (
                <article className="master-catalog-item" key={item._id}>
                  {image ? <img src={image} alt={item.name} /> : <div className="master-catalog-no-image">No image</div>}
                  <div className="master-catalog-item-content">
                    <div className="master-catalog-item-heading">
                      <h3>{item.name}</h3>
                      <span>{item.category}</span>
                    </div>
                    {item.description && <p className="master-catalog-description">{item.description}</p>}
                    <div className="master-catalog-item-fields">
                      <label>
                        Price (PKR)
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={values.price ?? item.price ?? ''}
                          onChange={(event) => updateCustomValue(item._id, 'price', event.target.value)}
                        />
                      </label>
                      <label>
                        Stock
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={values.stock ?? 20}
                          onChange={(event) => updateCustomValue(item._id, 'stock', event.target.value)}
                        />
                      </label>
                    </div>
                    <button
                      type="button"
                      className="master-catalog-add"
                      disabled={addingId !== null}
                      onClick={() => handleAddToShop(item)}
                    >
                      {addingId === item._id ? 'Adding…' : '+ Add to My Shop'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {!loading && pages > 1 && (
          <nav className="master-catalog-pagination" aria-label="Catalog pages">
            <button type="button" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>
              Previous
            </button>
            <span>Page {page} of {pages}</span>
            <button type="button" disabled={page >= pages} onClick={() => setPage((current) => current + 1)}>
              Next
            </button>
          </nav>
        )}
      </section>
    </div>
  );
}
