import { useState, useEffect } from 'react';
import { Map as MapIcon, ChevronDown, Filter } from 'lucide-react';
import { apiFetch } from '../services/api';
import styles from './Dashboard.module.css';

interface FleetSummary {
  vehicles: {
    total: number;
    active: number;
    available: number;
    on_trip: number;
    in_shop: number;
    retired: number;
  };
  trips: {
    active: number;
    pending: number;
    completed: number;
    cancelled: number;
  };
  fleet_utilization_percent: number;
  vehicles_by_status: { status: string; count: number }[];
  recent_trips: {
    id: number;
    vehicle_name: string;
    origin: string;
    destination: string;
    status: string;
    start_date: string;
  }[];
}

function statusBadgeClass(status: string) {
  return status.replace(/\s+/g, '').toUpperCase();
}

export default function Dashboard() {
  const [summary, setSummary] = useState<FleetSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<FleetSummary>('/api/fleet/summary/')
      .then(setSummary)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className={styles.dashboard}>Loading dashboard...</div>;
  }

  if (!summary) {
    return <div className={styles.dashboard}>Unable to load dashboard data.</div>;
  }

  const { vehicles, trips, fleet_utilization_percent, vehicles_by_status, recent_trips } = summary;

  const kpiData = [
    { label: 'ACTIVE VEHICLES', value: String(vehicles.active).padStart(2, '0') },
    { label: 'AVAILABLE', value: String(vehicles.available).padStart(2, '0'), color: 'success' },
    { label: 'IN MAINTENANCE', value: String(vehicles.in_shop).padStart(2, '0'), color: 'warning' },
    { label: 'ACTIVE TRIPS', value: String(trips.active).padStart(2, '0') },
    { label: 'PENDING TRIPS', value: String(trips.pending).padStart(2, '0') },
    { label: 'ON TRIP UNITS', value: String(vehicles.on_trip).padStart(2, '0'), color: 'info' },
    { label: 'UTILIZATION', value: `${fleet_utilization_percent}%`, color: 'info' },
  ];

  const statusColors: Record<string, string> = {
    Available: 'var(--status-success)',
    'On Trip': 'var(--status-info)',
    'In Shop': 'var(--status-warning)',
    Retired: 'var(--status-error)',
  };

  const maxCount = Math.max(...vehicles_by_status.map((s) => s.count), 1);

  return (
    <div className={styles.dashboard}>
      <div className={styles.filtersSection}>
        <div className={styles.filterGroup}>
          <label>VEHICLE TYPE</label>
          <div className={styles.selectWrapper}>
            <select>
              <option>All Types</option>
            </select>
            <ChevronDown size={16} className={styles.selectIcon} />
          </div>
        </div>
        <div className={styles.filterGroup}>
          <label>STATUS</label>
          <div className={styles.selectWrapper}>
            <select>
              <option>Active & Available</option>
            </select>
            <ChevronDown size={16} className={styles.selectIcon} />
          </div>
        </div>
        <div className={styles.filterGroup}>
          <label>REGION</label>
          <div className={styles.selectWrapper}>
            <select>
              <option>North Sector</option>
            </select>
            <ChevronDown size={16} className={styles.selectIcon} />
          </div>
        </div>
        <button className={styles.applyBtn}>
          <Filter size={16} /> APPLY VIEW
        </button>
      </div>

      <div className={styles.kpiGrid}>
        {kpiData.map((kpi, idx) => (
          <div key={idx} className={styles.kpiCard}>
            <h4 className={styles.kpiLabel}>{kpi.label}</h4>
            <div className={`${styles.kpiValue} ${kpi.color ? styles[kpi.color] : ''}`}>
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      <div className={styles.mainGrid}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Recent Trips</h3>
            <button className={styles.viewAllBtn}>VIEW ALL LOGS</button>
          </div>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>TRIP ID</th>
                  <th>VEHICLE</th>
                  <th>ROUTE</th>
                  <th>STATUS</th>
                  <th>START</th>
                </tr>
              </thead>
              <tbody>
                {recent_trips.map((trip) => (
                  <tr key={trip.id}>
                    <td className={styles.tripId}>#TR-{trip.id}</td>
                    <td>{trip.vehicle_name}</td>
                    <td>{trip.origin} → {trip.destination}</td>
                    <td>
                      <span className={`${styles.badge} ${styles[statusBadgeClass(trip.status)] || ''}`}>
                        {trip.status.toUpperCase()}
                      </span>
                    </td>
                    <td>{new Date(trip.start_date).toLocaleString()}</td>
                  </tr>
                ))}
                {recent_trips.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '1rem' }}>
                      No trips yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Fleet Allocation</h3>
          <div className={styles.allocationList}>
            {vehicles_by_status.map((item) => (
              <div key={item.status} className={styles.allocationItem}>
                <div className={styles.allocationHeader}>
                  <span>{item.status.toUpperCase()}</span>
                  <span>{String(item.count).padStart(2, '0')}</span>
                </div>
                <div className={styles.progressBarBg}>
                  <div
                    className={styles.progressBar}
                    style={{
                      width: `${(item.count / maxCount) * 100}%`,
                      backgroundColor: statusColors[item.status] || 'var(--status-info)',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className={styles.statsFooter}>
            <div className={styles.statBox}>
              <div className={styles.statLabel}>TOTAL FLEET</div>
              <div className={styles.statValue}>{vehicles.total}</div>
            </div>
            <div className={styles.statBox}>
              <div className={styles.statLabel}>UTILIZATION</div>
              <div className={styles.statValue}>{fleet_utilization_percent}%</div>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.mapContainer}>
        <div className={styles.mapContent}>
          <MapIcon size={32} className={styles.mapIcon} />
          <p>Geospatial Fleet Mapping Overlay</p>
        </div>
        <button className={styles.fab}>+</button>
      </div>
    </div>
  );
}
