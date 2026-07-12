import { useState } from 'react';
import { Search, Bell, HelpCircle, AlertCircle, Info, Menu } from 'lucide-react';
import styles from './Layout.module.css';

interface TopbarProps {
  onMenuClick: () => void;
}

export default function Topbar({ onMenuClick }: TopbarProps) {
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <header className={styles.topbar}>
      <div className={styles.topbarLeft}>
        <button className={styles.mobileMenuBtn} onClick={onMenuClick}>
          <Menu size={24} />
        </button>
        <div className={styles.searchContainer}>
          <Search className={styles.searchIcon} size={18} />
          <input type="text" placeholder="Search fleet, trips, or personnel..." className={styles.searchInput} />
        </div>
      </div>

      <div className={styles.topbarRight}>
        <div className={styles.notificationWrapper}>
          <button 
            className={styles.iconButton} 
            onClick={() => setShowNotifications(!showNotifications)}
          >
            <Bell size={20} />
            <span className={styles.badge}></span>
          </button>
          
          {showNotifications && (
            <div className={styles.notificationDropdown}>
              <div className={styles.notifHeader}>
                <h4>Notifications</h4>
                <span className={styles.notifCount}>2 New</span>
              </div>
              <div className={styles.notifList}>
                <div className={styles.notifItem}>
                  <AlertCircle size={16} className={styles.notifIconWarning} />
                  <div>
                    <p>TRUCK-11 maintenance due</p>
                    <span className={styles.notifTime}>10m ago</span>
                  </div>
                </div>
                <div className={styles.notifItem}>
                  <Info size={16} className={styles.notifIconInfo} />
                  <div>
                    <p>Trip TR001 dispatched</p>
                    <span className={styles.notifTime}>45m ago</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
        <button className={styles.iconButton}>
          <HelpCircle size={20} />
        </button>
        
        <div className={styles.systemStatus}>
          <span className={styles.statusLabel}>SYSTEM STATUS</span>
          <div className={styles.statusValue}>
            <span className={styles.statusDot}></span>
            ALL SYSTEMS NOMINAL
          </div>
        </div>
      </div>
    </header>
  );
}
