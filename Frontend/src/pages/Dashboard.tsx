import { useState } from 'react';
import { Map as MapIcon, ChevronDown, Filter } from 'lucide-react';
import styles from './Dashboard.module.css';

export default function Dashboard() {
  const [kpiData, setKpiData] = useState([
    { label: 'ACTIVE VEHICLES', value: '53' },
    { label: 'AVAILABLE', value: '42', color: 'success' },
    { label: 'IN MAINTENANCE', value: '05', color: 'warning' },
    { label: 'ACTIVE TRIPS', value: '18' },
    { label: 'PENDING TRIPS', value: '09' },
    { label: 'DRIVERS ON DUTY', value: '26', color: 'info' },
    { label: 'UTILIZATION', value: '81%', color: 'info' },
  ]);

  const [recentTrips, setRecentTrips] = useState([
    { id: '#TR-8821', vehicle: 'Freightliner M2 (F-09)', driver: 'Mark J.', status: 'ON TRIP', eta: '14 : 20' },
    { id: '#TR-8819', vehicle: 'Volvo VNL 860 (V-22)', driver: 'Sarah L.', status: 'COMPLETED', eta: '- - : - -' },
    { id: '#TR-8825', vehicle: 'Ford Transit (T-12)', driver: 'David R.', status: 'DISPATCHED', eta: '15 : 45' },
    { id: '#TR-8828', vehicle: 'Mack Anthem (M-04)', driver: 'Chris P.', status: 'DRAFT', eta: '- - : - -' },
    { id: '#TR-8830', vehicle: 'Freightliner M2 (F-11)', driver: 'Elena G.', status: 'ON TRIP', eta: '16 : 10' },
  ]);
  return (
    <div className={styles.dashboard}>
      {/* Filters Section */}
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

      {/* KPI Cards */}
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

      {/* Main Content Split */}
      <div className={styles.mainGrid}>
        {/* Recent Trips Table */}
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
                  <th>DRIVER</th>
                  <th>STATUS</th>
                  <th>ETA</th>
                </tr>
              </thead>
              <tbody>
                {recentTrips.map((trip) => (
                  <tr key={trip.id}>
                    <td className={styles.tripId}>{trip.id}</td>
                    <td>{trip.vehicle}</td>
                    <td>
                      <div className={styles.driverCell}>
                        <div className={styles.avatarSmall}></div>
                        {trip.driver}
                      </div>
                    </td>
                    <td>
                      <span className={`${styles.badge} ${styles[trip.status.replace(' ', '')]}`}>
                        {trip.status}
                      </span>
                    </td>
                    <td>{trip.eta}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Fleet Allocation */}
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Fleet Allocation</h3>
          
          <div className={styles.allocationList}>
            <div className={styles.allocationItem}>
              <div className={styles.allocationHeader}>
                <span>AVAILABLE</span>
                <span className={styles.success}>42</span>
              </div>
              <div className={styles.progressBarBg}>
                <div className={styles.progressBar} style={{ width: '75%', backgroundColor: 'var(--status-success)' }}></div>
              </div>
            </div>

            <div className={styles.allocationItem}>
              <div className={styles.allocationHeader}>
                <span>ON TRIP</span>
                <span className={styles.info}>18</span>
              </div>
              <div className={styles.progressBarBg}>
                <div className={styles.progressBar} style={{ width: '35%', backgroundColor: 'var(--status-info)' }}></div>
              </div>
            </div>

            <div className={styles.allocationItem}>
              <div className={styles.allocationHeader}>
                <span>IN SHOP</span>
                <span className={styles.warning}>05</span>
              </div>
              <div className={styles.progressBarBg}>
                <div className={styles.progressBar} style={{ width: '10%', backgroundColor: 'var(--status-warning)' }}></div>
              </div>
            </div>

            <div className={styles.allocationItem}>
              <div className={styles.allocationHeader}>
                <span>RETIRED</span>
                <span className={styles.error}>02</span>
              </div>
              <div className={styles.progressBarBg}>
                <div className={styles.progressBar} style={{ width: '5%', backgroundColor: 'var(--status-error)' }}></div>
              </div>
            </div>
          </div>

          <div className={styles.statsFooter}>
            <div className={styles.statBox}>
              <div className={styles.statLabel}>DOWNTIME</div>
              <div className={styles.statValueError}>4.2h</div>
            </div>
            <div className={styles.statBox}>
              <div className={styles.statLabel}>AVG SPEED</div>
              <div className={styles.statValue}>54 mph</div>
            </div>
          </div>
        </div>
      </div>

      {/* Map Overlay Placeholder */}
      <div className={styles.mapContainer}>
        <div className={styles.mapContent}>
          <MapIcon size={32} className={styles.mapIcon} />
          <p>Geospatial Fleet Mapping Overlay</p>
        </div>
        <button className={styles.fab}>
          +
        </button>
      </div>
    </div>
  );
}
