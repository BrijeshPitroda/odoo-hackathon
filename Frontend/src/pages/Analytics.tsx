import { useState, useEffect } from 'react';
import { Download, Calendar, Truck, DollarSign, Activity } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { apiFetch, fetchAllPages } from '../services/api';
import styles from './Analytics.module.css';

interface FleetSummary {
  fleet_utilization_percent: number;
  operational_cost: {
    total: string;
    fuel: string;
    maintenance: string;
    toll: string;
    other: string;
  };
}

interface Vehicle {
  id: number;
  name: string;
  total_operational_cost: string;
}

export default function Analytics() {
  const [summary, setSummary] = useState<FleetSummary | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch<FleetSummary>('/api/fleet/summary/'),
      fetchAllPages<Vehicle>('/api/fleet/vehicles/'),
    ])
      .then(([summaryData, vehicleData]) => {
        setSummary(summaryData);
        setVehicles(
          [...vehicleData].sort(
            (a, b) => parseFloat(b.total_operational_cost) - parseFloat(a.total_operational_cost),
          ),
        );
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const totalCost = parseFloat(summary?.operational_cost.total || '0');
  const maxVehicleCost = Math.max(...vehicles.map((v) => parseFloat(v.total_operational_cost || '0')), 1);

  const chartData = [
    { name: 'FUEL', total: parseFloat(summary?.operational_cost.fuel || '0') / 1000 },
    { name: 'MAINT', total: parseFloat(summary?.operational_cost.maintenance || '0') / 1000 },
    { name: 'TOLL', total: parseFloat(summary?.operational_cost.toll || '0') / 1000 },
    { name: 'OTHER', total: parseFloat(summary?.operational_cost.other || '0') / 1000 },
  ];

  const costliestVehicles = vehicles.slice(0, 3).map((v, i) => ({
    id: v.id,
    name: v.name,
    cost: `$${parseFloat(v.total_operational_cost || '0').toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
    percent: Math.round((parseFloat(v.total_operational_cost || '0') / maxVehicleCost) * 100),
    reason: i === 0 ? 'HIGHEST OPERATIONAL OVERHEAD' : 'ACTIVE FLEET UNIT',
    color: i === 0 ? 'error' : i === 1 ? 'warning' : 'info',
  }));

  if (loading) {
    return <div className={styles.pageContainer}>Loading analytics...</div>;
  }

  return (
    <div className={styles.pageContainer}>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.pageTitle}>Analytics</h1>
          <p className={styles.pageSubtitle}>Operational performance and financial overhead metrics.</p>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.actionBtnOutline} type="button">
            <Download size={16} /> EXPORT REPORT
          </button>
          <button className={styles.actionBtnSolid} type="button">
            <Calendar size={16} /> LIVE DATA
          </button>
        </div>
      </div>

      <div className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <span className={styles.kpiLabel}>FLEET UTILIZATION</span>
            <div className={`${styles.iconWrapper} ${styles.iconInfo}`}>
              <Truck size={16} />
            </div>
          </div>
          <div className={styles.kpiValueRow}>
            <span className={styles.kpiValue}>
              {summary?.fleet_utilization_percent ?? 0}
              <span className={styles.kpiUnit}>%</span>
            </span>
          </div>
          <div className={styles.progressBarBg}>
            <div
              className={styles.progressBarInfo}
              style={{ width: `${summary?.fleet_utilization_percent ?? 0}%` }}
            />
          </div>
        </div>

        <div className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <span className={styles.kpiLabel}>OPERATIONAL COST</span>
            <div className={`${styles.iconWrapper} ${styles.iconError}`}>
              <DollarSign size={16} />
            </div>
          </div>
          <div className={styles.kpiValueRow}>
            <span className={styles.kpiUnit}>$</span>
            <span className={styles.kpiValue}>
              {totalCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </span>
          </div>
          <div className={styles.progressBarBg}>
            <div className={styles.progressBarError} style={{ width: '60%' }}></div>
          </div>
        </div>

        <div className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <span className={styles.kpiLabel}>ACTIVE UNITS</span>
            <div className={`${styles.iconWrapper} ${styles.iconSuccess}`}>
              <Activity size={16} />
            </div>
          </div>
          <div className={styles.kpiValueRow}>
            <span className={styles.kpiValue}>{vehicles.length}</span>
          </div>
          <div className={styles.progressBarBg}>
            <div className={styles.progressBarSuccess} style={{ width: '75%' }}></div>
          </div>
        </div>
      </div>

      <div className={styles.contentGrid}>
        <div className={styles.chartCard}>
          <h3 className={styles.sectionTitle}>Cost Breakdown (in $K)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={chartData}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="total" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className={styles.costliestCard}>
          <h3 className={styles.sectionTitle}>Costliest Vehicles</h3>
          {costliestVehicles.map((vehicle) => (
            <div key={vehicle.id} className={styles.costliestItem}>
              <div className={styles.costliestHeader}>
                <span className={styles.costliestName}>{vehicle.name}</span>
                <span className={styles.costliestCost}>{vehicle.cost}</span>
              </div>
              <div className={styles.progressBarBg}>
                <div
                  className={`${styles.progressBar} ${styles[vehicle.color]}`}
                  style={{ width: `${vehicle.percent}%` }}
                />
              </div>
              <p className={styles.costliestReason}>{vehicle.reason}</p>
            </div>
          ))}
          {costliestVehicles.length === 0 && (
            <p style={{ color: 'var(--text-muted)' }}>No vehicle cost data yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
