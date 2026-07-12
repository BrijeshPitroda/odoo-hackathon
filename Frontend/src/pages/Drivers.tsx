import { useState } from 'react';
import { UserPlus } from 'lucide-react';
import styles from './Drivers.module.css';

export default function Drivers() {
  const [driversData, setDriversData] = useState([
    { 
      id: 1, name: 'Alex', license: 'DL-88213', category: 'LMV', expiry: '12/2028', 
      contact: '98765xxxxx', tripCompl: '96%', score: 96, scoreColor: 'success', status: 'Available' 
    },
    { 
      id: 2, name: 'John', license: 'DL-44120', licenseWarn: true, category: 'HMV', 
      expiry: '03/2025', expiryWarn: 'EXPIRING SOON', contact: '98220xxxxx', 
      tripCompl: '81%', score: 81, scoreColor: 'warning', status: 'Suspended' 
    },
    { 
      id: 3, name: 'Priya', license: 'DL-77031', category: 'LMV', expiry: '08/2027', 
      contact: '99110xxxxx', tripCompl: '99%', score: 99, scoreColor: 'info', status: 'On Trip' 
    },
    { 
      id: 4, name: 'Suresh', license: 'DL-90045', licenseAlert: true, category: 'HMV', 
      expiry: '01/2024', expiryAlert: 'EXPIRED', contact: '97440xxxxx', 
      tripCompl: '88%', score: 88, scoreColor: 'neutral', status: 'Off Duty' 
    },
  ]);
  const [showModal, setShowModal] = useState(false);
  const [newDriver, setNewDriver] = useState({ name: '', license: '', category: 'LMV', expiry: '', contact: '' });

  const handleAddDriver = (e: React.FormEvent) => {
    e.preventDefault();
    setDriversData([
      ...driversData, 
      { 
        id: driversData.length + 1, 
        ...newDriver, 
        tripCompl: '0%', 
        score: 100, 
        scoreColor: 'success', 
        status: 'Available' 
      }
    ]);
    setShowModal(false);
    setNewDriver({ name: '', license: '', category: 'LMV', expiry: '', contact: '' });
  };

  return (
    <div className={styles.pageContainer}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Drivers & Safety Profiles</h1>
        <button className={styles.addBtn} onClick={() => setShowModal(true)}>
          <UserPlus size={18} /> Add Driver
        </button>
      </div>

      <div className={styles.tableCard}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>DRIVER</th>
              <th>LICENSE NO</th>
              <th>CATEGORY</th>
              <th>EXPIRY DATE</th>
              <th>CONTACT</th>
              <th>TRIP COMPL.</th>
              <th>SAFETY SCORE</th>
              <th>STATUS</th>
            </tr>
          </thead>
          <tbody>
            {driversData.map((driver) => (
              <tr key={driver.id}>
                <td>
                  <div className={styles.driverCell}>
                    <div className={styles.avatar}></div>
                    <span className={styles.driverName}>{driver.name}</span>
                  </div>
                </td>
                <td>
                  <div className={`${styles.licenseNo} ${driver.licenseWarn ? styles.textWarning : ''} ${driver.licenseAlert ? styles.textError : ''}`}>
                    {driver.license}
                  </div>
                </td>
                <td>
                  <span className={styles.categoryBadge}>{driver.category}</span>
                </td>
                <td>
                  <div className={styles.expiryCell}>
                    <span>{driver.expiry}</span>
                    {driver.expiryWarn && <span className={styles.warningText}>{driver.expiryWarn}</span>}
                    {driver.expiryAlert && <span className={styles.errorText}>{driver.expiryAlert}</span>}
                  </div>
                </td>
                <td>{driver.contact}</td>
                <td className={styles.tripCompl}>{driver.tripCompl}</td>
                <td>
                  <div className={styles.progressBarBg}>
                    <div 
                      className={`${styles.progressBar} ${styles[driver.scoreColor]}`} 
                      style={{ width: `${driver.score}%` }}
                    ></div>
                  </div>
                </td>
                <td>
                  <span className={`${styles.statusBadge} ${styles[driver.status.replace(' ', '')]}`}>
                    {driver.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={styles.bottomSection}>
        <div className={styles.filtersBlock}>
          <h4 className={styles.filtersTitle}>TOGGLE STATUS FILTERS</h4>
          <div className={styles.filtersWrapper}>
            <button className={`${styles.filterBtn} ${styles.btnAvailable}`}>Available</button>
            <button className={`${styles.filterBtn} ${styles.btnOnTrip}`}>On Trip</button>
            <button className={`${styles.filterBtn} ${styles.btnOffDuty}`}>Off Duty</button>
            <button className={`${styles.filterBtn} ${styles.btnSuspended}`}>Suspended</button>
          </div>
        </div>
        
        <div className={styles.ruleBlock}>
          <h4 className={styles.ruleTitle}>OPERATIONAL RULE</h4>
          <p className={styles.ruleText}>
            Expired license or Suspended status <span className={styles.arrow}>→</span> blocks driver from any trip assignment.
          </p>
        </div>
      </div>

      {showModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <h3>Add New Driver</h3>
            <form onSubmit={handleAddDriver} className={styles.modalForm}>
              <input type="text" placeholder="Name" value={newDriver.name} onChange={e => setNewDriver({...newDriver, name: e.target.value})} required />
              <input type="text" placeholder="License No (e.g. DL-XXXXX)" value={newDriver.license} onChange={e => setNewDriver({...newDriver, license: e.target.value})} required />
              <select value={newDriver.category} onChange={e => setNewDriver({...newDriver, category: e.target.value})}>
                <option>LMV</option>
                <option>HMV</option>
              </select>
              <input type="text" placeholder="Expiry Date (MM/YYYY)" value={newDriver.expiry} onChange={e => setNewDriver({...newDriver, expiry: e.target.value})} required />
              <input type="text" placeholder="Contact No" value={newDriver.contact} onChange={e => setNewDriver({...newDriver, contact: e.target.value})} required />
              <div className={styles.modalActions}>
                <button type="button" onClick={() => setShowModal(false)} className={styles.cancelBtn}>Cancel</button>
                <button type="submit" className={styles.saveBtn}>Add Driver</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
