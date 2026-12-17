import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import '../components/ui/Toast.css';

const ToastContext = createContext(null);

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

const MAX_TOASTS = 4;

/**
 * Short pop-up messages: "Added to cart", "Order placed", "Invalid password".
 *
 *   const toast = useToast();
 *   toast.success('Added to cart');
 *   toast.error('Something went wrong');
 *   toast.info('Saved', { duration: 6000 });
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(1);
  const timers = useRef(new Map());

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
  }, []);

  const show = useCallback(
    (type, message, { duration = 3500 } = {}) => {
      const id = nextId.current++;
      setToasts((list) => [...list, { id, type, message }].slice(-MAX_TOASTS));
      if (duration > 0) timers.current.set(id, setTimeout(() => dismiss(id), duration));
      return id;
    },
    [dismiss]
  );

  const api = useMemo(
    () => ({
      success: (msg, opts) => show('success', msg, opts),
      error: (msg, opts) => show('error', msg, { duration: 5000, ...opts }),
      info: (msg, opts) => show('info', msg, opts),
      dismiss,
    }),
    [show, dismiss]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      {createPortal(
        <div className="toaster" role="region" aria-label="Notifications">
          {toasts.map(({ id, type, message }) => {
            const Icon = ICONS[type];
            return (
              <div
                key={id}
                className={`toast toast--${type}`}
                role={type === 'error' ? 'alert' : 'status'}
                aria-live={type === 'error' ? 'assertive' : 'polite'}
              >
                <Icon size={20} className="toast__icon" aria-hidden="true" />
                <p className="toast__message">{message}</p>
                <button type="button" className="toast__close" onClick={() => dismiss(id)} aria-label="Dismiss">
                  <X size={16} />
                </button>
              </div>
            );
          })}
        </div>,
        document.body
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}
