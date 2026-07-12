import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Truck, 
  Users, 
  Map, 
  Wrench, 
  Fuel, 
  BarChart3, 
  Settings
} from 'lucide-react';
import styles from './Layout.module.css';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/fleet', label: 'Fleet', icon: Truck },
  { path: '/drivers', label: 'Drivers', icon: Users },
  { path: '/trips', label: 'Trips', icon: Map },
  { path: '/maintenance', label: 'Maintenance', icon: Wrench },
  { path: '/fuel', label: 'Fuel & Expenses', icon: Fuel },
  { path: '/analytics', label: 'Analytics', icon: BarChart3 },
  { path: '/settings', label: 'Settings', icon: Settings },
];

interface SidebarProps {
  onClose?: () => void;
}

export default function Sidebar({ onClose }: SidebarProps) {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.sidebarLogo}>
        <div className={styles.logoIcon}>
          <div className={styles.gridSquare}></div>
          <div className={styles.gridSquare}></div>
          <div className={styles.gridSquare}></div>
          <div className={styles.gridSquare}></div>
        </div>
        <h2>TransitOps</h2>
      </div>

      <nav className={styles.navMenu}>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink 
              key={item.path} 
              to={item.path} 
              end={item.path === '/'}
              className={({ isActive }) => isActive ? `${styles.navItem} ${styles.active}` : styles.navItem}
              onClick={onClose}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className={styles.userProfile}>
        <div className={styles.avatar}>RK</div>
        <div>
          <div className={styles.userName}>Raven K.</div>
          <div className={styles.userRole}>DISPATCHER</div>
        </div>
      </div>
    </aside>
  );
}
