
import { useState } from 'react';
import {
  TrendingUp,
  ShoppingBag,
  DollarSign,
  Package,
  CalendarDays,
  ArrowUpRight
} from 'lucide-react';

import VendorLayout from '../../vendor/VendorLayout';
import './VendorSales.css';

const salesData = [
  { month: 'Jan', sales: 35 },
  { month: 'Feb', sales: 48 },
  { month: 'Mar', sales: 42 },
  { month: 'Apr', sales: 65 },
  { month: 'May', sales: 55 },
  { month: 'Jun', sales: 78 },
  { month: 'Jul', sales: 62 },
  { month: 'Aug', sales: 90 },
  { month: 'Sep', sales: 72 },
  { month: 'Oct', sales: 85 },
  { month: 'Nov', sales: 68 },
  { month: 'Dec', sales: 100 },
];

const recentSales = [
  { id: 'ORD-1001', customer: 'Ali Ahmed', product: 'Snake Plant', amount: 2400, date: '03 Dec 2026' },
  { id: 'ORD-1002', customer: 'Sara Khan', product: 'Peace Lily', amount: 1800, date: '03 Dec 2026' },
  { id: 'ORD-1003', customer: 'Usman Tariq', product: 'Monstera Plant', amount: 3500, date: '02 Dec 2026' },
  { id: 'ORD-1004', customer: 'Ayesha Malik', product: 'Rose Plant', amount: 2100, date: '02 Dec 2026' },
];

function VendorSales() {
  const [period, setPeriod] = useState('This Year');

  const totalRevenue = 85400;
  const totalOrders = 356;
  const averageOrder = Math.round(totalRevenue / totalOrders);

  return (
    <VendorLayout>
      <div className="vendor-sales-page">

        <div className="vendor-sales-heading">
          <div>
            <span>BUSINESS PERFORMANCE</span>
            <h1>Sales Overview</h1>
            <p>Track your nursery sales and revenue performance.</p>
          </div>

          <div className="vendor-sales-period">
            <CalendarDays size={17} />
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
            >
              <option>This Year</option>
              <option>This Month</option>
              <option>This Week</option>
            </select>
          </div>
        </div>

        <div className="vendor-sales-stats">

          <div className="vendor-sales-card">
            <div className="vendor-sales-icon green">
              <DollarSign size={22} />
            </div>
            <p>Total Revenue</p>
            <h2>Rs. {totalRevenue.toLocaleString('en-PK')}</h2>
            <span><TrendingUp size={14} /> Demo sales data</span>
          </div>

          <div className="vendor-sales-card">
            <div className="vendor-sales-icon blue">
              <ShoppingBag size={22} />
            </div>
            <p>Total Orders</p>
            <h2>{totalOrders}</h2>
            <span><TrendingUp size={14} /> Demo order data</span>
          </div>

          <div className="vendor-sales-card">
            <div className="vendor-sales-icon orange">
              <Package size={22} />
            </div>
            <p>Average Order Value</p>
            <h2>Rs. {averageOrder.toLocaleString('en-PK')}</h2>
            <span>Revenue divided by orders</span>
          </div>

          <div className="vendor-sales-card">
            <div className="vendor-sales-icon purple">
              <TrendingUp size={22} />
            </div>
            <p>Sales Growth</p>
            <h2>+12.5%</h2>
            <span>Illustrative demo figure</span>
          </div>

        </div>

        <div className="vendor-sales-chart-section">
          <div className="vendor-sales-section-heading">
            <div>
              <h2>Revenue Analytics</h2>
              <p>Monthly sales performance (illustrative)</p>
            </div>
            <span className="sales-chart-label">2026 Demo</span>
          </div>

          <div className="vendor-sales-chart">
            {salesData.map((item) => (
              <div className="sales-chart-column" key={item.month}>
                <div className="sales-chart-bar-area">
                  <div
                    className="sales-chart-bar"
                    style={{ height: `${item.sales}%` }}
                    title={`${item.month}: ${item.sales}%`}
                  />
                </div>
                <span>{item.month}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="vendor-sales-table-section">
          <div className="vendor-sales-section-heading">
            <div>
              <h2>Recent Sales</h2>
              <p>Latest customer purchases</p>
            </div>
            <span className="sales-view-all">Recent Activity</span>
          </div>

          <div className="vendor-sales-table-wrapper">
            <table className="vendor-sales-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Product</th>
                  <th>Date</th>
                  <th>Amount</th>
                </tr>
              </thead>

              <tbody>
                {recentSales.map((sale) => (
                  <tr key={sale.id}>
                    <td className="sales-order-id">{sale.id}</td>
                    <td>{sale.customer}</td>
                    <td>{sale.product}</td>
                    <td>{sale.date}</td>
                    <td className="sales-amount">
                      Rs. {sale.amount.toLocaleString('en-PK')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </VendorLayout>
  );
}

export default VendorSales;
