// src/pages/Users.js
import { useState } from "react";
import { useUsers } from "../hooks/useUsers";
import { blockUser, unblockUser, removeUser, getUserContentCount } from "../firebase/userActions";
import { deleteAuthUser } from "../firebase/cloudFunctions";
import ConfirmModal from "../components/ConfirmModal";
import Toast from "../components/Toast";

export default function Users() {
  const { users, loading } = useUsers();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [activeUser, setActiveUser] = useState(null);
  const [contentCount, setContentCount] = useState(null);
  const [modal, setModal] = useState(null); // "block" | "unblock" | "remove"
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "success" });

  const showToast = (message, type = "success") => setToast({ message, type });
  const closeToast = () => setToast({ message: "", type: "success" });

  // ── Open block modal — fetch content count first ──────────────────────────
  const openBlock = async (user) => {
    setActiveUser(user);
    setContentCount(null);
    setModal("block");
    const count = await getUserContentCount(user.id);
    setContentCount(count);
  };

  // ── Confirm block ─────────────────────────────────────────────────────────
  const confirmBlock = async () => {
    if (!activeUser) return;
    setActionLoading(true);
    try {
      const deleted = await blockUser(activeUser.id);
      showToast(
        `${activeUser.name || activeUser.email} blocked. ${deleted} item(s) deleted.`,
        "warning"
      );
      setModal(null);
    } catch (e) {
      showToast("Error blocking user: " + e.message, "error");
    } finally {
      setActionLoading(false);
    }
  };

  // ── Confirm unblock ───────────────────────────────────────────────────────
  const confirmUnblock = async () => {
    if (!activeUser) return;
    setActionLoading(true);
    try {
      await unblockUser(activeUser.id);
      showToast(`${activeUser.name || activeUser.email} unblocked.`, "success");
      setModal(null);
    } catch (e) {
      showToast("Error unblocking user: " + e.message, "error");
    } finally {
      setActionLoading(false);
    }
  };

  // ── Confirm remove ────────────────────────────────────────────────────────
  const confirmRemove = async () => {
    if (!activeUser) return;
    setActionLoading(true);
    try {
      await removeUser(activeUser.id);
      // Also delete Firebase Auth account via Cloud Function
      try { await deleteAuthUser({ uid: activeUser.id }); } catch (_) {}
      showToast(
        `${activeUser.name || activeUser.email} permanently removed.`,
        "warning"
      );
      setModal(null);
    } catch (e) {
      showToast("Error removing user: " + e.message, "error");
    } finally {
      setActionLoading(false);
    }
  };

  // ── Filter users ──────────────────────────────────────────────────────────
  const filtered = users.filter((u) => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      (u.name || "").toLowerCase().includes(q) ||
      (u.email || "").toLowerCase().includes(q);
    const matchFilter =
      filter === "all" ||
      (filter === "active" && !u.blocked) ||
      (filter === "blocked" && u.blocked) ||
      (filter === "pro" && u.isPro);
    return matchSearch && matchFilter;
  });

  const blockedCount = users.filter((u) => u.blocked).length;
  const activeCount = users.filter((u) => !u.blocked).length;

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div>
      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card"><div className="stat-label">Total users</div><div className="stat-value">{users.length}</div></div>
        <div className="stat-card"><div className="stat-label">Active</div><div className="stat-value">{activeCount}</div></div>
        <div className="stat-card"><div className="stat-label">Blocked</div><div className="stat-value" style={{ color: "#A32D2D" }}>{blockedCount}</div></div>
        <div className="stat-card"><div className="stat-label">Pro subscribers</div><div className="stat-value">{users.filter((u) => u.isPro).length}</div></div>
      </div>

      {/* Filters */}
      <div className="filter-row">
        <input
          type="text"
          placeholder="Search by name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All users</option>
          <option value="active">Active only</option>
          <option value="blocked">Blocked only</option>
          <option value="pro">Pro subscribers</option>
        </select>
      </div>

      {/* Table */}
      <div className="card">
        <div className="card-header">
          <h2><i className="ti ti-users" style={{ marginRight: 8 }} />User management</h2>
          <span className="badge badge-blue">{filtered.length} users</span>
        </div>
        <table>
          <thead>
            <tr>
              <th>User</th>
              <th>Status</th>
              <th>Posts</th>
              <th>Videos</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={6} style={{ textAlign: "center", padding: 32, color: "var(--color-text-tertiary)" }}>No users found</td></tr>
            )}
            {filtered.map((user) => (
              <tr key={user.id} style={{ opacity: user.blocked ? 0.6 : 1 }}>
                <td>
                  <div className="user-cell">
                    <div className="user-av">
                      {user.photoURL
                        ? <img src={user.photoURL} alt="" style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }} />
                        : (user.name?.[0] || user.email?.[0] || "?").toUpperCase()
                      }
                    </div>
                    <div>
                      <div className="user-name">
                        {user.name || "—"}
                        {user.isPro && <span className="pro-tag"><i className="ti ti-star" style={{ fontSize: 9 }} /> Pro</span>}
                        {user.blocked && <span className="badge badge-red" style={{ marginLeft: 5, fontSize: 9 }}>Blocked</span>}
                      </div>
                      <div className="user-email">{user.email}</div>
                    </div>
                  </div>
                </td>
                <td>
                  {user.blocked
                    ? <span className="badge badge-red"><i className="ti ti-ban" style={{ fontSize: 10 }} /> Blocked</span>
                    : user.idVerified
                    ? <span className="badge badge-green"><i className="ti ti-check" style={{ fontSize: 10 }} /> Verified</span>
                    : <span className="badge badge-amber"><i className="ti ti-clock" style={{ fontSize: 10 }} /> Pending</span>
                  }
                </td>
                <td>{user.postCount || 0}</td>
                <td>{user.videoCount || 0}</td>
                <td style={{ color: "var(--color-text-tertiary)", fontSize: 12 }}>
                  {user.createdAt?.toDate?.().toLocaleDateString() || "—"}
                </td>
                <td>
                  <div style={{ display: "flex", gap: 5 }}>
                    {user.blocked ? (
                      <>
                        <button className="btn btn-success" onClick={() => { setActiveUser(user); setModal("unblock"); }}>
                          <i className="ti ti-check" style={{ fontSize: 11 }} /> Unblock
                        </button>
                        <button className="btn btn-danger" onClick={() => { setActiveUser(user); setModal("remove"); }}>
                          <i className="ti ti-trash" style={{ fontSize: 11 }} /> Remove
                        </button>
                      </>
                    ) : (
                      <>
                        <button className="btn" style={{ borderColor: "#FAC775", color: "#633806" }} onClick={() => openBlock(user)}>
                          <i className="ti ti-ban" style={{ fontSize: 11 }} /> Block
                        </button>
                        <button className="btn btn-danger" onClick={() => { setActiveUser(user); setModal("remove"); }}>
                          <i className="ti ti-trash" style={{ fontSize: 11 }} /> Remove
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Block Modal */}
      <ConfirmModal
        open={modal === "block"}
        onClose={() => setModal(null)}
        onConfirm={confirmBlock}
        title={`Block ${activeUser?.name || activeUser?.email}?`}
        warning="User will be blocked immediately. All their videos, posts, and car listings will be permanently deleted from Firebase."
        description={
          contentCount
            ? `Content to delete: ${contentCount.posts} post(s), ${contentCount.videos} video(s), ${contentCount.listings} listing(s) — ${contentCount.total} total items.`
            : "Loading content count…"
        }
        confirmLabel="Block + delete all content"
        confirmClass="btn-warning"
        loading={actionLoading}
      />

      {/* Unblock Modal */}
      <ConfirmModal
        open={modal === "unblock"}
        onClose={() => setModal(null)}
        onConfirm={confirmUnblock}
        title={`Unblock ${activeUser?.name || activeUser?.email}?`}
        description="User will be able to log in and create new content again. Previously deleted content will not be restored."
        confirmLabel="Unblock user"
        confirmClass="btn-success"
        loading={actionLoading}
      />

      {/* Remove Modal */}
      <ConfirmModal
        open={modal === "remove"}
        onClose={() => setModal(null)}
        onConfirm={confirmRemove}
        title={`Permanently remove ${activeUser?.name || activeUser?.email}?`}
        warning="This is irreversible. The user account, all videos, posts, listings, and chat history will be permanently deleted from Firebase Auth and Firestore."
        confirmLabel="Delete account + all data"
        confirmClass="btn-danger"
        loading={actionLoading}
      />

      <Toast message={toast.message} type={toast.type} onClose={closeToast} />
    </div>
  );
}
