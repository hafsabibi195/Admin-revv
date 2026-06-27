// src/components/Toast.js
import { useEffect } from "react";

export default function Toast({ message, type = "success", onClose }) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [message, onClose]);

  if (!message) return null;

  return (
    <div className={`toast toast-${type}`}>
      <i
        className={`ti ${type === "success" ? "ti-check" : type === "error" ? "ti-x" : "ti-alert-triangle"}`}
        style={{ fontSize: 14 }}
      />
      {message}
    </div>
  );
}
