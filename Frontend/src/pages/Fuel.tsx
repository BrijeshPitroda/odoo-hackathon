import { useState } from 'react';
import { Fuel as FuelIcon, Receipt, TrendingDown, BarChart2, ClipboardList } from 'lucide-react';
import styles from './Fuel.module.css';

export default function Fuel() {
  const [fuelLogs, setFuelLogs] = useState([
    { id: 1, vehicle: 'VAN-05', date: '05 Jul 2026', liters: '42 L', cost: '3,150.00' },
    { id: 2, vehicle: 'TRUCK-11', date: '06 Jul 2026', liters: '110 L', cost: '8,400.00' },
    { id: 3, vehicle: 'MINI-08', date: '06 Jul 2026', liters: '28 L', cost: '2,050.00' },
  ]);

  const [otherExpenses, setOtherExpenses] = useState([
    { id: 1, trip: 'TR001', vehicle: 'VAN-05', toll: '120.00', other: '0.00', maint: '0.00', status: 'AVAILABLE' },
    { id: 2, trip: 'TR002', vehicle: 'TRX-12', toll: '340.00', other: '150.00', maint: '18,000.00', status: 'COMPLETED' },
  ]);

  const [showFuelModal, setShowFuelModal] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  
  const [newFuel, setNewFuel] = useState({ vehicle: 'VAN-05', date: '', liters: '', cost: '' });
  const [newExpense, setNewExpense] = useState({ trip: '', vehicle: 'VAN-05', toll: '', other: '', status: 'AVAILABLE' });

  const handleAddFuel = (e: React.FormEvent) => {
    e.preventDefault();
    setFuelLogs([...fuelLogs, { id: fuelLogs.length + 1, ...newFuel, liters: newFuel.liters + ' L' }]);
    setShowFuelModal(false);
    setNewFuel({ vehicle: 'VAN-05', date: '', liters: '', cost: '' });
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    setOtherExpenses([...otherExpenses, { id: otherExpenses.length + 1, ...newExpense, maint: '0.00' }]);
    setShowExpenseModal(false);
    setNewExpense({ trip: '', vehicle: 'VAN-05', toll: '', other: '', status: 'AVAILABLE' });
  };

  return (
    <div className={styles.pageContainer}>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.pageTitle}>FUEL LOGS</h1>
          <p className={styles.pageSubtitle}>Real-time consumption tracking across active units.</p>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.actionBtn} onClick={() => setShowFuelModal(true)}>
            <FuelIcon size={18} /> + Log Fuel
          </button>
          <button className={`${styles.actionBtn} ${styles.actionBtnSecondary}`} onClick={() => setShowExpenseModal(true)}>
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
                <td className={styles.vehicleCol}>{log.vehicle}</td>
                <td>{log.date}</td>
                <td>{log.liters}</td>
                <td className={styles.costCol}>{log.cost}</td>
              </tr>
            ))}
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
              <th>STATUS</th>
            </tr>
          </thead>
          <tbody>
            {otherExpenses.map((exp) => (
              <tr key={exp.id}>
                <td className={styles.tripCol}>{exp.trip}</td>
                <td className={styles.vehicleCol}>{exp.vehicle}</td>
                <td>{exp.toll}</td>
                <td>{exp.other}</td>
                <td className={exp.maint !== '0.00' ? styles.costColError : ''}>{exp.maint}</td>
                <td>
                  <span className={`${styles.badge} ${styles[exp.status.replace(' ', '')]}`}>
                    {exp.status}
                  </span>
                </td>
              </tr>
            ))}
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
            34,070<span className={styles.decimals}>.00</span>
          </div>
        </div>
      </div>

      {showFuelModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <h3>Log Fuel</h3>
            <form onSubmit={handleAddFuel} className={styles.modalForm}>
              <select value={newFuel.vehicle} onChange={e => setNewFuel({...newFuel, vehicle: e.target.value})}>
                <option>VAN-05</option>
                <option>TRUCK-11</option>
                <option>MINI-08</option>
              </select>
              <input type="text" placeholder="Date (e.g. 05 Jul 2026)" value={newFuel.date} onChange={e => setNewFuel({...newFuel, date: e.target.value})} required />
              <input type="number" placeholder="Liters" value={newFuel.liters} onChange={e => setNewFuel({...newFuel, liters: e.target.value})} required />
              <input type="text" placeholder="Cost ($)" value={newFuel.cost} onChange={e => setNewFuel({...newFuel, cost: e.target.value})} required />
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
            <form onSubmit={handleAddExpense} className={styles.modalForm}>
              <input type="text" placeholder="Trip ID (e.g. TR003)" value={newExpense.trip} onChange={e => setNewExpense({...newExpense, trip: e.target.value})} required />
              <select value={newExpense.vehicle} onChange={e => setNewExpense({...newExpense, vehicle: e.target.value})}>
                <option>VAN-05</option>
                <option>TRX-12</option>
              </select>
              <input type="number" placeholder="Toll ($)" value={newExpense.toll} onChange={e => setNewExpense({...newExpense, toll: e.target.value})} required />
              <input type="number" placeholder="Other ($)" value={newExpense.other} onChange={e => setNewExpense({...newExpense, other: e.target.value})} required />
              <select value={newExpense.status} onChange={e => setNewExpense({...newExpense, status: e.target.value})}>
                <option>AVAILABLE</option>
                <option>COMPLETED</option>
              </select>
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
