// src/pages/Subscriptions.js
import { useState, useEffect } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../firebase/config";

export default function Subscriptions() {
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const snap = await getDocs(
        query(collection(db, "users"), where("isPro", "==", true))
      );
      setSubs(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  const mrr = (subs.length * 4.99).toFixed(2);

  return (
    <div>
      <div className="stats-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
        <div className="stat-card"><div className="stat-label">Active Pro subscribers</div><div className="stat-value">{subs.length}</div></div>
        <div className="stat-card"><div className="stat-label">Monthly revenue (MRR)</div><div className="stat-value">${mrr}</div><div className="stat-delta up">{subs.length} × $4.99</div></div>
        <div className="stat-card"><div className="stat-label">Plan</div><div className="stat-value" style={{ fontSize: 16 }}>Revv Pro</div><div className="stat-delta">$4.99 / month</div></div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2><i className="ti ti-star" style={{ marginRight: 8 }} />Pro subscribers</h2>
          <span className="badge badge-amber">{subs.length} active</span>
        </div>
        <table>
          <thead>
            <tr><th>User</th><th>Email</th><th>Subscribed on</th><th>Status</th></tr>
          </thead>
          <tbody>
            {subs.length === 0 && (
              <tr><td colSpan={4} style={{ textAlign: "center", padding: 32, color: "var(--color-text-tertiary)" }}>No Pro subscribers</td></tr>
            )}
            {subs.map((u) => (
              <tr key={u.id}>
                <td>
                  <div className="user-cell">
                    <div className="user-av">{(u.name?.[0] || u.email?.[0] || "?").toUpperCase()}</div>
                    <div className="user-name">{u.name || "—"}<span className="pro-tag"><i className="ti ti-star" style={{ fontSize: 9 }} /> Pro</span></div>
                  </div>
                </td>
                <td style={{ color: "var(--color-text-tertiary)", fontSize: 12 }}>{u.email}</td>
                <td style={{ color: "var(--color-text-tertiary)", fontSize: 12 }}>
                  {u.proSince?.toDate?.().toLocaleDateString() || "—"}
                </td>
                <td><span className="badge badge-green"><i className="ti ti-check" style={{ fontSize: 10 }} /> Active</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
