
import { useCallback, useEffect, useState } from 'react';
import VendorLayout from '../../vendor/VendorLayout';
import { api } from '../../../services/api';
import UniversalMasterCatalogModal from './UniversalMasterCatalogModal';
import './VendorProducts.css';

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Package,
  X,
  Leaf
} from 'lucide-react';

const emptyForm = {
  name: '',
  category: 'Indoor Plants',
  price: '',
  stock: '',
  image: ''
};

function mapProduct(product) {
  return {
    ...product,
    id: product._id,
    image: product.images?.[0] || '',
    status: product.isActive ? 'Active' : 'Inactive'
  };
}

function VendorProducts() {
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [showCatalog, setShowCatalog] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const loadProducts = useCallback(async () => {
    setProductsLoading(true);
    setProductsError('');
    try {
      const result = await api('/products/mine');
      setProducts((Array.isArray(result?.items) ? result.items : []).map(mapProduct));
    } catch (error) {
      setProductsError(error.message || 'Unable to load your products.');
    } finally {
      setProductsLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    api('/products/mine', { signal: controller.signal })
      .then((result) => {
        if (active) setProducts((Array.isArray(result?.items) ? result.items : []).map(mapProduct));
      })
      .catch((error) => {
        if (active && !controller.signal.aborted) {
          setProductsError(error.message || 'Unable to load your products.');
        }
      })
      .finally(() => {
        if (active) setProductsLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const categories = [...new Set(products.map((product) => product.category).filter(Boolean))];
  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === 'All' || product.category === category;

    return matchesSearch && matchesCategory;
  });

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEditForm = (product) => {
    setEditingId(product._id || product.id);

    setForm({
      name: product.name,
      category: product.category,
      price: String(product.price),
      stock: String(product.stock),
      image: product.image
    });

    setShowForm(true);
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.name.trim() || Number(form.price) <= 0 || form.stock === '' || Number(form.stock) < 0) {
      alert('Please enter valid product details.');
      return;
    }

    const productData = {
      name: form.name.trim(),
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      image: form.image.trim() || 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=150',
      status: Number(form.stock) > 0 ? 'Active' : 'Inactive'
    };

    if (editingId) {
      setProducts((prev) =>
        prev.map((product) =>
          product.id === editingId
            ? { ...product, ...productData }
            : product
        )
      );
    } else {
      setProducts((prev) => [
        {
          id: Date.now(),
          ...productData
        },
        ...prev
      ]);
    }

    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const deleteProduct = (id) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this product?'
    );

    if (confirmDelete) {
      setProducts((prev) =>
        prev.filter((product) => product.id !== id)
      );
    }
  };

  return (
    <VendorLayout>

      <div className="vendor-products-page">

        {/* Heading */}
        <div className="products-page-heading">
          <div>
            <h1>My Products</h1>
            <p>Manage and organize your nursery products.</p>
          </div>

          <div className="products-heading-actions">
            <button
              type="button"
              className="add-product-btn add-from-catalog-btn"
              onClick={() => setShowCatalog(true)}
            >
              <Package size={19} />
              Add from Master Catalog
            </button>
            <button
              type="button"
              className="add-product-btn"
              onClick={openAddForm}
            >
              <Plus size={19} />
              Add New Product
            </button>
          </div>
        </div>

        {/* Summary */}
        <div className="products-summary">

          <div className="products-summary-card">
            <Package size={23} />
            <div>
              <span>Total Products</span>
              <h3>{products.length}</h3>
            </div>
          </div>

          <div className="products-summary-card">
            <Leaf size={23} />
            <div>
              <span>Active Products</span>
              <h3>
                {products.filter((p) => p.status === 'Active').length}
              </h3>
            </div>
          </div>

          <div className="products-summary-card">
            <Package size={23} />
            <div>
              <span>Out of Stock</span>
              <h3>
                {products.filter((p) => p.stock === 0).length}
              </h3>
            </div>
          </div>

        </div>

        {/* Products Table */}
        <div className="vendor-products-card">

          <div className="products-toolbar">

            <div>
              <h3>All Products</h3>
              <p>Your complete product inventory</p>
            </div>

            <div className="products-filters">

              <div className="products-search">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="All">All Categories</option>
                {categories.map((itemCategory) => (
                  <option key={itemCategory} value={itemCategory}>{itemCategory}</option>
                ))}
              </select>

            </div>

          </div>

          <div className="products-table-wrapper">

            <table className="vendor-products-table">

              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {productsLoading ? (
                  <tr>
                    <td colSpan="6" className="products-empty">Loading products…</td>
                  </tr>
                ) : productsError ? (
                  <tr>
                    <td colSpan="6" className="products-empty" role="alert">
                      {productsError}
                      <button type="button" className="products-retry-btn" onClick={loadProducts}>Retry</button>
                    </td>
                  </tr>
                ) : filteredProducts.length > 0 ? (

                  filteredProducts.map((product) => (

                    <tr key={product.id}>

                      <td>
                        <div className="product-info">

                          {product.image
                            ? <img src={product.image} alt={product.name} />
                            : <span className="product-no-image" aria-label="No product image" />}

                          <strong>{product.name}</strong>

                        </div>
                      </td>

                      <td>{product.category}</td>

                      <td className="product-price">
                        Rs. {product.price.toLocaleString()}
                      </td>

                      <td>
                        <span className={
                          product.stock <= 5
                            ? 'stock-low'
                            : 'stock-normal'
                        }>
                          {product.stock} units
                        </span>
                      </td>

                      <td>
                        <span className={`product-status ${product.status.toLowerCase()}`}>
                          {product.status}
                        </span>
                      </td>

                      <td>
                        <div className="product-actions">

                          <button
                            className="edit-product"
                            title="Edit Product"
                            onClick={() => openEditForm(product)}
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            className="delete-product"
                            title="Delete Product"
                            onClick={() => deleteProduct(product.id)}
                          >
                            <Trash2 size={17} />
                          </button>

                        </div>
                      </td>

                    </tr>

                  ))

                ) : (

                  <tr>
                    <td colSpan="6" className="products-empty">
                      No products found.
                    </td>
                  </tr>

                )}

              </tbody>

            </table>

          </div>

        </div>

        {/* Add / Edit Product Modal */}
        {showForm && (

          <div
            className="product-modal-overlay"
            onClick={() => setShowForm(false)}
          >

            <div
              className="product-modal"
              onClick={(e) => e.stopPropagation()}
            >

              <div className="product-modal-heading">
                <div>
                  <h2>
                    {editingId ? 'Edit Product' : 'Add New Product'}
                  </h2>
                  <p>Enter your nursery product details.</p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                >
                  <X size={21} />
                </button>
              </div>

              <form onSubmit={handleSubmit}>

                <label>Product Name</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter product name"
                  required
                />

                <label>Category</label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                >
                  <option>Indoor Plants</option>
                  <option>Flowering Plants</option>
                  <option>Outdoor Plants</option>
                  <option>Succulents</option>
                  <option>Garden Tools</option>
                </select>

                <div className="product-form-row">

                  <div>
                    <label>Price (PKR)</label>
                    <input
                      type="number"
                      name="price"
                      min="1"
                      value={form.price}
                      onChange={handleChange}
                      placeholder="2500"
                      required
                    />
                  </div>

                  <div>
                    <label>Stock Quantity</label>
                    <input
                      type="number"
                      name="stock"
                      min="0"
                      value={form.stock}
                      onChange={handleChange}
                      placeholder="20"
                      required
                    />
                  </div>

                </div>

                <label>Product Image URL</label>
                <input
                  type="url"
                  name="image"
                  value={form.image}
                  onChange={handleChange}
                  placeholder="https://example.com/plant.jpg"
                />

                <div className="product-form-buttons">

                  <button
                    type="button"
                    className="cancel-product-btn"
                    onClick={() => setShowForm(false)}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="save-product-btn"
                  >
                    {editingId ? 'Update Product' : 'Save Product'}
                  </button>

                </div>

              </form>

            </div>

          </div>

        )}

      </div>

      {showCatalog && (
        <UniversalMasterCatalogModal
          onClose={() => setShowCatalog(false)}
          onAdded={loadProducts}
        />
      )}

    </VendorLayout>
  );
}

export default VendorProducts;
