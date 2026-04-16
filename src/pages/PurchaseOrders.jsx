import { useEffect, useState } from 'react';
import { useAuth } from '../AuthContext';
import { poApi } from '../api';

export default function PurchaseOrders() {
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [err, setErr] = useState('');
  const officer = user?.role === 'OFFICER' || user?.role === 'ADMIN';
  const manager = user?.role === 'MANAGER' || user?.role === 'ADMIN';
  const staff = user?.role === 'STAFF' || user?.role === 'MANAGER' || user?.role === 'ADMIN';

  async function refresh() {
    try {
      setList(await poApi.list());
    } catch (e) {
      setErr(e.message);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function approve(id) {
    await poApi.approve(id);
    refresh();
  }

  async function submit(id) {
    await poApi.submit(id);
    refresh();
  }

  async function receive(po) {
    const lineMap = {};
    (po.lineItems || []).forEach((li) => {
      const remain = li.quantity - li.receivedQty;
      if (remain > 0) lineMap[li.id] = remain;
    });
    if (!Object.keys(lineMap).length) {
      alert('Nothing to receive');
      return;
    }
    await poApi.receive(po.id, lineMap);
    refresh();
  }

  return (
    <div>
      <h2>Purchase orders</h2>
      <p style={{ fontSize: '0.9rem' }}>
        Workflow: Draft / <strong>REJECTED</strong> → submit → <strong>PENDING_APPROVAL</strong> → manager approves →{' '}
        <strong>APPROVED</strong> → staff receives (GRN) → stock increases.
      </p>
      {err && <p className="error">{err}</p>}
      <div className="card">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Status</th>
              <th>Total</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {list.map((po) => (
              <tr key={po.id}>
                <td>{po.id}</td>
                <td>{po.status}</td>
                <td>{po.totalAmount}</td>
                <td>
                  {officer && (po.status === 'DRAFT' || po.status === 'REJECTED') && (
                    <button type="button" className="secondary" onClick={() => submit(po.id)}>
                      Submit
                    </button>
                  )}
                  {manager && po.status === 'PENDING_APPROVAL' && (
                    <button type="button" onClick={() => approve(po.id)}>
                      Approve
                    </button>
                  )}
                  {staff &&
                    (po.status === 'APPROVED' || po.status === 'PARTIALLY_RECEIVED') && (
                      <button type="button" className="secondary" onClick={() => receive(po)}>
                        Receive all remaining
                      </button>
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
