export type UserRole =
  | 'admin'
  | 'fleet_manager'
  | 'dispatcher'
  | 'safety_officer'
  | 'financial_analyst'
  | 'driver';

export interface NavItem {
  path: string;
  label: string;
  roles: UserRole[];
}

/** Routes each role may access. Admin always has full access. */
export const ROLE_ACCESS: Record<UserRole, string[]> = {
  admin: ['/', '/fleet', '/drivers', '/trips', '/maintenance', '/fuel', '/analytics', '/settings'],
  fleet_manager: ['/', '/fleet', '/maintenance', '/analytics'],
  dispatcher: ['/', '/trips'],
  safety_officer: ['/', '/drivers'],
  financial_analyst: ['/', '/fuel', '/analytics'],
  driver: ['/drivers'],
};

export const NAV_ITEMS: NavItem[] = [
  { path: '/', label: 'Dashboard', roles: ['admin', 'fleet_manager', 'dispatcher', 'safety_officer', 'financial_analyst'] },
  { path: '/fleet', label: 'Fleet', roles: ['admin', 'fleet_manager'] },
  { path: '/drivers', label: 'Drivers', roles: ['admin', 'safety_officer', 'driver'] },
  { path: '/trips', label: 'Trips', roles: ['admin', 'dispatcher'] },
  { path: '/maintenance', label: 'Maintenance', roles: ['admin', 'fleet_manager'] },
  { path: '/fuel', label: 'Fuel & Expenses', roles: ['admin', 'financial_analyst'] },
  { path: '/analytics', label: 'Analytics', roles: ['admin', 'fleet_manager', 'financial_analyst'] },
  { path: '/settings', label: 'Settings', roles: ['admin'] },
];

export function getDefaultRoute(role?: string): string {
  switch (role) {
    case 'fleet_manager':
      return '/fleet';
    case 'dispatcher':
      return '/';
    case 'safety_officer':
      return '/drivers';
    case 'financial_analyst':
      return '/fuel';
    case 'driver':
      return '/drivers';
    case 'admin':
    default:
      return '/';
  }
}

export function canAccessRoute(role: string | undefined, pathname: string): boolean {
  if (!role) return false;
  if (role === 'admin') return true;
  const allowed = ROLE_ACCESS[role as UserRole];
  if (!allowed) return false;
  const normalized = pathname === '' ? '/' : pathname.replace(/\/$/, '') || '/';
  return allowed.some(
    (p) => normalized === p || (p !== '/' && normalized.startsWith(p + '/')),
  );
}

export function getNavItemsForRole(role?: string) {
  if (!role) return [];
  if (role === 'admin') return NAV_ITEMS;
  return NAV_ITEMS.filter((item) => item.roles.includes(role as UserRole));
}

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Admin',
  fleet_manager: 'Fleet Manager',
  dispatcher: 'Dispatcher',
  safety_officer: 'Safety Officer',
  financial_analyst: 'Financial Analyst',
  driver: 'Driver',
};
