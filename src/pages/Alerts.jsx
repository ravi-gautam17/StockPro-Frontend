import { useEffect, useState } from 'react';
import { alertsApi } from '../api';

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [err, setErr] = useState('');

  async function load() {
    try {
      setAlerts(await alertsApi.mine());
    } catch (e) {
      setErr(e.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function ack(id) {
    await alertsApi.ack(id);
    load();
  }

  return (
    <div>
      <h2>My alerts</h2>
      {err && <p className="error">{err}</p>}
      <div className="card">
        {alerts.length === 0 && <p>No alerts.</p>}
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {alerts.map((a) => (
            <li key={a.id} style={{ borderBottom: '1px solid #eee', padding: '0.75rem 0' }}>
              <strong>{a.title}</strong>{' '}
              <span className="tag">{a.severity}</span>
              <div style={{ fontSize: '0.9rem', color: '#495057' }}>{a.message}</div>
              {!a.acknowledged && (
                <button type="button" className="secondary" style={{ marginTop: '0.35rem' }} onClick={() => ack(a.id)}>
                  Acknowledge
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
