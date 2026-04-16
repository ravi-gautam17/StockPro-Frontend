import { Routes, Route, Navigate, NavLink } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Warehouses from './pages/Warehouses';
import PurchaseOrders from './pages/PurchaseOrders';
import Alerts from './pages/Alerts.jsx';
import Suppliers from './pages/Suppliers';
import StockOps from "./pages/StockOps.jsx";
import AdminUsers from './pages/AdminUsers.jsx';

/**
 * App shell: sidebar navigation + role-aware routes.
 * Flow: Login → JWT in localStorage → all /api/v1 calls attach Bearer token.
 */
function Shell({ children }) {
  const { user, logout } = useAuth();
  if (!user) return children;

  const canStock = ['STAFF', 'MANAGER', 'ADMIN'].includes(user.role);
  const isAdmin = user.role === 'ADMIN';

  return (
    <div className="layout">
      <nav className="sidebar">
        <h1>StockPro</h1>
        <NavLink to="/" end>
          Dashboard
        </NavLink>
        <NavLink to="/products">Products</NavLink>
        <NavLink to="/warehouses">Warehouses &amp; Stock</NavLink>
        {canStock && <NavLink to="/stock">Stock movements</NavLink>}
        <NavLink to="/suppliers">Suppliers</NavLink>
        <NavLink to="/purchase-orders">Purchase Orders</NavLink>
        <NavLink to="/alerts">Alerts</NavLink>
        {isAdmin && <NavLink to="/admin/users">Admin · Users</NavLink>}
        <div style={{ marginTop: '1.5rem', padding: '0 1rem', fontSize: '0.8rem' }}>
          {user.fullName}
          <br />
          <span className="tag">{user.role}</span>
          <br />
          <button type="button" className="secondary" style={{ marginTop: '0.5rem' }} onClick={logout}>
            Log out
          </button>
        </div>
      </nav>
      <main>{children}</main>
    </div>
  );
}

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p>Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  return <Shell>{children}</Shell>;
}

function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p>Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'ADMIN') return <Navigate to="/" replace />;
  return <Shell>{children}</Shell>;
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/products"
          element={
            <PrivateRoute>
              <Products />
            </PrivateRoute>
          }
        />
        <Route
          path="/warehouses"
          element={
            <PrivateRoute>
              <Warehouses />
            </PrivateRoute>
          }
        />
        <Route
          path="/stock"
          element={
            <PrivateRoute>
              <StockOps />
            </PrivateRoute>
          }
        />
        <Route
          path="/suppliers"
          element={
            <PrivateRoute>
              <Suppliers />
            </PrivateRoute>
          }
        />
        <Route
          path="/purchase-orders"
          element={
            <PrivateRoute>
              <PurchaseOrders />
            </PrivateRoute>
          }
        />
        <Route
          path="/alerts"
          element={
            <PrivateRoute>
              <Alerts />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <AdminRoute>
              <AdminUsers />
            </AdminRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
