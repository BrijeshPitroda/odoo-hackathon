import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import styles from './Layout.module.css';

export default function Layout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className={styles.layout}>
      <div className={`${styles.sidebarWrapper} ${mobileMenuOpen ? styles.sidebarOpen : ''}`}>
        <Sidebar onClose={() => setMobileMenuOpen(false)} />
      </div>
      
      {/* Overlay for mobile when sidebar is open */}
      {mobileMenuOpen && (
        <div className={styles.mobileOverlay} onClick={() => setMobileMenuOpen(false)}></div>
      )}

      <div className={styles.mainContent}>
        <Topbar onMenuClick={() => setMobileMenuOpen(true)} />
        <main className={styles.pageContent}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
