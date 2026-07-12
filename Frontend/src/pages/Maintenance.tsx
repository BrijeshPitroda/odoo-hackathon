import { useState, useEffect } from 'react';
import { Calendar, ChevronDown, Info } from 'lucide-react';
import styles from './Maintenance.module.css';

interface Vehicle {
  id: number;
  name: string;
  registration_number: string;
  status: string;
}

interface ServiceLog {
  id: number;
  vehicle: number;
  vehicle_name: string;
  service_type: string;
  cost: string;
  date: string;
  status: string;
}

export default function Maintenance() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [serviceLogs, setServiceLogs] = useState<ServiceLog[]>([]);

  const [selectedLogId, setSelectedLogId] = useState<number | null>(null);
  const [formVehicle, setFormVehicle] = useState('');
  const [formService, setFormService] = useState('');
  const [formCost, setFormCost] = useState('');
  const [formDate, setFormDate] = useState('');
  const [formStatus, setFormStatus] = useState('Active');
  
  const [errorMsg, setErrorMsg] = useState('');

  // Fetch Data
  useEffect(() => {
    fetchVehicles();
    fetchLogs();
  }, []);

  const fetchVehicles = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/fleet/vehicles/');
      if (res.ok) {
        const data = await res.json();
        setVehicles(data);
        const activeVehicles = data.filter((v: Vehicle) => v.status !== 'Retired');
        if (activeVehicles.length > 0) {
          setFormVehicle(activeVehicles[0].id.toString());
        }
      }
    } catch (e) {
      console.error('Failed to fetch vehicles:', e);
    }
  };

  const fetchLogs = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/operations/maintenance/');
      if (res.ok) {
        const data = await res.json();
        setServiceLogs(data);
      }
    } catch (e) {
      console.error('Failed to fetch logs:', e);
    }
  };

  const handleEditLog = (log: ServiceLog) => {
    setSelectedLogId(log.id);
    setFormVehicle(log.vehicle.toString());
    setFormService(log.service_type);
    setFormCost(log.cost);
    setFormDate(log.date);
    setFormStatus(log.status);
    setErrorMsg('');
  };

  const handleSaveRecord = async () => {
    setErrorMsg('');
    if (!formVehicle || !formService || !formCost || !formDate) {
      setErrorMsg('Please fill in all required fields.');
      return;
    }

    const selectedV = vehicles.find((v) => v.id.toString() === formVehicle);
    if (formStatus === 'Active' && selectedV?.status === 'On Trip') {
      setErrorMsg('Cannot create active maintenance for a vehicle currently On Trip.');
      return;
    }

    const payload = {
      vehicle: parseInt(formVehicle),
      service_type: formService,
      cost: parseFloat(formCost).toFixed(2),
      date: formDate,
      status: formStatus,
    };

    try {
      let res;
      if (selectedLogId) {
        // Update existing record (PUT/PATCH)
        res = await fetch(`http://localhost:8000/api/operations/maintenance/${selectedLogId}/`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        // Create new record (POST)
        res = await fetch('http://localhost:8000/api/operations/maintenance/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      if (res.ok) {
        // Optimistically update vehicle status
        setVehicles((prev) =>
          prev.map((v) => {
            if (v.id.toString() === formVehicle) {
              return {
                ...v,
                status: formStatus === 'Active' ? 'In Shop' : 'Available',
              };
            }
            return v;
          })
        );
        // Refresh logs and reset form
        fetchLogs();
        setSelectedLogId(null);
        setFormService('');
        setFormCost('');
        setFormDate('');
        setFormStatus('Active');
      } else {
        const errData = await res.json();
        setErrorMsg(JSON.stringify(errData));
      }
    } catch (e) {
      console.error('Failed to save record:', e);
      setErrorMsg('Network error while saving record.');
    }
  };

  const availableVehicles = vehicles.filter((v) => v.status !== 'Retired');

  return (
    <div className={styles.pageContainer}>
      <div className={styles.contentGrid}>
        {/* Left Pane - Log Form */}
        <div className={styles.formPane}>
          <h4 className={styles.paneTitle}>
            {selectedLogId ? 'EDIT SERVICE RECORD' : 'LOG SERVICE RECORD'}
          </h4>

          {errorMsg && (
            <div style={{ color: 'red', fontSize: '0.8rem', marginBottom: '1rem', fontWeight: 600 }}>
              {errorMsg}
            </div>
          )}

          <form className={styles.serviceForm} onSubmit={(e) => { e.preventDefault(); handleSaveRecord(); }}>
            <div className={styles.formGroup}>
              <label>VEHICLE</label>
              <div className={styles.selectWrapper}>
                <select value={formVehicle} onChange={(e) => setFormVehicle(e.target.value)}>
                  {availableVehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.status})
                    </option>
                  ))}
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
              <input type="number" step="0.01" placeholder="2500.00" value={formCost} onChange={(e) => setFormCost(e.target.value)} />
            </div>

            <div className={styles.formGroup}>
              <label>DATE</label>
              <div className={styles.inputWithIcon}>
                <input type="date" value={formDate} onChange={(e) => setFormDate(e.target.value)} />
              </div>
            </div>

            <div className={styles.formGroup}>
              <label>STATUS</label>
              <div className={styles.selectWrapper}>
                <select value={formStatus} onChange={(e) => setFormStatus(e.target.value)}>
                  <option value="Active">Active</option>
                  <option value="Completed">Completed</option>
                </select>
                <ChevronDown size={16} className={styles.selectIcon} />
              </div>
            </div>

            <button type="submit" className={styles.saveBtn}>
              {selectedLogId ? 'UPDATE RECORD' : 'SAVE RECORD'}
            </button>
            {selectedLogId && (
              <button 
                type="button" 
                className={styles.saveBtn} 
                style={{ backgroundColor: '#6b7280', marginTop: '0.5rem' }} 
                onClick={() => {
                  setSelectedLogId(null);
                  setFormService('');
                  setFormCost('');
                  setFormDate('');
                  setFormStatus('Active');
                  setErrorMsg('');
                }}
              >
                CANCEL EDIT
              </button>
            )}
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
            <span className={styles.timeFilter}>ALL RECORDS</span>
          </div>

          <table className={styles.table}>
            <thead>
              <tr>
                <th>VEHICLE</th>
                <th>SERVICE</th>
                <th>COST</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {serviceLogs.map((log) => (
                <tr key={log.id}>
                  <td className={styles.vehicleId}>{log.vehicle_name}</td>
                  <td>{log.service_type}</td>
                  <td>${log.cost}</td>
                  <td>
                    <span 
                      className={`${styles.badge} ${
                        log.status === 'Active' ? styles.INSHOP : styles.COMPLETED
                      }`}
                    >
                      {log.status === 'Active' ? 'IN SHOP' : 'COMPLETED'}
                    </span>
                  </td>
                  <td>
                    <button 
                      onClick={() => handleEditLog(log)}
                      style={{
                        background: 'transparent',
                        border: '1px solid var(--border-color)',
                        padding: '0.25rem 0.5rem',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '0.75rem'
                      }}
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
              {serviceLogs.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', paddingTop: '2rem', color: 'var(--text-muted)' }}>
                    No service records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
