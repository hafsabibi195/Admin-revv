// src/pages/Dashboard.js
import { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../firebase/config";

export default function Dashboard() {
  const [stats, setStats] = useState({
    users: 0, listings: 0, proUsers: 0, flagged: 0, blocked: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      const [usersSnap, listingsSnap, proSnap, flaggedSnap, blockedSnap] =
        await Promise.all([
          getDocs(collection(db, "users")),
          getDocs(query(collection(db, "listings"), where("status", "==", "active"))),
          getDocs(query(collection(db, "users"), where("isPro", "==", true))),
          getDocs(query(collection(db, "reports"), where("resolved", "==", false))),
          getDocs(query(collection(db, "users"), where("blocked", "==", true))),
        ]);
      setStats({
        users: usersSnap.size,
        listings: listingsSnap.size,
        proUsers: proSnap.size,
        flagged: flaggedSnap.size,
        blocked: blockedSnap.size,
      });
      setLoading(false);
    }
    fetchStats();
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div>
      <div className="stats-grid">
        <StatCard label="Total users" value={stats.users} delta="↑ this week" color="blue" icon="ti-users" />
        <StatCard label="Active listings" value={stats.listings} delta="Live on marketplace" color="green" icon="ti-car" />
        <StatCard label="Pro subscribers" value={stats.proUsers} delta={`$${(stats.proUsers * 4.99).toFixed(0)} MRR`} color="amber" icon="ti-star" />
        <StatCard label="Flagged content" value={stats.flagged} delta="Needs review" color="red" icon="ti-flag" />
      </div>

      <div className="two-col">
        <div className="card">
          <div className="card-header"><h2>Quick stats</h2></div>
          <div style={{ padding: "0 16px" }}>
            <MiniRow label="Blocked users" value={stats.blocked} />
            <MiniRow label="Pro subscribers" value={stats.proUsers} />
            <MiniRow label="Active listings" value={stats.listings} />
            <MiniRow label="Flagged reports" value={stats.flagged} />
          </div>
        </div>

        <div className="card">
          <div className="card-header"><h2>Admin actions</h2></div>
          <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 8 }}>
            <a href="/users" className="btn" style={{ textDecoration: "none", textAlign: "center" }}>
              <i className="ti ti-users" /> Manage users
            </a>
            <a href="/content" className="btn btn-danger" style={{ textDecoration: "none", textAlign: "center" }}>
              <i className="ti ti-flag" /> Review flagged content
            </a>
            <a href="/listings" className="btn" style={{ textDecoration: "none", textAlign: "center" }}>
              <i className="ti ti-car" /> Manage listings
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, delta, color, icon }) {
  const colors = {
    blue: { bar: "#E6F1FB", ico: "#E6F1FB", ic: "#0C447C" },
    green: { bar: "#EAF3DE", ico: "#EAF3DE", ic: "#27500A" },
    amber: { bar: "#FAEEDA", ico: "#FAEEDA", ic: "#633806" },
    red: { bar: "#FCEBEB", ico: "#FCEBEB", ic: "#791F1F" },
  };
  const c = colors[color];
  return (
    <div className="stat-card" style={{ position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: c.bar }} />
      <div className="stat-label" style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <span style={{ width: 20, height: 20, borderRadius: 5, background: c.ico, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
          <i className={`ti ${icon}`} style={{ fontSize: 12, color: c.ic }} />
        </span>
        {label}
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-delta up">{delta}</div>
    </div>
  );
}

function MiniRow({ label, value }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "0.5px solid var(--color-border-tertiary)", fontSize: 13 }}>
      <span style={{ color: "var(--color-text-secondary)" }}>{label}</span>
      <span style={{ fontWeight: 500, color: "var(--color-text-primary)" }}>{value}</span>
    </div>
  );
}
