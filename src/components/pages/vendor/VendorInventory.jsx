
import { useState } from 'react';
import {
  Search,
  Package,
  AlertTriangle,
  Boxes,
  Plus,
  Minus
} from 'lucide-react';

import VendorLayout from '../../vendor/VendorLayout';
import './VendorInventory.css';

const initialInventory = [
  { id: 1, name: 'Snake Plant', category: 'Indoor Plants', stock: 25, sold: 12 },
  { id: 2, name: 'Peace Lily', category: 'Indoor Plants', stock: 8, sold: 17 },
  { id: 3, name: 'Monstera Plant', category: 'Indoor Plants', stock: 3, sold: 20 },
  { id: 4, name: 'Rose Plant', category: 'Outdoor Plants', stock: 18, sold: 10 },
  { id: 5, name: 'Aloe Vera', category: 'Succulents', stock: 0, sold: 15 },
  { id: 6, name: 'Money Plant', category: 'Indoor Plants', stock: 5, sold: 22 }
];

function VendorInventory() {
  const [inventory, setInventory] = useState(initialInventory);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  const updateStock = (id, amount) => {
    setInventory((previous) =>
      previous.map((product) =>
        product.id === id
          ? { ...product, stock: Math.max(0, product.stock + amount) }
          : product
      )
    );
  };

  const totalProducts = inventory.length;

  const totalStock = inventory.reduce(
    (total, product) => total + product.stock,
    0
  );

  const lowStock = inventory.filter(
    (product) => product.stock > 0 && product.stock <= 5
  ).length;

  const outOfStock = inventory.filter(
    (product) => product.stock === 0
  ).length;

  const filteredInventory = inventory.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    let matchesFilter = true;

    if (filter === 'Low Stock') {
      matchesFilter = product.stock > 0 && product.stock <= 5;
    } else if (filter === 'Out of Stock') {
      matchesFilter = product.stock === 0;
    } else if (filter === 'Available') {
      matchesFilter = product.stock > 5;
    }

    return matchesSearch && matchesFilter;
  });

  const getStockStatus = (stock) => {
    if (stock === 0) return 'Out of Stock';
    if (stock <= 5) return 'Low Stock';
    return 'Available';
  };

  return (
    <VendorLayout>
      <div className="vendor-inventory-page">

        <div className="vendor-inventory-heading">
          <div>
            <span>INVENTORY MANAGEMENT</span>
            <h1>Inventory Management</h1>
            <p>Monitor and manage your nursery product stock.</p>
          </div>
        </div>

        <div className="vendor-inventory-stats">

          <div className="vendor-inventory-stat">
            <div className="inventory-icon green">
              <Package size={22} />
            </div>
            <div>
              <p>Total Products</p>
              <h2>{totalProducts}</h2>
            </div>
          </div>

          <div className="vendor-inventory-stat">
            <div className="inventory-icon blue">
              <Boxes size={22} />
            </div>
            <div>
              <p>Total Stock Units</p>
              <h2>{totalStock}</h2>
            </div>
          </div>

          <div className="vendor-inventory-stat">
            <div className="inventory-icon orange">
              <AlertTriangle size={22} />
            </div>
            <div>
              <p>Low Stock</p>
              <h2>{lowStock}</h2>
            </div>
          </div>

          <div className="vendor-inventory-stat">
            <div className="inventory-icon red">
              <Package size={22} />
            </div>
            <div>
              <p>Out of Stock</p>
              <h2>{outOfStock}</h2>
            </div>
          </div>

        </div>

        <div className="vendor-inventory-container">

          <div className="vendor-inventory-toolbar">
            <div>
              <h2>Stock Overview</h2>
              <p>Manage available products and quantities.</p>
            </div>

            <div className="inventory-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="inventory-filters">
            {['All', 'Available', 'Low Stock', 'Out of Stock'].map(
              (item) => (
                <button
                  key={item}
                  className={filter === item ? 'active' : ''}
                  onClick={() => setFilter(item)}
                >
                  {item}
                </button>
              )
            )}
          </div>

          <div className="inventory-table-wrapper">
            <table className="inventory-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Stock Available</th>
                  <th>Units Sold</th>
                  <th>Status</th>
                  <th>Update Stock</th>
                </tr>
              </thead>

              <tbody>
                {filteredInventory.map((product) => {
                  const status = getStockStatus(product.stock);

                  return (
                    <tr key={product.id}>
                      <td className="inventory-product-name">
                        {product.name}
                      </td>

                      <td>{product.category}</td>

                      <td className="inventory-stock-count">
                        {product.stock} units
                      </td>

                      <td>{product.sold}</td>

                      <td>
                        <span
                          className={`inventory-status ${status
                            .toLowerCase()
                            .replaceAll(' ', '-')}`}
                        >
                          {status}
                        </span>
                      </td>

                      <td>
                        <div className="inventory-stock-controls">
                          <button
                            onClick={() => updateStock(product.id, -1)}
                            disabled={product.stock === 0}
                            aria-label="Decrease stock"
                          >
                            <Minus size={15} />
                          </button>

                          <span>{product.stock}</span>

                          <button
                            onClick={() => updateStock(product.id, 1)}
                            aria-label="Increase stock"
                          >
                            <Plus size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {filteredInventory.length === 0 && (
                  <tr>
                    <td colSpan="6" className="inventory-empty">
                      No products found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="inventory-note">
            <AlertTriangle size={17} />
            <p>
              Products with 5 or fewer units are marked as low stock.
              Keep your inventory updated.
            </p>
          </div>

        </div>
      </div>
    </VendorLayout>
  );
}

export default VendorInventory;
