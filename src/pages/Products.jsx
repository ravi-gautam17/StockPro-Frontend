import { useEffect, useState } from 'react';
import { useAuth } from '../AuthContext';
import { productsApi } from '../api';

export default function Products() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [err, setErr] = useState('');
  const canEdit = user?.role === 'MANAGER' || user?.role === 'ADMIN';

  async function load() {
    try {
      setItems(await productsApi.list(search || undefined));
    } catch (e) {
      setErr(e.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div>
      <h2>Products</h2>
      <div className="form-row">
        <input placeholder="Search name/SKU/barcode" value={search} onChange={(e) => setSearch(e.target.value)} />
        <button type="button" onClick={load}>
          Search
        </button>
      </div>
      {err && <p className="error">{err}</p>}
      <div className="card" style={{ overflowX: 'auto' }}>
        <table>
          <thead>
            <tr>
              <th>SKU</th>
              <th>Name</th>
              <th>Category</th>
              <th>Reorder</th>
              <th>Max</th>
              <th>Cost</th>
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id}>
                <td>{p.sku}</td>
                <td>{p.name}</td>
                <td>{p.category}</td>
                <td>{p.reorderLevel}</td>
                <td>{p.maxStockLevel}</td>
                <td>{p.costPrice}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {canEdit && (
        <p style={{ fontSize: '0.9rem', color: '#6c757d' }}>
          Create products via API <code>POST /api/v1/products</code> or Swagger UI — full CRUD is on the backend.
        </p>
      )}
    </div>
  );
}
