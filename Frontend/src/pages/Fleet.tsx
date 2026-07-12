import { useState, useEffect } from 'react';
import { Plus, Info, ChevronDown } from 'lucide-react';
import { apiFetch, fetchAllPages } from '../services/api';
import styles from './Fleet.module.css';

interface Vehicle {
  id: number;
  name: string;
  registration_number: string;
  vehicle_type: string;
  status: string;
  total_operational_cost: string;
}

export default function Fleet() {
  const [fleetData, setFleetData] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [newVehicle, setNewVehicle] = useState({
    registration_number: '',
    name: '',
    vehicle_type: 'Van',
    status: 'Available',
  });

  const fetchFleet = async () => {
    try {
      const data = await fetchAllPages<Vehicle>('/api/fleet/vehicles/');
      setFleetData(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFleet();
  }, []);

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await apiFetch('/api/fleet/vehicles/', {
        method: 'POST',
        body: JSON.stringify(newVehicle),
      });
      setShowModal(false);
      setNewVehicle({ registration_number: '', name: '', vehicle_type: 'Van', status: 'Available' });
      fetchFleet();
    } catch (e) {
      setErrorMsg(String(e));
    }
  };

  if (loading) {
    return <div className={styles.pageContainer}>Loading fleet...</div>;
  }

  return (
    <div className={styles.pageContainer}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Vehicle Registry</h1>
      </div>

      <div className={styles.controlsSection}>
        <div className={styles.filtersGroup}>
          <div className={styles.filterBox}>
            <label>Type</label>
            <div className={styles.selectWrapper}>
              <select>
                <option>Type: All</option>
                <option>Van</option>
                <option>Truck</option>
                <option>Mini</option>
              </select>
              <ChevronDown size={14} className={styles.selectIcon} />
            </div>
          </div>

          <div className={styles.filterBox}>
            <label>Status</label>
            <div className={styles.selectWrapper}>
              <select>
                <option>Status: All</option>
                <option>Available</option>
                <option>On Trip</option>
                <option>In Shop</option>
              </select>
              <ChevronDown size={14} className={styles.selectIcon} />
            </div>
          </div>

          <div className={styles.filterBox}>
            <label>Registration No.</label>
            <input type="text" placeholder="Search reg. no.." className={styles.searchInput} />
          </div>
        </div>

        <button className={styles.addBtn} onClick={() => setShowModal(true)}>
          <Plus size={18} /> Add Vehicle
        </button>
      </div>

      <div className={styles.tableCard}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>REG. NO. (UNIQUE)</th>
              <th>NAME/MODEL</th>
              <th>TYPE</th>
              <th>OPERATIONAL COST ($)</th>
              <th>STATUS</th>
            </tr>
          </thead>
          <tbody>
            {fleetData.map((vehicle) => (
              <tr key={vehicle.id}>
                <td className={styles.regNoCell}>{vehicle.registration_number}</td>
                <td>{vehicle.name}</td>
                <td>{vehicle.vehicle_type || '—'}</td>
                <td>${parseFloat(vehicle.total_operational_cost || '0').toLocaleString()}</td>
                <td>
                  <span className={`${styles.statusBadge} ${styles[vehicle.status.replace(' ', '')]}`}>
                    {vehicle.status}
                  </span>
                </td>
              </tr>
            ))}
            {fleetData.length === 0 && (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '1rem' }}>
                  No vehicles registered yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className={styles.infoBanner}>
        <Info size={16} className={styles.infoIcon} />
        <span><strong>Rule:</strong> Registration No. must be unique • Retired/In Shop vehicles are hidden from Trip Dispatcher</span>
      </div>

      {showModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <h3>Add New Vehicle</h3>
            {errorMsg && <p style={{ color: 'red', fontSize: '0.8rem' }}>{errorMsg}</p>}
            <form onSubmit={handleAddVehicle} className={styles.modalForm}>
              <input
                type="text"
                placeholder="Registration No."
                value={newVehicle.registration_number}
                onChange={(e) => setNewVehicle({ ...newVehicle, registration_number: e.target.value })}
                required
              />
              <input
                type="text"
                placeholder="Name/Model"
                value={newVehicle.name}
                onChange={(e) => setNewVehicle({ ...newVehicle, name: e.target.value })}
                required
              />
              <select
                value={newVehicle.vehicle_type}
                onChange={(e) => setNewVehicle({ ...newVehicle, vehicle_type: e.target.value })}
              >
                <option>Van</option>
                <option>Truck</option>
                <option>Mini</option>
              </select>
              <div className={styles.modalActions}>
                <button type="button" onClick={() => setShowModal(false)} className={styles.cancelBtn}>
                  Cancel
                </button>
                <button type="submit" className={styles.saveBtn}>Add Vehicle</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
