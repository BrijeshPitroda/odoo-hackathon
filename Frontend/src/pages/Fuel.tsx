import { useState, useEffect } from 'react';
import { Fuel as FuelIcon, Receipt, TrendingDown, BarChart2, ClipboardList } from 'lucide-react';
import styles from './Fuel.module.css';

interface Vehicle {
  id: number;
  name: string;
}

interface FuelLog {
  id: number;
  vehicle: number;
  vehicle_name: string;
  date: string;
  liters: string;
  cost: string;
}

interface Expense {
  id: number;
  trip: number | null;
  vehicle: number;
  vehicle_name: string;
  toll: string;
  other: string;
  maintenance_log: number | null;
  created_at: string;
}

export default function Fuel() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [fuelLogs, setFuelLogs] = useState<FuelLog[]>([]);
  const [otherExpenses, setOtherExpenses] = useState<Expense[]>([]);

  const [showFuelModal, setShowFuelModal] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  
  const [newFuel, setNewFuel] = useState({ vehicle: '', date: '', liters: '', cost: '' });
  const [newExpense, setNewExpense] = useState({ vehicle: '', toll: '', other: '' });
  
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchVehicles();
    fetchFuelLogs();
    fetchExpenses();
  }, []);

  const fetchVehicles = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/fleet/vehicles/');
      if (res.ok) {
        const data = await res.json();
        setVehicles(data);
        if (data.length > 0) {
          setNewFuel((prev) => ({ ...prev, vehicle: data[0].id.toString() }));
          setNewExpense((prev) => ({ ...prev, vehicle: data[0].id.toString() }));
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchFuelLogs = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/operations/fuel/');
      if (res.ok) {
        setFuelLogs(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchExpenses = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/operations/expenses/');
      if (res.ok) {
        setOtherExpenses(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddFuel = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const res = await fetch('http://localhost:8000/api/operations/fuel/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vehicle: parseInt(newFuel.vehicle),
          date: newFuel.date,
          liters: parseFloat(newFuel.liters).toFixed(2),
          cost: parseFloat(newFuel.cost).toFixed(2),
        }),
      });
      if (res.ok) {
        fetchFuelLogs();
        setShowFuelModal(false);
        setNewFuel({ ...newFuel, date: '', liters: '', cost: '' });
      } else {
        setErrorMsg(JSON.stringify(await res.json()));
      }
    } catch (e) {
      setErrorMsg('Network error');
    }
  };

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const res = await fetch('http://localhost:8000/api/operations/expenses/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vehicle: parseInt(newExpense.vehicle),
          trip: null, // Add trip selector later if needed
          toll: parseFloat(newExpense.toll || '0').toFixed(2),
          other: parseFloat(newExpense.other || '0').toFixed(2),
        }),
      });
      if (res.ok) {
        fetchExpenses();
        setShowExpenseModal(false);
        setNewExpense({ ...newExpense, toll: '', other: '' });
      } else {
        setErrorMsg(JSON.stringify(await res.json()));
      }
    } catch (e) {
      setErrorMsg('Network error');
    }
  };

  // Calculate total operational cost (front-end sum for demo)
  const totalFuel = fuelLogs.reduce((acc, log) => acc + parseFloat(log.cost), 0);
  const totalToll = otherExpenses.reduce((acc, exp) => acc + parseFloat(exp.toll), 0);
  const totalOther = otherExpenses.reduce((acc, exp) => acc + parseFloat(exp.other), 0);
  // Total operational cost
  const totalCost = totalFuel + totalToll + totalOther;

  return (
    <div className={styles.pageContainer}>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.pageTitle}>FUEL LOGS</h1>
          <p className={styles.pageSubtitle}>Real-time consumption tracking across active units.</p>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.actionBtn} onClick={() => { setShowFuelModal(true); setErrorMsg(''); }}>
            <FuelIcon size={18} /> + Log Fuel
          </button>
          <button className={`${styles.actionBtn} ${styles.actionBtnSecondary}`} onClick={() => { setShowExpenseModal(true); setErrorMsg(''); }}>
            <Receipt size={18} /> + Add Expense
          </button>
        </div>
      </div>

      <div className={styles.tableCard}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>VEHICLE</th>
              <th>DATE</th>
              <th>LITERS</th>
              <th>FUEL COST ($)</th>
            </tr>
          </thead>
          <tbody>
            {fuelLogs.map((log) => (
              <tr key={log.id}>
                <td className={styles.vehicleCol}>{log.vehicle_name || log.vehicle}</td>
                <td>{log.date}</td>
                <td>{log.liters} L</td>
                <td className={styles.costCol}>${log.cost}</td>
              </tr>
            ))}
            {fuelLogs.length === 0 && (
              <tr><td colSpan={4} style={{ textAlign: 'center', padding: '1rem' }}>No fuel records found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <h2 className={styles.sectionTitle}>OTHER EXPENSES (TOLL / MISC)</h2>
      
      <div className={styles.tableCard}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>TRIP</th>
              <th>VEHICLE</th>
              <th>TOLL ($)</th>
              <th>OTHER ($)</th>
              <th>MAINT. (LINKED)</th>
            </tr>
          </thead>
          <tbody>
            {otherExpenses.map((exp) => (
              <tr key={exp.id}>
                <td className={styles.tripCol}>{exp.trip || 'N/A'}</td>
                <td className={styles.vehicleCol}>{exp.vehicle_name || exp.vehicle}</td>
                <td>${exp.toll}</td>
                <td>${exp.other}</td>
                <td>{exp.maintenance_log ? 'Yes' : 'No'}</td>
              </tr>
            ))}
            {otherExpenses.length === 0 && (
              <tr><td colSpan={5} style={{ textAlign: 'center', padding: '1rem' }}>No expense records found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <span className={styles.kpiLabel}>FUEL VARIANCE</span>
          </div>
          <div className={styles.kpiValueRow}>
            <span className={styles.kpiValue}>-4.2%</span>
            <TrendingDown size={24} className={styles.kpiIconSuccess} />
          </div>
        </div>

        <div className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <span className={styles.kpiLabel}>AVG COST / MILE</span>
          </div>
          <div className={styles.kpiValueRow}>
            <span className={styles.kpiValue}>$0.84</span>
            <BarChart2 size={24} className={styles.kpiIconNeutral} />
          </div>
        </div>

        <div className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <span className={styles.kpiLabel}>PENDING INVOICES</span>
          </div>
          <div className={styles.kpiValueRow}>
            <span className={styles.kpiValue}>14</span>
            <ClipboardList size={24} className={styles.kpiIconWarning} />
          </div>
        </div>
      </div>

      <div className={styles.totalCostFooter}>
        <div className={styles.footerInfo}>
          <h4 className={styles.footerTitle}>TOTAL OPERATIONAL COST (AUTO)</h4>
          <span className={styles.footerSub}>COMPUTED: FUEL COSTS + MAINTENANCE + TOLLS</span>
        </div>
        
        <div className={styles.footerRight}>
          <div className={styles.cycleInfo}>
            <span className={styles.cycleLabel}>CYCLE DATE:</span>
            <span className={styles.cycleValue}>01-31 JUL</span>
          </div>
          <div className={styles.totalValue}>
            <span className={styles.currency}>$</span>
            {totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>
      </div>

      {showFuelModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <h3>Log Fuel</h3>
            {errorMsg && <p style={{ color: 'red', fontSize: '0.8rem' }}>{errorMsg}</p>}
            <form onSubmit={handleAddFuel} className={styles.modalForm}>
              <select value={newFuel.vehicle} onChange={e => setNewFuel({...newFuel, vehicle: e.target.value})} required>
                {vehicles.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
              </select>
              <input type="date" value={newFuel.date} onChange={e => setNewFuel({...newFuel, date: e.target.value})} required />
              <input type="number" step="0.01" placeholder="Liters" value={newFuel.liters} onChange={e => setNewFuel({...newFuel, liters: e.target.value})} required />
              <input type="number" step="0.01" placeholder="Cost ($)" value={newFuel.cost} onChange={e => setNewFuel({...newFuel, cost: e.target.value})} required />
              <div className={styles.modalActions}>
                <button type="button" onClick={() => setShowFuelModal(false)} className={styles.cancelBtn}>Cancel</button>
                <button type="submit" className={styles.saveBtn}>Log Fuel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showExpenseModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <h3>Add Expense</h3>
            {errorMsg && <p style={{ color: 'red', fontSize: '0.8rem' }}>{errorMsg}</p>}
            <form onSubmit={handleAddExpense} className={styles.modalForm}>
              <select value={newExpense.vehicle} onChange={e => setNewExpense({...newExpense, vehicle: e.target.value})} required>
                {vehicles.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
              </select>
              <input type="number" step="0.01" placeholder="Toll ($)" value={newExpense.toll} onChange={e => setNewExpense({...newExpense, toll: e.target.value})} required />
              <input type="number" step="0.01" placeholder="Other ($)" value={newExpense.other} onChange={e => setNewExpense({...newExpense, other: e.target.value})} required />
              <div className={styles.modalActions}>
                <button type="button" onClick={() => setShowExpenseModal(false)} className={styles.cancelBtn}>Cancel</button>
                <button type="submit" className={styles.saveBtn}>Add Expense</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
