import { useState, useEffect } from 'react';
import { AlertTriangle, Plus, Send } from 'lucide-react';
import { apiFetch, fetchAllPages } from '../services/api';
import styles from './Trips.module.css';

interface Vehicle {
  id: number;
  name: string;
  vehicle_type: string;
  status: string;
}

interface Trip {
  id: number;
  vehicle: number;
  vehicle_name: string;
  origin: string;
  destination: string;
  status: string;
  start_date: string;
}

export default function Trips() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [liveTrips, setLiveTrips] = useState<Trip[]>([]);
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(true);

  const availableVehicles = vehicles.filter((v) => v.status === 'Available');

  const fetchData = async () => {
    try {
      const [vehicleData, tripData] = await Promise.all([
        fetchAllPages<Vehicle>('/api/fleet/vehicles/'),
        fetchAllPages<Trip>('/api/fleet/trips/'),
      ]);
      setVehicles(vehicleData);
      setLiveTrips(tripData);
      const available = vehicleData.filter((v) => v.status === 'Available');
      if (available.length > 0) {
        setSelectedVehicleId(available[0].id.toString());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDispatch = async () => {
    if (!source || !destination || !selectedVehicleId) {
      setErrorMsg('Please fill source, destination, and select a vehicle.');
      return;
    }
    setErrorMsg('');
    try {
      await apiFetch('/api/fleet/trips/', {
        method: 'POST',
        body: JSON.stringify({
          vehicle: parseInt(selectedVehicleId),
          origin: source,
          destination,
          start_date: new Date().toISOString(),
          status: 'In Progress',
        }),
      });
      setSource('');
      setDestination('');
      fetchData();
    } catch (e) {
      setErrorMsg(String(e));
    }
  };

  const handleCancel = () => {
    setSource('');
    setDestination('');
    setErrorMsg('');
  };

  if (loading) {
    return <div className={styles.pageContainer}>Loading trips...</div>;
  }

  return (
    <div className={styles.pageContainer}>
      <div className={styles.contentGrid}>
        <div className={styles.formPane}>
          <div className={styles.lifecycle}>
            <h4 className={styles.lifecycleTitle}>TRIP LIFECYCLE</h4>
            <div className={styles.stepper}>
              <div className={`${styles.step} ${styles.stepActive}`}>
                <div className={styles.stepDot}></div>
                <span>Scheduled</span>
              </div>
              <div className={`${styles.step} ${styles.stepCurrent}`}>
                <div className={styles.stepDot}></div>
                <span>In Progress</span>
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
            <span className={styles.tripId}>#DISP-{new Date().getFullYear()}</span>
          </div>

          {errorMsg && (
            <div className={styles.errorBox}>
              <AlertTriangle className={styles.errorIcon} size={20} />
              <div>
                <strong>Dispatch Error</strong>
                <p>{errorMsg}</p>
              </div>
            </div>
          )}

          <form className={styles.tripForm} onSubmit={(e) => { e.preventDefault(); handleDispatch(); }}>
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label>SOURCE</label>
                <input type="text" value={source} onChange={(e) => setSource(e.target.value)} required />
              </div>
              <div className={styles.formGroup}>
                <label>DESTINATION</label>
                <input type="text" value={destination} onChange={(e) => setDestination(e.target.value)} required />
              </div>
            </div>

            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label>VEHICLE (AVAILABLE ONLY)</label>
                <select
                  value={selectedVehicleId}
                  onChange={(e) => setSelectedVehicleId(e.target.value)}
                  required
                >
                  {availableVehicles.length === 0 && (
                    <option value="">No available vehicles</option>
                  )}
                  {availableVehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} - {v.vehicle_type || 'Vehicle'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className={styles.formActions}>
              <button
                type="submit"
                className={availableVehicles.length === 0 ? styles.dispatchBtnDisabled : styles.dispatchBtn}
                disabled={availableVehicles.length === 0}
              >
                <Send size={18} /> DISPATCH
              </button>
              <button type="button" className={styles.cancelBtn} onClick={handleCancel}>
                CANCEL
              </button>
            </div>
          </form>

          <p className={styles.formFooterNote}>
            On Complete: vehicle returns to Available status
          </p>
        </div>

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
              <div
                key={trip.id}
                className={`${styles.tripCard} ${
                  trip.status === 'Cancelled'
                    ? styles.borderError
                    : trip.status === 'In Progress'
                      ? styles.borderInfo
                      : ''
                }`}
              >
                <div className={styles.tripCardHeader}>
                  <div>
                    <strong>TR-{trip.id}</strong>
                    <span className={styles.tripCardSub}>{trip.vehicle_name}</span>
                  </div>
                  <span className={styles.timeAgo}>
                    {new Date(trip.start_date).toLocaleDateString()}
                  </span>
                </div>
                <div className={styles.route}>
                  {trip.origin} <span>→</span> {trip.destination}
                </div>
                <span
                  className={`${styles.badge} ${
                    trip.status === 'In Progress'
                      ? styles.badgeInfo
                      : trip.status === 'Cancelled'
                        ? styles.badgeError
                        : styles.badgeNeutral
                  }`}
                >
                  {trip.status.toUpperCase()}
                </span>
              </div>
            ))}

            {liveTrips.length === 0 && (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center' }}>No trips scheduled yet.</p>
            )}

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
