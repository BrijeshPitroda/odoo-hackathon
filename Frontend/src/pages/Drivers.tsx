import { useState, useEffect } from 'react';
import { UserPlus } from 'lucide-react';
import { fetchAllPages } from '../services/api';
import styles from './Drivers.module.css';

interface DriverUser {
  first_name: string;
  last_name: string;
  email: string;
}

interface Driver {
  id: number;
  license_number: string;
  license_expiry: string;
  status: string;
  phone: string;
  is_license_expired: boolean;
  user_detail: DriverUser;
}

function mapStatus(status: string) {
  const map: Record<string, string> = {
    available: 'Available',
    on_trip: 'On Trip',
    inactive: 'Off Duty',
  };
  return map[status] || status;
}

export default function Drivers() {
  const [driversData, setDriversData] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  useEffect(() => {
    fetchAllPages<Driver>('/api/drivers/')
      .then(setDriversData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = statusFilter
    ? driversData.filter((d) => mapStatus(d.status) === statusFilter)
    : driversData;

  if (loading) {
    return <div className={styles.pageContainer}>Loading drivers...</div>;
  }

  return (
    <div className={styles.pageContainer}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Drivers & Safety Profiles</h1>
        <button className={styles.addBtn} disabled title="Create drivers via Django admin">
          <UserPlus size={18} /> Add Driver
        </button>
      </div>

      <div className={styles.tableCard}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>DRIVER</th>
              <th>LICENSE NO</th>
              <th>EXPIRY DATE</th>
              <th>CONTACT</th>
              <th>STATUS</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((driver) => {
              const name = `${driver.user_detail?.first_name || ''} ${driver.user_detail?.last_name || ''}`.trim()
                || driver.user_detail?.email
                || 'Unknown';
              const expiry = new Date(driver.license_expiry);
              const expiryStr = `${expiry.getMonth() + 1}/${expiry.getFullYear()}`;
              const displayStatus = mapStatus(driver.status);

              return (
                <tr key={driver.id}>
                  <td>
                    <div className={styles.driverCell}>
                      <div className={styles.avatar}></div>
                      <span className={styles.driverName}>{name}</span>
                    </div>
                  </td>
                  <td>
                    <div className={`${styles.licenseNo} ${driver.is_license_expired ? styles.textError : ''}`}>
                      {driver.license_number}
                    </div>
                  </td>
                  <td>
                    <div className={styles.expiryCell}>
                      <span>{expiryStr}</span>
                      {driver.is_license_expired && (
                        <span className={styles.errorText}>EXPIRED</span>
                      )}
                    </div>
                  </td>
                  <td>{driver.phone || '—'}</td>
                  <td>
                    <span className={`${styles.statusBadge} ${styles[displayStatus.replace(' ', '')]}`}>
                      {displayStatus}
                    </span>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '1rem' }}>
                  No drivers found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className={styles.bottomSection}>
        <div className={styles.filtersBlock}>
          <h4 className={styles.filtersTitle}>TOGGLE STATUS FILTERS</h4>
          <div className={styles.filtersWrapper}>
            {['Available', 'On Trip', 'Off Duty'].map((status) => (
              <button
                key={status}
                className={`${styles.filterBtn} ${statusFilter === status ? styles.btnOnTrip : ''}`}
                onClick={() => setStatusFilter(statusFilter === status ? null : status)}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.ruleBlock}>
          <h4 className={styles.ruleTitle}>OPERATIONAL RULE</h4>
          <p className={styles.ruleText}>
            Expired license or inactive status <span className={styles.arrow}>→</span> blocks driver from any trip assignment.
          </p>
        </div>
      </div>
    </div>
  );
}
