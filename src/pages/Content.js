// src/pages/Content.js
import { useState } from "react";
import { usePosts, useVideos } from "../hooks/useContent";
import { removePost, removeVideo } from "../firebase/userActions";
import ConfirmModal from "../components/ConfirmModal";
import Toast from "../components/Toast";

export default function Content() {
  const { posts, loading: postsLoading } = usePosts();
  const { videos, loading: videosLoading } = useVideos();
  const [tab, setTab] = useState("all");
  const [search, setSearch] = useState("");
  const [activeItem, setActiveItem] = useState(null);
  const [modal, setModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "success" });

  const allContent = [
    ...posts.map((p) => ({ ...p, type: "post" })),
    ...videos.map((v) => ({ ...v, type: "video" })),
  ].sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));

  const filtered = allContent.filter((item) => {
    const q = search.toLowerCase();
    const matchSearch = !q || (item.caption || item.title || "").toLowerCase().includes(q);
    const matchTab =
      tab === "all" ||
      (tab === "flagged" && (item.flagCount || 0) > 0) ||
      tab === item.type;
    return matchSearch && matchTab;
  });

  const confirmRemove = async () => {
    setActionLoading(true);
    try {
      if (activeItem.type === "post") {
        await removePost(activeItem.id, activeItem.userId);
      } else {
        await removeVideo(activeItem.id, activeItem.userId);
      }
      setToast({ message: "Content removed from Firebase.", type: "success" });
      setModal(false);
    } catch (e) {
      setToast({ message: "Error: " + e.message, type: "error" });
    } finally {
      setActionLoading(false);
    }
  };

  if (postsLoading || videosLoading)
    return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div>
      <div className="filter-row">
        <input type="text" placeholder="Search content…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <div style={{ display: "flex", gap: 6 }}>
          {["all", "post", "video", "flagged"].map((t) => (
            <button key={t} className={`btn ${tab === t ? "btn-primary" : ""}`} onClick={() => setTab(t)} style={{ textTransform: "capitalize" }}>
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2><i className="ti ti-player-play" style={{ marginRight: 8 }} />Content moderation</h2>
          <span className="badge badge-red">{allContent.filter((c) => (c.flagCount || 0) > 0).length} flagged</span>
        </div>
        <table>
          <thead>
            <tr>
              <th>Content</th>
              <th>Author</th>
              <th>Type</th>
              <th>Likes</th>
              <th>Flags</th>
              <th>Posted</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={7} style={{ textAlign: "center", padding: 32, color: "var(--color-text-tertiary)" }}>No content found</td></tr>
            )}
            {filtered.map((item) => (
              <tr key={item.id}>
                <td>
                  <div style={{ fontWeight: 500, color: "var(--color-text-primary)" }}>
                    {item.caption || item.title || "Untitled"}
                  </div>
                  {item.flagCount > 0 && (
                    <div style={{ fontSize: 10, color: "#A32D2D", marginTop: 2 }}>
                      ⚑ Reported {item.flagCount}×
                    </div>
                  )}
                </td>
                <td style={{ fontSize: 12 }}>{item.userName || item.userId?.slice(0, 8) || "—"}</td>
                <td>
                  {item.type === "video"
                    ? <span className="badge badge-blue"><i className="ti ti-player-play" style={{ fontSize: 10 }} /> Video</span>
                    : <span className="badge badge-gray">Post</span>}
                </td>
                <td>{item.likesCount || 0}</td>
                <td>
                  {(item.flagCount || 0) > 0
                    ? <span className="badge badge-red">{item.flagCount}</span>
                    : <span style={{ color: "var(--color-text-tertiary)" }}>0</span>}
                </td>
                <td style={{ fontSize: 11, color: "var(--color-text-tertiary)" }}>
                  {item.createdAt?.toDate?.().toLocaleDateString() || "—"}
                </td>
                <td>
                  <button className="btn btn-danger" onClick={() => { setActiveItem(item); setModal(true); }}>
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
        title={`Remove this ${activeItem?.type}?`}
        warning="This content will be permanently deleted from Firebase Storage and Firestore. This cannot be undone."
        confirmLabel="Delete permanently"
        confirmClass="btn-danger"
        loading={actionLoading}
      />

      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: "" })} />
    </div>
  );
}
