import { useState } from 'react';
import { Download, Calendar, Truck, DollarSign, Activity } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import styles from './Analytics.module.css';

interface CostliestVehicle {
  id: number;
  name: string;
  cost: string;
  percent: number;
  reason: string;
  color: string;
}

export default function Analytics() {
  const [chartData, setChartData] = useState([
    { name: 'MAR', total: 0.8 },
    { name: 'APR', total: 0.95 },
    { name: 'MAY', total: 1.1 },
    { name: 'JUN', total: 1.0 },
    { name: 'JUL', total: 1.2 },
  ]);

  const [costliestVehicles, setCostliestVehicles] = useState<CostliestVehicle[]>([
    { id: 1, name: 'TRUCK-11', cost: '$12,450.00', percent: 85, reason: 'FREQUENT ENGINE OVERHAULS & TIRE REPLACEMENT', color: 'error' },
    { id: 2, name: 'MINI-03', cost: '$8,120.00', percent: 65, reason: 'HIGH FUEL CONSUMPTION IN URBAN ROUTES', color: 'warning' },
    { id: 3, name: 'VAN-05', cost: '$3,540.00', percent: 35, reason: 'ROUTINE INSPECTION AND SEASONAL FLUID CHANGE', color: 'info' },
  ]);

  const [fleetUtilization] = useState(81);
  const [operationalCost] = useState('34,070');
  const [vehicleROI] = useState(14.2);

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
            <Calendar size={16} /> LAST 30 DAYS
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
            <span className={styles.kpiValue}>{fleetUtilization}<span className={styles.kpiUnit}>%</span></span>
          </div>
          <div className={styles.progressBarBg}>
            <div className={styles.progressBarInfo} style={{ width: `${fleetUtilization}%` }}></div>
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
            <span className={styles.kpiValue}>{operationalCost}</span>
          </div>
          <div className={styles.progressBarBg}>
            <div className={styles.progressBarError} style={{ width: '60%' }}></div>
          </div>
        </div>

        <div className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <span className={styles.kpiLabel}>VEHICLE ROI</span>
            <div className={`${styles.iconWrapper} ${styles.iconWarning}`}>
              <Activity size={16} />
            </div>
          </div>
          <div className={styles.kpiValueRow}>
            <span className={styles.kpiValue}>{vehicleROI}<span className={styles.kpiUnit}>%</span></span>
          </div>
          <div className={styles.progressBarBg}>
            <div className={styles.progressBarWarning} style={{ width: `${vehicleROI * 2.5}%` }}></div>
          </div>
          <p className={styles.formula}>ROI = (Revenue - (Maintenance + Fuel)) / Acquisition Cost</p>
        </div>
      </div>

      <div className={styles.contentGrid}>
        {/* Chart Area */}
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <span className={styles.chartBadge}>TOTAL: $1.2M</span>
          </div>
          <div className={styles.chartWrapper}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F7934C" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#F7934C" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <YAxis hide />
                <Tooltip />
                <Area type="monotone" dataKey="total" stroke="#F7934C" strokeWidth={2} fillOpacity={1} fill="url(#colorTotal)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className={styles.chartFooter}>
            <span className={styles.confidenceLabel}>Confidence: High</span>
          </div>
        </div>

        {/* Top Costliest Vehicles */}
        <div className={styles.costliestCard}>
          <div className={styles.costliestHeader}>
            <h4 className={styles.cardTitle}>TOP COSTLIEST VEHICLES</h4>
          </div>

          <div className={styles.vehicleList}>
            {costliestVehicles.map((vehicle) => (
              <div key={vehicle.id} className={styles.vehicleItem}>
                <div className={styles.vehicleItemHeader}>
                  <strong className={styles.vehicleName}>{vehicle.name}</strong>
                  <span className={`${styles.vehicleCost} ${styles[vehicle.color]}`}>{vehicle.cost}</span>
                </div>
                <div className={styles.barBg}>
                  <div className={`${styles.barFill} ${styles['bg' + vehicle.color]}`} style={{ width: `${vehicle.percent}%` }}></div>
                </div>
                <p className={styles.vehicleReason}>{vehicle.reason}</p>
              </div>
            ))}
          </div>

          <button className={styles.viewLogBtn} type="button">
            VIEW DETAILED MAINTENANCE LOG
          </button>
        </div>
      </div>
    </div>
  );
}
