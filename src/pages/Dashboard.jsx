import { useEffect, useState } from 'react';
import { useAuth } from '../AuthContext';
import { reportsApi } from '../api';

export default function Dashboard() {
  const { user } = useAuth();
  const [valuation, setValuation] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (user?.role === 'MANAGER' || user?.role === 'ADMIN') {
      reportsApi
        .valuation()
        .then((r) => setValuation(r.totalStockValue))
        .catch((e) => setErr(e.message));
    }
  }, [user]);

  return (
    <div>
      <h2>Dashboard</h2>
      <p>
        Monolithic StockPro: all domains run in one Spring Boot process; this UI calls REST under{' '}
        <code>/api/v1</code>.
      </p>
      {(user?.role === 'MANAGER' || user?.role === 'ADMIN') && (
        <div className="card">
          <h3>Inventory valuation</h3>
          {err && <p className="error">{err}</p>}
          {valuation != null && (
            <p style={{ fontSize: '1.5rem', fontWeight: 600 }}>
              {Number(valuation).toLocaleString(undefined, { style: 'currency', currency: 'USD' })}
            </p>
          )}
        </div>
      )}
      <div className="card">
        <h3>Role: {user?.role}</h3>
        <ul>
          <li>
            <strong>STAFF</strong> — stock movements, GRN receipts
          </li>
          <li>
            <strong>OFFICER</strong> — suppliers, PO draft/submit
          </li>
          <li>
            <strong>MANAGER</strong> — products, PO approval, reports
          </li>
          <li>
            <strong>ADMIN</strong> — users, warehouses, audit
          </li>
        </ul>
      </div>
    </div>
  );
}
