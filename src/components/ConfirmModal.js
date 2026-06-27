// src/components/ConfirmModal.js
export default function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title,
  description,
  warning,
  confirmLabel = "Confirm",
  confirmClass = "btn-danger",
  loading = false,
}) {
  if (!open) return null;

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="modal-title">{title}</div>
        {warning && (
          <div className={`modal-alert ${confirmClass === "btn-danger" ? "modal-alert-red" : "modal-alert-amber"}`}>
            <i className="ti ti-alert-triangle" style={{ fontSize: 15, flexShrink: 0 }} />
            <span>{warning}</span>
          </div>
        )}
        {description && (
          <div className="modal-desc">{description}</div>
        )}
        <div className="modal-actions">
          <button className="btn" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button
            className={`btn ${confirmClass}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? "Processing..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
