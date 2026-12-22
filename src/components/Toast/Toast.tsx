import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import "./Toast.css";

export type ToastType = "success" | "error" | "info";

interface ToastOptions {
  /** إشعار بنفس المفتاح يستبدل السابق ويجدّد مدته بدل أن يتكدّس فوقه. */
  key?: string;
  image?: string;
  action?: { label: string; to: string };
}

interface ToastItem extends Omit<ToastOptions, "key"> {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextValue {
  showToast: (
    message: string,
    type?: ToastType,
    duration?: number,
    options?: ToastOptions,
  ) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

// eslint-disable-next-line react-refresh/only-export-components
export const useToast = (): ToastContextValue => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    // Fallback so a stray call never crashes the app.
    return {
      showToast: (message) => {
        console.warn("useToast used outside ToastProvider:", message);
      },
    };
  }
  return ctx;
};

const ToastView: React.FC<{ toast: ToastItem; onClose: (id: string) => void }> = ({
  toast,
  onClose,
}) => {
  return (
    <motion.div
      layout
      className={`toast toast-${toast.type}`}
      role="status"
      initial={{ opacity: 0, y: -28, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -16, scale: 0.96, transition: { duration: 0.18 } }}
      transition={{ type: "spring", stiffness: 420, damping: 30 }}
    >
      {toast.image && <img className="toast-image" src={toast.image} alt="" />}
      <span className="toast-message">{toast.message}</span>
      {toast.action && (
        <Link
          className="toast-action"
          to={toast.action.to}
          onClick={() => onClose(toast.id)}
        >
          {toast.action.label}
        </Link>
      )}
      <button
        type="button"
        className="toast-close"
        aria-label="إغلاق الإشعار"
        onClick={() => onClose(toast.id)}
      >
        ×
      </button>
    </motion.div>
  );
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    const timer = timers.current[id];
    if (timer) {
      clearTimeout(timer);
      delete timers.current[id];
    }
  }, []);

  const showToast = useCallback(
    (
      message: string,
      type: ToastType = "info",
      duration = 4000,
      { key, image, action }: ToastOptions = {},
    ) => {
      const id =
        key ??
        (typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random()}`);
      const next: ToastItem = { id, message, type, image, action };
      setToasts((prev) =>
        prev.some((t) => t.id === id)
          ? prev.map((t) => (t.id === id ? next : t))
          : [...prev, next],
      );
      clearTimeout(timers.current[id]);
      timers.current[id] = setTimeout(() => removeToast(id), duration);
    },
    [removeToast]
  );

  useEffect(() => {
    const currentTimers = timers.current;
    return () => {
      Object.values(currentTimers).forEach(clearTimeout);
    };
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="toast-container" aria-live="polite" aria-atomic="false">
        <MotionConfig reducedMotion="user">
          <AnimatePresence initial={false}>
            {toasts.map((toast) => (
              <ToastView key={toast.id} toast={toast} onClose={removeToast} />
            ))}
          </AnimatePresence>
        </MotionConfig>
      </div>
    </ToastContext.Provider>
  );
};
