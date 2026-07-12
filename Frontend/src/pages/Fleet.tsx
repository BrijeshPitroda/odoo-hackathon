import { useState } from 'react';
import { Plus, Info, ChevronDown } from 'lucide-react';
import styles from './Fleet.module.css';

export default function Fleet() {
  const [fleetData, setFleetData] = useState([
    { regNo: 'GJ01AB4521', name: 'VAN-05', type: 'Van', capacity: '500 kg', odometer: '74,000', cost: '6,20,000', status: 'Available' },
    { regNo: 'GJ01AB9981', name: 'TRUCK-11', type: 'Truck', capacity: '5 Ton', odometer: '182,000', cost: '24,50,000', status: 'On Trip' },
    { regNo: 'GJ01AB1120', name: 'MINI-03', type: 'Mini', capacity: '1 Ton', odometer: '66,000', cost: '4,10,000', status: 'In Shop' },
    { regNo: 'GJ01AB0018', name: 'VAN-09', type: 'Van', capacity: '750 kg', odometer: '241,900', cost: '5,90,000', status: 'Retired' },
  ]);
  const [showModal, setShowModal] = useState(false);
  const [newVehicle, setNewVehicle] = useState({ regNo: '', name: '', type: 'Van', capacity: '', odometer: '', cost: '', status: 'Available' });

  const handleAddVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    setFleetData([...fleetData, newVehicle]);
    setShowModal(false);
    setNewVehicle({ regNo: '', name: '', type: 'Van', capacity: '', odometer: '', cost: '', status: 'Available' });
  };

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
              <th>CAPACITY</th>
              <th>ODOMETER (KM)</th>
              <th>ACQ. COST ($)</th>
              <th>STATUS</th>
            </tr>
          </thead>
          <tbody>
            {fleetData.map((vehicle, i) => (
              <tr key={i}>
                <td className={styles.regNoCell}>{vehicle.regNo}</td>
                <td>{vehicle.name}</td>
                <td>{vehicle.type}</td>
                <td>{vehicle.capacity}</td>
                <td>{vehicle.odometer}</td>
                <td>{vehicle.cost}</td>
                <td>
                  <span className={`${styles.statusBadge} ${styles[vehicle.status.replace(' ', '')]}`}>
                    {vehicle.status}
                  </span>
                </td>
              </tr>
            ))}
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
            <form onSubmit={handleAddVehicle} className={styles.modalForm}>
              <input type="text" placeholder="Registration No." value={newVehicle.regNo} onChange={e => setNewVehicle({...newVehicle, regNo: e.target.value})} required />
              <input type="text" placeholder="Name/Model" value={newVehicle.name} onChange={e => setNewVehicle({...newVehicle, name: e.target.value})} required />
              <select value={newVehicle.type} onChange={e => setNewVehicle({...newVehicle, type: e.target.value})}>
                <option>Van</option>
                <option>Truck</option>
                <option>Mini</option>
              </select>
              <input type="text" placeholder="Capacity (e.g. 500 kg)" value={newVehicle.capacity} onChange={e => setNewVehicle({...newVehicle, capacity: e.target.value})} required />
              <input type="text" placeholder="Odometer (KM)" value={newVehicle.odometer} onChange={e => setNewVehicle({...newVehicle, odometer: e.target.value})} required />
              <input type="text" placeholder="Cost ($)" value={newVehicle.cost} onChange={e => setNewVehicle({...newVehicle, cost: e.target.value})} required />
              <div className={styles.modalActions}>
                <button type="button" onClick={() => setShowModal(false)} className={styles.cancelBtn}>Cancel</button>
                <button type="submit" className={styles.saveBtn}>Add Vehicle</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
