import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Truck,
  Users,
  Map,
  Wrench,
  Fuel,
  BarChart3,
  Settings,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getNavItemsForRole } from '../config/roles';
import styles from './Layout.module.css';

const ICONS: Record<string, React.ComponentType<{ size?: number }>> = {
  '/': LayoutDashboard,
  '/fleet': Truck,
  '/drivers': Users,
  '/trips': Map,
  '/maintenance': Wrench,
  '/fuel': Fuel,
  '/analytics': BarChart3,
  '/settings': Settings,
};

interface SidebarProps {
  onClose?: () => void;
}

export default function Sidebar({ onClose }: SidebarProps) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const navItems = getNavItemsForRole(user?.role);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const displayName = user
    ? `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.email
    : 'User';
  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const roleLabel = user?.role?.replace(/_/g, ' ').toUpperCase() || 'USER';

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
          const Icon = ICONS[item.path] || LayoutDashboard;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                isActive ? `${styles.navItem} ${styles.active}` : styles.navItem
              }
              onClick={onClose}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className={styles.userProfile}>
        <div className={styles.avatar}>{initials}</div>
        <div className={styles.userInfo}>
          <div className={styles.userName}>{displayName}</div>
          <div className={styles.userRole}>{roleLabel}</div>
        </div>
        <button className={styles.logoutBtn} onClick={handleLogout} title="Sign Out">
          <LogOut size={18} />
        </button>
      </div>
    </aside>
  );
}
