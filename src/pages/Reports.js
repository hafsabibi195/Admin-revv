// src/pages/Reports.js
import { useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase/config";
import { useReports } from "../hooks/useContent";
import { removePost, removeVideo } from "../firebase/userActions";
import ConfirmModal from "../components/ConfirmModal";
import Toast from "../components/Toast";

export default function Reports() {
  const { reports, loading } = useReports();
  const [activeReport, setActiveReport] = useState(null);
  const [modal, setModal] = useState(null); // "remove" | "dismiss"
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "success" });

  const dismissReport = async () => {
    setActionLoading(true);
    try {
      await updateDoc(doc(db, "reports", activeReport.id), {
        resolved: true, resolvedAction: "dismissed",
      });
      setToast({ message: "Report dismissed.", type: "success" });
      setModal(null);
    } catch (e) {
      setToast({ message: "Error: " + e.message, type: "error" });
    } finally { setActionLoading(false); }
  };

  const removeContent = async () => {
    setActionLoading(true);
    try {
      if (activeReport.contentType === "post") {
        await removePost(activeReport.contentId, activeReport.contentUserId);
      } else if (activeReport.contentType === "video") {
        await removeVideo(activeReport.contentId, activeReport.contentUserId);
      }
      await updateDoc(doc(db, "reports", activeReport.id), {
        resolved: true, resolvedAction: "removed",
      });
      setToast({ message: "Content removed and report resolved.", type: "success" });
      setModal(null);
    } catch (e) {
      setToast({ message: "Error: " + e.message, type: "error" });
    } finally { setActionLoading(false); }
  };

  const open = reports.filter((r) => !r.resolved);
  const resolved = reports.filter((r) => r.resolved);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h2><i className="ti ti-flag" style={{ marginRight: 8 }} />Open reports</h2>
          <span className="badge badge-red">{open.length} open</span>
        </div>
        <table>
          <thead>
            <tr><th>Reporter</th><th>Content</th><th>Reason</th><th>Date</th><th>Action</th></tr>
          </thead>
          <tbody>
            {open.length === 0 && (
              <tr><td colSpan={5} style={{ textAlign: "center", padding: 32, color: "var(--color-text-tertiary)" }}>No open reports 🎉</td></tr>
            )}
            {open.map((r) => (
              <tr key={r.id}>
                <td style={{ fontSize: 12 }}>{r.reporterName || r.reporterId?.slice(0, 8) || "—"}</td>
                <td style={{ color: "var(--color-text-primary)", fontSize: 12 }}>
                  <span style={{ textTransform: "capitalize" }}>{r.contentType}</span>: {r.contentTitle || r.contentId?.slice(0, 12)}
                </td>
                <td><span className="badge badge-amber">{r.reason || "Inappropriate"}</span></td>
                <td style={{ fontSize: 11, color: "var(--color-text-tertiary)" }}>
                  {r.createdAt?.toDate?.().toLocaleDateString() || "—"}
                </td>
                <td>
                  <div style={{ display: "flex", gap: 5 }}>
                    <button className="btn btn-danger" onClick={() => { setActiveReport(r); setModal("remove"); }}>
                      <i className="ti ti-trash" style={{ fontSize: 11 }} /> Remove
                    </button>
                    <button className="btn" onClick={() => { setActiveReport(r); setModal("dismiss"); }}>
                      Dismiss
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {resolved.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h2>Resolved reports</h2>
            <span className="badge badge-green">{resolved.length}</span>
          </div>
          <table>
            <thead><tr><th>Content</th><th>Reason</th><th>Action taken</th><th>Date</th></tr></thead>
            <tbody>
              {resolved.map((r) => (
                <tr key={r.id}>
                  <td style={{ fontSize: 12, color: "var(--color-text-tertiary)" }}>{r.contentTitle || r.contentId?.slice(0, 12)}</td>
                  <td style={{ fontSize: 12 }}>{r.reason}</td>
                  <td>
                    {r.resolvedAction === "removed"
                      ? <span className="badge badge-red">Content removed</span>
                      : <span className="badge badge-gray">Dismissed</span>}
                  </td>
                  <td style={{ fontSize: 11, color: "var(--color-text-tertiary)" }}>
                    {r.createdAt?.toDate?.().toLocaleDateString() || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={modal === "remove"}
        onClose={() => setModal(null)}
        onConfirm={removeContent}
        title="Remove reported content?"
        warning="Content will be permanently deleted from Firebase. This cannot be undone."
        confirmLabel="Remove content"
        confirmClass="btn-danger"
        loading={actionLoading}
      />

      <ConfirmModal
        open={modal === "dismiss"}
        onClose={() => setModal(null)}
        onConfirm={dismissReport}
        title="Dismiss this report?"
        description="The content will stay visible. The report will be marked as resolved."
        confirmLabel="Dismiss report"
        confirmClass=""
        loading={actionLoading}
      />

      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: "" })} />
    </div>
  );
}
