import { useEffect, useState } from 'react';
import { stockApi, warehousesApi, productsApi } from '../api';


const TYPES = ['STOCK_IN', 'STOCK_OUT', 'ADJUSTMENT', 'WRITE_OFF', 'RETURN'];

/**
 * Thin UI for stock movements — mirrors POST /api/v1/stock/movements (case study: GRN, issues, adjustments).
 */
export default function StockOps() {
  const [movements, setMovements] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [products, setProducts] = useState([]);
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');

  const [productId, setProductId] = useState('');
  const [warehouseId, setWarehouseId] = useState('');
  const [type, setType] = useState('STOCK_IN');
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    Promise.all([warehousesApi.list(), productsApi.list()])
      .then(([w, p]) => {
        setWarehouses(w);
        setProducts(p);
        if (w[0]) setWarehouseId(String(w[0].id));
        if (p[0]) setProductId(String(p[0].id));
      })
      .catch((e) => setErr(e.message));
  }, []);

  async function refreshMovements() {
    try {
      const q = {};
      if (warehouseId) q.warehouseId = warehouseId;
      setMovements(await stockApi.movements(q));
    } catch (e) {
      setErr(e.message);
    }
  }

  useEffect(() => {
    if (warehouseId) refreshMovements();
  }, [warehouseId]);

  async function submitMovement(e) {
    e.preventDefault();
    setErr('');
    setOk('');
    try {
      await stockApi.recordMovement({
        productId: Number(productId),
        warehouseId: Number(warehouseId),
        type,
        quantity: parseInt(String(quantity), 10),
        referenceId: null,
        referenceType: null,
        unitCost: null,
        notes: notes || null,
      });
      setOk('Movement recorded.');
      refreshMovements();
    } catch (x) {
      setErr(x.message);
    }
  }

  return (
    <div>
      <h2>Stock movements</h2>
      <div className="card">
        <h3>Record movement</h3>
        <form onSubmit={submitMovement}>
          <div className="form-row">
            <label>
              Product
              <select value={productId} onChange={(e) => setProductId(e.target.value)} required>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.sku} — {p.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="form-row">
            <label>
              Warehouse
              <select value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)} required>
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="form-row">
            <label>
              Type
              <select value={type} onChange={(e) => setType(e.target.value)}>
                {TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Qty / delta
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
            </label>
          </div>
          <div className="form-row">
            <label>
              Notes
              <input value={notes} onChange={(e) => setNotes(e.target.value)} style={{ width: '280px' }} />
            </label>
          </div>
          {err && <p className="error">{err}</p>}
          {ok && <p style={{ color: '#198754' }}>{ok}</p>}
          <button type="submit">Submit</button>
        </form>
      </div>
      <div className="card">
        <h3>Recent movements {warehouseId ? `(warehouse ${warehouseId})` : ''}</h3>
        <button type="button" className="secondary" onClick={refreshMovements}>
          Refresh
        </button>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Qty</th>
              <th>Balance after</th>
            </tr>
          </thead>
          <tbody>
            {movements.slice(0, 30).map((m) => (
              <tr key={m.id}>
                <td>{m.movementDate}</td>
                <td>{m.movementType}</td>
                <td>{m.quantity}</td>
                <td>{m.balanceAfter}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
