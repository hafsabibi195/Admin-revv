// src/pages/Listings.js
import { useState } from "react";
import { useListings } from "../hooks/useListings";
import { removeListing } from "../firebase/userActions";
import ConfirmModal from "../components/ConfirmModal";
import Toast from "../components/Toast";

export default function Listings() {
  const { listings, loading } = useListings();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [activeListing, setActiveListing] = useState(null);
  const [modal, setModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "success" });

  const filtered = listings.filter((l) => {
    const q = search.toLowerCase();
    const matchSearch = !q || (l.title || "").toLowerCase().includes(q);
    const matchFilter = filter === "all" || l.status === filter;
    return matchSearch && matchFilter;
  });

  const confirmRemove = async () => {
    setActionLoading(true);
    try {
      await removeListing(activeListing.id);
      setToast({ message: `"${activeListing.title}" removed.`, type: "success" });
      setModal(false);
    } catch (e) {
      setToast({ message: "Error: " + e.message, type: "error" });
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div>
      <div className="filter-row">
        <input type="text" placeholder="Search listings…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All status</option>
          <option value="active">For sale</option>
          <option value="sold">Sold</option>
          <option value="pending">Pending</option>
        </select>
      </div>

      <div className="card">
        <div className="card-header">
          <h2><i className="ti ti-car" style={{ marginRight: 8 }} />Car listings</h2>
          <span className="badge badge-green">{filtered.length} listings</span>
        </div>
        <table>
          <thead>
            <tr>
              <th>Listing</th>
              <th>Seller</th>
              <th>Price</th>
              <th>Location</th>
              <th>Status</th>
              <th>Posted</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={7} style={{ textAlign: "center", padding: 32, color: "var(--color-text-tertiary)" }}>No listings found</td></tr>
            )}
            {filtered.map((listing) => (
              <tr key={listing.id}>
                <td>
                  <div style={{ fontWeight: 500, color: "var(--color-text-primary)" }}>{listing.title || "Untitled"}</div>
                  <div style={{ fontSize: 11, color: "var(--color-text-tertiary)" }}>{listing.description?.slice(0, 40) || "—"}</div>
                </td>
                <td style={{ fontSize: 12 }}>{listing.sellerName || listing.userId?.slice(0, 8)}</td>
                <td style={{ fontWeight: 500, color: "#A32D2D" }}>
                  {listing.price ? `$${Number(listing.price).toLocaleString()}` : "—"}
                </td>
                <td style={{ fontSize: 12, color: "var(--color-text-tertiary)" }}>{listing.location || "—"}</td>
                <td>
                  {listing.status === "active"
                    ? <span className="badge badge-green">For sale</span>
                    : listing.status === "sold"
                    ? <span className="badge badge-gray">Sold</span>
                    : <span className="badge badge-amber">Pending</span>}
                </td>
                <td style={{ fontSize: 11, color: "var(--color-text-tertiary)" }}>
                  {listing.createdAt?.toDate?.().toLocaleDateString() || "—"}
                </td>
                <td>
                  <button className="btn btn-danger" onClick={() => { setActiveListing(listing); setModal(true); }}>
                    <i className="ti ti-trash" style={{ fontSize: 11 }} /> Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        open={modal}
        onClose={() => setModal(false)}
        onConfirm={confirmRemove}
        title={`Remove listing: ${activeListing?.title}?`}
        warning="This listing will be permanently deleted from Firestore and Firebase Storage."
        confirmLabel="Remove listing"
        confirmClass="btn-danger"
        loading={actionLoading}
      />

      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: "" })} />
    </div>
  );
}
