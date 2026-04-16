import { useEffect, useState } from 'react';
import { warehousesApi } from '../api';

export default function Warehouses() {
  const [warehouses, setWarehouses] = useState([]);
  const [selected, setSelected] = useState(null);
  const [stock, setStock] = useState([]);
  const [err, setErr] = useState('');

  useEffect(() => {
    warehousesApi
      .list()
      .then(setWarehouses)
      .catch((e) => setErr(e.message));
  }, []);

  async function showStock(id) {
    setSelected(id);
    try {
      const rows = await warehousesApi.stock(id);
      setStock(rows);
    } catch (e) {
      setErr(e.message);
    }
  }

  return (
    <div>
      <h2>Warehouses & stock levels</h2>
      {err && <p className="error">{err}</p>}
      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Location</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {warehouses.map((w) => (
              <tr key={w.id}>
                <td>{w.name}</td>
                <td>{w.location}</td>
                <td>
                  <button type="button" className="secondary" onClick={() => showStock(w.id)}>
                    View stock
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {selected && (
        <div className="card">
          <h3>Stock in warehouse #{selected}</h3>
          <table>
            <thead>
              <tr>
                <th>Product ID</th>
                <th>Qty</th>
                <th>Reserved</th>
              </tr>
            </thead>
            <tbody>
              {stock.map((s) => (
                <tr key={s.id}>
                  <td>{s.product?.id ?? s.productId}</td>
                  <td>{s.quantity}</td>
                  <td>{s.reservedQuantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
