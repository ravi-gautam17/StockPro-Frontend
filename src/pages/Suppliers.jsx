import { useEffect, useState } from 'react';
import { suppliersApi } from '../api';

export default function Suppliers() {
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState('');
  const [err, setErr] = useState('');

  async function load() {
    try {
      setRows(await suppliersApi.list({ q: q || undefined }));
    } catch (e) {
      setErr(e.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div>
      <h2>Suppliers</h2>
      <p className="card" style={{ fontSize: '0.9rem' }}>
        Purchase Officer domain — create/update/deactivate via Swagger (`POST/PUT /api/v1/suppliers`) until UI forms
        are expanded.
      </p>
      <div className="form-row">
        <input placeholder="Search name" value={q} onChange={(e) => setQ(e.target.value)} />
        <button type="button" onClick={load}>
          Search
        </button>
      </div>
      {err && <p className="error">{err}</p>}
      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>City</th>
              <th>Country</th>
              <th>Active</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td>{s.city}</td>
                <td>{s.country}</td>
                <td>{s.active ? 'Yes' : 'No'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
