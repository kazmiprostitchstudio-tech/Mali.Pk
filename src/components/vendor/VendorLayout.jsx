
import { useState } from 'react';

import VendorSidebar from './VendorSidebar';
import VendorNavbar from './VendorNavbar';

import './VendorLayout.css';

function VendorLayout({ children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  return (
    <div className="vendor-layout">

      <VendorSidebar
        isOpen={isSidebarOpen}
        closeSidebar={closeSidebar}
      />

      <main className="vendor-main">

        <VendorNavbar
          onMenuClick={() => setIsSidebarOpen(true)}
        />

        <div className="vendor-content">
          {children}
        </div>

      </main>

    </div>
  );
}

export default VendorLayout;
