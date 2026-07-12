import { useState } from 'react';
import { AlertTriangle, Plus, Send } from 'lucide-react';
import styles from './Trips.module.css';

interface LiveTrip {
  id: string;
  vehicle: string;
  driver: string;
  source: string;
  destination: string;
  status: 'DISPATCHED' | 'DRAFT' | 'CANCELLED';
  timeAgo: string;
  border: string;
}

export default function Trips() {
  const [source, setSource] = useState('Gandhinagar Depot');
  const [destination, setDestination] = useState('Ahmedabad Hub');
  const [selectedVehicle, setSelectedVehicle] = useState('VAN-05 - 500 kg capacity');
  const [selectedDriver, setSelectedDriver] = useState('Alex');
  const [cargoWeight, setCargoWeight] = useState('700');
  const [plannedDistance, setPlannedDistance] = useState('38');

  const vehicleCapacity = 500; // Will come from API
  const cargoNum = Number(cargoWeight) || 0;
  const isOverweight = cargoNum > vehicleCapacity;
  const overweightBy = cargoNum - vehicleCapacity;

  const [liveTrips, setLiveTrips] = useState<LiveTrip[]>([
    { id: 'TR001', vehicle: 'VAN-05', driver: 'ALEX', source: 'Gandhinagar Depot', destination: 'Ahmedabad Hub', status: 'DISPATCHED', timeAgo: '45 min ago', border: 'Info' },
    { id: 'TR004', vehicle: 'TRUCK-04', driver: 'SURESH', source: 'Vatva Industrial Area', destination: 'Sanand Warehouse', status: 'DRAFT', timeAgo: 'Awaiting driver', border: '' },
    { id: 'TR006', vehicle: 'Unassigned', driver: '', source: 'Mansa', destination: 'Kalol Depot', status: 'CANCELLED', timeAgo: 'Vehicle went to shop', border: 'Error' },
  ]);

  const handleDispatch = () => {
    if (isOverweight) return;
    // TODO: API call to create trip
    alert('Trip dispatched successfully!');
  };

  const handleCancel = () => {
    setSource('');
    setDestination('');
    setCargoWeight('');
    setPlannedDistance('');
  };

  return (
    <div className={styles.pageContainer}>
      <div className={styles.contentGrid}>
        
        {/* Left Pane - Create Trip Form */}
        <div className={styles.formPane}>
          <div className={styles.lifecycle}>
            <h4 className={styles.lifecycleTitle}>TRIP LIFECYCLE</h4>
            <div className={styles.stepper}>
              <div className={`${styles.step} ${styles.stepActive}`}>
                <div className={styles.stepDot}></div>
                <span>Draft</span>
              </div>
              <div className={`${styles.step} ${styles.stepCurrent}`}>
                <div className={styles.stepDot}></div>
                <span>Dispatched</span>
              </div>
              <div className={styles.step}>
                <div className={styles.stepDot}></div>
                <span>Completed</span>
              </div>
              <div className={styles.step}>
                <div className={styles.stepDot}></div>
                <span>Cancelled</span>
              </div>
              <div className={styles.stepLine}></div>
            </div>
          </div>

          <div className={styles.formHeader}>
            <h2 className={styles.formTitle}>Create Trip</h2>
            <span className={styles.tripId}>#DISP-2023-009</span>
          </div>

          <form className={styles.tripForm} onSubmit={(e) => { e.preventDefault(); handleDispatch(); }}>
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label>SOURCE</label>
                <input type="text" value={source} onChange={(e) => setSource(e.target.value)} />
              </div>
              <div className={styles.formGroup}>
                <label>DESTINATION</label>
                <input type="text" value={destination} onChange={(e) => setDestination(e.target.value)} />
              </div>
            </div>

            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label>VEHICLE (AVAILABLE ONLY)</label>
                <select value={selectedVehicle} onChange={(e) => setSelectedVehicle(e.target.value)}>
                  <option>VAN-05 - 500 kg capacity</option>
                  <option>TRUCK-11 - 5 Ton capacity</option>
                  <option>MINI-03 - 1 Ton capacity</option>
                </select>
              </div>
              <div className={styles.formGroup}>
                <label>DRIVER (AVAILABLE ONLY)</label>
                <select value={selectedDriver} onChange={(e) => setSelectedDriver(e.target.value)}>
                  <option>Alex</option>
                  <option>Priya</option>
                </select>
              </div>
            </div>

            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label>CARGO WEIGHT (KG)</label>
                <input type="number" value={cargoWeight} onChange={(e) => setCargoWeight(e.target.value)} />
              </div>
              <div className={styles.formGroup}>
                <label>PLANNED DISTANCE (KM)</label>
                <input type="number" value={plannedDistance} onChange={(e) => setPlannedDistance(e.target.value)} />
              </div>
            </div>

            {isOverweight && (
              <div className={styles.errorBox}>
                <AlertTriangle className={styles.errorIcon} size={20} />
                <div>
                  <strong>Dispatch Blocked</strong>
                  <p>Vehicle Capacity: {vehicleCapacity} kg</p>
                  <p>Cargo Weight: {cargoNum} kg</p>
                  <p className={styles.errorHighlight}>Capacity exceeded by {overweightBy} kg</p>
                </div>
              </div>
            )}

            <div className={styles.formActions}>
              <button
                type="submit"
                className={isOverweight ? styles.dispatchBtnDisabled : styles.dispatchBtn}
                disabled={isOverweight}
              >
                <Send size={18} /> {isOverweight ? 'DISPATCH (DISABLED)' : 'DISPATCH'}
              </button>
              <button type="button" className={styles.cancelBtn} onClick={handleCancel}>
                CANCEL
              </button>
            </div>
          </form>

          <p className={styles.formFooterNote}>
            On Complete: odometer → fuel log → expenses → Vehicle & Driver Available
          </p>
        </div>

        {/* Right Pane - Live Board */}
        <div className={styles.boardPane}>
          <div className={styles.boardHeader}>
            <h3 className={styles.boardTitle}>LIVE BOARD</h3>
            <div className={styles.liveIndicator}>
              <span className={styles.liveDot}></span>
              LIVE SYNCING
            </div>
          </div>

          <div className={styles.boardList}>
            {liveTrips.map((trip) => (
              <div key={trip.id} className={`${styles.tripCard} ${trip.border === 'Info' ? styles.borderInfo : trip.border === 'Error' ? styles.borderError : ''}`}>
                <div className={styles.tripCardHeader}>
                  <div>
                    <strong>{trip.id}</strong>
                    <span className={styles.tripCardSub}>{trip.vehicle} {trip.driver ? `/ ${trip.driver}` : ''}</span>
                  </div>
                  <span className={styles.timeAgo}>{trip.timeAgo}</span>
                </div>
                <div className={styles.route}>
                  {trip.source} <span>→</span> {trip.destination}
                </div>
                <span className={`${styles.badge} ${trip.status === 'DISPATCHED' ? styles.badgeInfo : trip.status === 'CANCELLED' ? styles.badgeError : styles.badgeNeutral}`}>
                  {trip.status}
                </span>
              </div>
            ))}

            <button className={styles.scheduleBtn} type="button">
              <Plus size={20} />
              SCHEDULE NEW JOURNEY
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
