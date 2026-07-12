import { useState } from 'react';
import { Calendar, ChevronDown, Info } from 'lucide-react';
import styles from './Maintenance.module.css';

interface ServiceLog {
  id: number;
  vehicle: string;
  service: string;
  cost: string;
  status: string;
}

export default function Maintenance() {
  const [serviceLogs, setServiceLogs] = useState<ServiceLog[]>([
    { id: 1, vehicle: 'VAN-05', service: 'Oil Change', cost: '2,500', status: 'IN SHOP' },
    { id: 2, vehicle: 'TRUCK-11', service: 'Engine Repair', cost: '18,000', status: 'COMPLETED' },
    { id: 3, vehicle: 'MINI-03', service: 'Tyre Replace', cost: '6,200', status: 'IN SHOP' },
    { id: 4, vehicle: 'HEAVY-09', service: 'Brake Calibration', cost: '4,800', status: 'COMPLETED' },
    { id: 5, vehicle: 'VAN-12', service: 'Annual Inspection', cost: '1,200', status: 'COMPLETED' },
    { id: 6, vehicle: 'TRUCK-04', service: 'Transmission Overhaul', cost: '24,500', status: 'IN SHOP' },
  ]);

  const [formVehicle, setFormVehicle] = useState('VAN-05');
  const [formService, setFormService] = useState('');
  const [formCost, setFormCost] = useState('');
  const [formDate, setFormDate] = useState('');
  const [formStatus, setFormStatus] = useState('Active');

  const handleSaveRecord = () => {
    if (!formService || !formCost) {
      alert('Please fill in Service Type and Cost.');
      return;
    }
    const newLog: ServiceLog = {
      id: serviceLogs.length + 1,
      vehicle: formVehicle,
      service: formService,
      cost: formCost,
      status: formStatus === 'Active' ? 'IN SHOP' : 'COMPLETED',
    };
    setServiceLogs([newLog, ...serviceLogs]);
    setFormService('');
    setFormCost('');
    setFormDate('');
  };

  return (
    <div className={styles.pageContainer}>
      <div className={styles.contentGrid}>
        
        {/* Left Pane - Log Form */}
        <div className={styles.formPane}>
          <h4 className={styles.paneTitle}>LOG SERVICE RECORD</h4>

          <form className={styles.serviceForm} onSubmit={(e) => { e.preventDefault(); handleSaveRecord(); }}>
            <div className={styles.formGroup}>
              <label>VEHICLE</label>
              <div className={styles.selectWrapper}>
                <select value={formVehicle} onChange={(e) => setFormVehicle(e.target.value)}>
                  <option>VAN-05</option>
                  <option>TRUCK-11</option>
                  <option>MINI-03</option>
                  <option>HEAVY-09</option>
                  <option>VAN-12</option>
                  <option>TRUCK-04</option>
                </select>
                <ChevronDown size={16} className={styles.selectIcon} />
              </div>
            </div>

            <div className={styles.formGroup}>
              <label>SERVICE TYPE</label>
              <input type="text" placeholder="e.g. Oil Change" value={formService} onChange={(e) => setFormService(e.target.value)} />
            </div>

            <div className={styles.formGroup}>
              <label>COST ($)</label>
              <input type="text" placeholder="2500" value={formCost} onChange={(e) => setFormCost(e.target.value)} />
            </div>

            <div className={styles.formGroup}>
              <label>DATE</label>
              <div className={styles.inputWithIcon}>
                <input type="date" value={formDate} onChange={(e) => setFormDate(e.target.value)} />
                <Calendar size={16} className={styles.inputIcon} />
              </div>
            </div>

            <div className={styles.formGroup}>
              <label>STATUS</label>
              <div className={styles.selectWrapper}>
                <select value={formStatus} onChange={(e) => setFormStatus(e.target.value)}>
                  <option>Active</option>
                  <option>Completed</option>
                </select>
                <ChevronDown size={16} className={styles.selectIcon} />
              </div>
            </div>

            <button type="submit" className={styles.saveBtn}>
              SAVE RECORD
            </button>
          </form>

          <div className={styles.statusTransitions}>
            <div className={styles.transitionRow}>
              <span className={styles.textSuccess}>AVAILABLE</span>
              <div className={styles.transitionLine}>
                <div className={styles.lineSuccessToWarning}></div>
                <div className={styles.arrowHeadWarning}></div>
              </div>
              <span className={styles.textWarning}>IN SHOP</span>
            </div>
            <p className={styles.transitionSub}>Creating active service record</p>

            <div className={styles.transitionRow}>
              <span className={styles.textWarning}>IN SHOP</span>
              <div className={styles.transitionLine}>
                <div className={styles.lineWarningToSuccess}></div>
                <div className={styles.arrowHeadSuccess}></div>
              </div>
              <span className={styles.textSuccess}>AVAILABLE</span>
            </div>
            <p className={styles.transitionSub}>Closing record (back to trail)</p>
          </div>

          <div className={styles.noteBox}>
            <Info size={16} />
            <span>Note: In Shop vehicles are removed from the dispatch pool.</span>
          </div>
        </div>

        {/* Right Pane - Service Log */}
        <div className={styles.logPane}>
          <div className={styles.logHeader}>
            <h4 className={styles.paneTitle}>SERVICE LOG</h4>
            <span className={styles.timeFilter}>LAST 30 DAYS</span>
          </div>

          <table className={styles.table}>
            <thead>
              <tr>
                <th>VEHICLE</th>
                <th>SERVICE</th>
                <th>COST</th>
                <th>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {serviceLogs.map((log) => (
                <tr key={log.id}>
                  <td className={styles.vehicleId}>{log.vehicle}</td>
                  <td>{log.service}</td>
                  <td>{log.cost}</td>
                  <td>
                    <span className={`${styles.badge} ${styles[log.status.replace(' ', '')]}`}>
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}
