import { useEffect, useState } from 'react';
import { usersApi } from '../api';

/** Admin-only — mirrors GET/POST /api/v1/users */
export default function AdminUsers() {
  const [rows, setRows] = useState([]);
  const [err, setErr] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('ChangeMe@123');
  const [role, setRole] = useState('STAFF');
  const [assignUserId, setAssignUserId] = useState('');
  const [assignWhIds, setAssignWhIds] = useState('');
  const [assignMsg, setAssignMsg] = useState('');

  async function load() {
    try {
      setRows(await usersApi.list());
    } catch (e) {
      setErr(e.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function createUser(e) {
    e.preventDefault();
    setErr('');
    try {
      await usersApi.create({
        fullName,
        email,
        password,
        role,
        department: 'General',
      });
      setFullName('');
      setEmail('');
      load();
    } catch (x) {
      setErr(x.message);
    }
  }

  async function deactivate(id) {
    if (!window.confirm('Deactivate user ' + id + '?')) return;
    await usersApi.deactivate(id);
    load();
  }

  async function loadAssignments(userId) {
    setAssignUserId(String(userId));
    setAssignMsg('');
    try {
      const ids = await usersApi.getWarehouseAssignments(userId);
      setAssignWhIds(ids.join(', '));
    } catch (e) {
      setErr(e.message);
    }
  }

  async function saveAssignments(e) {
    if (e && e.preventDefault) e.preventDefault();
    setAssignMsg('');
    try {
      const ids = assignWhIds
        .split(/[\s,]+/)
        .map((s) => s.trim())
        .filter(Boolean)
        .map(Number);
      await usersApi.putWarehouseAssignments(Number(assignUserId), ids);
      setAssignMsg('Saved. Staff with assignments only see those warehouses (empty list = all).');
    } catch (x) {
      setErr(x.message);
    }
  }

  return (
    <div>
      <h2>User administration</h2>
      <div className="card">
        <h3>Create internal account</h3>
        <form onSubmit={createUser}>
          <div className="form-row">
            <input placeholder="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            <input placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <input
              placeholder="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="STAFF">STAFF</option>
              <option value="MANAGER">MANAGER</option>
              <option value="OFFICER">OFFICER</option>
              <option value="ADMIN">ADMIN</option>
            </select>
            <button type="submit">Create</button>
          </div>
        </form>
      </div>
      {err && <p className="error">{err}</p>}
      <div className="card">
        <h3>Staff warehouse assignments</h3>
        <p style={{ fontSize: '0.85rem', color: '#6c757d' }}>
          Click a user row &quot;Assign WH&quot;, then edit comma-separated warehouse IDs and save. Leave empty and save
          to clear (staff then sees all warehouses, legacy behaviour).
        </p>
        <div className="form-row">
          <input placeholder="User ID" value={assignUserId} onChange={(e) => setAssignUserId(e.target.value)} size={8} />
          <input
            placeholder="Warehouse IDs e.g. 1, 2"
            value={assignWhIds}
            onChange={(e) => setAssignWhIds(e.target.value)}
            style={{ width: '240px' }}
          />
          <button type="button" onClick={saveAssignments}>
            Save assignments
          </button>
        </div>
        {assignMsg && <p style={{ color: '#198754', fontSize: '0.9rem' }}>{assignMsg}</p>}
      </div>
      <div className="card">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Active</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.fullName}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>{u.active ? 'Yes' : 'No'}</td>
                <td>
                  {u.active && (
                    <>
                      <button type="button" className="secondary" onClick={() => loadAssignments(u.id)}>
                        Assign WH
                      </button>{' '}
                      <button type="button" className="danger" onClick={() => deactivate(u.id)}>
                        Deactivate
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
