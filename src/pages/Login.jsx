import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Login() {
  const { user, login } = useAuth();
  const [email, setEmail] = useState('admin@stockpro.local');
  const [password, setPassword] = useState('Admin@123');
  const [err, setErr] = useState('');

  if (user) return <Navigate to="/" replace />;

  async function onSubmit(e) {
    e.preventDefault();
    setErr('');
    try {
      await login(email, password);
      window.location.href = '/';
    } catch (x) {
      setErr(x.message);
    }
  }

  return (
    <div style={{ maxWidth: 400, margin: '4rem auto', padding: '2rem' }} className="card">
      <h2>StockPro Login</h2>
      <p style={{ fontSize: '0.9rem', color: '#6c757d' }}>
        Default admin (after first backend run): <code>admin@stockpro.local</code> /{' '}
        <code>Admin@123</code>
      </p>
      <form onSubmit={onSubmit}>
        <div className="form-row">
          <label>
            Email
            <br />
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
          </label>
        </div>
        <div className="form-row">
          <label>
            Password
            <br />
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              required
            />
          </label>
        </div>
        {err && <p className="error">{err}</p>}
        <button type="submit">Sign in</button>
      </form>
    </div>
  );
}
