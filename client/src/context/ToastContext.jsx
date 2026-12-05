import { createContext, useContext, useState, useCallback, useRef } from "react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);

  const addToast = useCallback((message, type = "info", duration = 4000) => {
    const id = ++idRef.current;
    setToasts((prev) => [...prev, { id, message, type, exiting: false }]);
    setTimeout(() => {
      setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, exiting: true } : t)));
      setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 180);
    }, duration);
    return id;
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, exiting: true } : t)));
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 180);
  }, []);

  const toast = {
    success: (msg, dur) => addToast(msg, "success", dur),
    error: (msg, dur) => addToast(msg, "error", dur),
    warning: (msg, dur) => addToast(msg, "warning", dur),
    info: (msg, dur) => addToast(msg, "info", dur),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        className="fixed bottom-5 right-5 flex flex-col gap-2 pointer-events-none"
        style={{ zIndex: "var(--z-toast)" }}
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`${t.exiting ? "toast-exit" : "toast-enter"} pointer-events-auto`}
          >
            <ToastItem toast={t} onRemove={removeToast} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastItem({ toast, onRemove }) {
  const styles = {
    success: { border: "var(--success-border)", accent: "var(--success)" },
    error: { border: "var(--danger-border)", accent: "var(--danger)" },
    warning: { border: "var(--warning-border)", accent: "var(--warning)" },
    info: { border: "var(--accent-muted)", accent: "var(--accent)" },
  };
  const c = styles[toast.type] || styles.info;

  return (
    <div
      className="min-w-[270px] max-w-[360px] bg-[var(--surface-1)] border rounded-[var(--radius-md)] px-3.5 py-2.5 flex items-start gap-2.5"
      style={{
        borderColor: c.border,
        borderLeft: `3px solid ${c.accent}`,
        boxShadow: "var(--shadow-lg)",
      }}
    >
      <span
        className="w-2 h-2 rounded-full shrink-0 mt-1.5"
        style={{ background: c.accent }}
      />
      <span className="text-[13px] text-[var(--text-primary)] flex-1 leading-snug">
        {toast.message}
      </span>
      <button
        type="button"
        onClick={() => onRemove(toast.id)}
        aria-label="Dismiss notification"
        className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] text-sm leading-none cursor-pointer p-0.5 transition-colors"
      >
        ×
      </button>
    </div>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
