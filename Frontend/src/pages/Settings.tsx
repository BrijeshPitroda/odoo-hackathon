import { useState } from 'react';
import { Info, Share2, Printer, Save, Settings as SettingsIcon, Shield } from 'lucide-react';
import styles from './Settings.module.css';

interface RbacRow {
  role: string;
  fleet: boolean | string;
  drivers: boolean | string;
  trips: boolean | string;
  fuel: boolean | string;
  analytics: boolean | string;
}

export default function Settings() {
  const [depotName, setDepotName] = useState('Gandhinagar Depot GJ4');
  const [currency, setCurrency] = useState('INR (Rs)');
  const [distanceUnit, setDistanceUnit] = useState('Kilometers');
  const [timezone, setTimezone] = useState('(GMT+05:30) India Standard Time');

  const [rbacData, setRbacData] = useState<RbacRow[]>([
    { role: 'Fleet Manager', fleet: true, drivers: true, trips: false, fuel: false, analytics: true },
    { role: 'Dispatcher', fleet: 'View', drivers: false, trips: true, fuel: false, analytics: false },
    { role: 'Safety Officer', fleet: false, drivers: true, trips: 'View', fuel: false, analytics: false },
    { role: 'Financial Analyst', fleet: 'View', drivers: false, trips: false, fuel: true, analytics: true },
  ]);

  const handleSaveSettings = () => {
    // TODO: API call to save settings
    alert(`Settings saved!\nDepot: ${depotName}\nCurrency: ${currency}\nUnit: ${distanceUnit}\nTimezone: ${timezone}`);
  };

  return (
    <div className={styles.pageContainer}>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Platform Settings</h1>
          <p className={styles.pageSubtitle}>Configure global depot parameters and manage role permissions.</p>
        </div>
      </div>

      <div className={styles.contentGrid}>
        
        {/* Left Column */}
        <div className={styles.leftCol}>
          {/* General Settings */}
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <SettingsIcon size={16} className={styles.headerIcon} />
              <h4 className={styles.cardTitle}>GENERAL</h4>
            </div>

            <form className={styles.settingsForm} onSubmit={(e) => { e.preventDefault(); handleSaveSettings(); }}>
              <div className={styles.formGroup}>
                <label>DEPOT NAME</label>
                <input type="text" value={depotName} onChange={(e) => setDepotName(e.target.value)} />
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>CURRENCY</label>
                  <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
                    <option>INR (Rs)</option>
                    <option>USD ($)</option>
                    <option>EUR (€)</option>
                    <option>GBP (£)</option>
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label>DISTANCE UNIT</label>
                  <select value={distanceUnit} onChange={(e) => setDistanceUnit(e.target.value)}>
                    <option>Kilometers</option>
                    <option>Miles</option>
                  </select>
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>TIMEZONE</label>
                <select value={timezone} onChange={(e) => setTimezone(e.target.value)}>
                  <option>(GMT+05:30) India Standard Time</option>
                  <option>(GMT+00:00) UTC</option>
                  <option>(GMT-05:00) Eastern Time</option>
                  <option>(GMT-08:00) Pacific Time</option>
                </select>
              </div>

              <button type="submit" className={styles.saveBtn}>
                SAVE CHANGES <Save size={16} />
              </button>
            </form>
          </div>

          <div className={styles.infoBanner}>
            <Info size={20} className={styles.infoIcon} />
            <p>Changes to Depot Name and Distance Units will be reflected in all real-time trip calculations across the regional cluster GJ4.</p>
          </div>
        </div>

        {/* Right Column */}
        <div className={styles.rightCol}>
          {/* RBAC */}
          <div className={styles.card}>
            <div className={styles.cardHeaderWithAction}>
              <div className={styles.cardHeader}>
                <Shield size={16} className={styles.headerIcon} />
                <h4 className={styles.cardTitle}>ROLE-BASED ACCESS (RBAC)</h4>
              </div>
              <button className={styles.addRoleBtn} type="button">+ Add Role</button>
            </div>

            <table className={styles.table}>
              <thead>
                <tr>
                  <th>ROLE</th>
                  <th>FLEET</th>
                  <th>DRIVERS</th>
                  <th>TRIPS</th>
                  <th>FUEL/EXP.</th>
                  <th>ANALYTICS</th>
                </tr>
              </thead>
              <tbody>
                {rbacData.map((row) => (
                  <tr key={row.role}>
                    <td className={styles.roleName}>{row.role}</td>
                    <td>{renderPermission(row.fleet)}</td>
                    <td>{renderPermission(row.drivers)}</td>
                    <td>{renderPermission(row.trips)}</td>
                    <td>{renderPermission(row.fuel)}</td>
                    <td>{renderPermission(row.analytics)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className={styles.warningBanner}>
              <Info size={16} className={styles.warningIcon} />
              <span>Role permissions are synced across all active dispatch terminals. Logs are kept for 90 days.</span>
            </div>
          </div>

          {/* Network pattern monitor */}
          <div className={styles.networkMonitor}>
            <div className={styles.bars}>
              <div className={`${styles.bar} ${styles.barWarning}`} style={{ height: '24px' }}></div>
              <div className={`${styles.bar} ${styles.barInfo}`} style={{ height: '32px' }}></div>
              <div className={`${styles.bar} ${styles.barWarning}`} style={{ height: '16px' }}></div>
              <div className={`${styles.bar} ${styles.barInfo}`} style={{ height: '40px' }}></div>
              <div className={`${styles.bar} ${styles.barWarning}`} style={{ height: '28px' }}></div>
            </div>
            <span className={styles.monitorLabel}>NETWORK ACCESS PATTERN MONITORING ACTIVE</span>
          </div>
        </div>

      </div>

      <div className={styles.footerRow}>
        <div className={styles.footerMeta}>
          <div>
            <span className={styles.metaLabel}>SYSTEM VERSION</span>
            <span className={styles.metaValue}>v2.4.1-stable</span>
          </div>
          <div>
            <span className={styles.metaLabel}>LAST UPDATE</span>
            <span className={styles.metaValue}>14 Oct 2023, 09:42 AM</span>
          </div>
        </div>
        
        <div className={styles.footerActions}>
          <button className={styles.iconBtn} type="button"><Share2 size={16} /></button>
          <button className={styles.iconBtn} type="button"><Printer size={16} /></button>
        </div>
      </div>
    </div>
  );
}

function renderPermission(val: boolean | string) {
  if (val === true) {
    return <div className={styles.checkIcon}>✔</div>;
  }
  if (val === false) {
    return <span className={styles.dash}>—</span>;
  }
  return <span className={styles.viewBadge}>{val}</span>;
}
