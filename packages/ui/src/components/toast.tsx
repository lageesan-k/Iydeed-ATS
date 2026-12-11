'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

export type ToastTone = 'success' | 'warning' | 'danger' | 'info';

export type ToastMessage = {
  id: string;
  message: ReactNode;
  tone: ToastTone;
};

export type ToastProviderProps = {
  children: ReactNode;
  duration?: number;
};

type ToastContextValue = {
  showToast: (message: ReactNode, options?: { tone?: ToastTone; duration?: number }) => string;
  dismissToast: (id: string) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children, duration = 5000 }: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  const dismissToast = useCallback((id: string) => {
    const timer = timers.current.get(id);
    if (timer) clearTimeout(timer);
    timers.current.delete(id);
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (message: ReactNode, options: { tone?: ToastTone; duration?: number } = {}) => {
      const id = `iy-toast-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      setToasts((current) => [...current, { id, message, tone: options.tone ?? 'info' }]);
      const timerDuration = options.duration ?? duration;
      if (timerDuration > 0) {
        timers.current.set(
          id,
          setTimeout(() => dismissToast(id), timerDuration),
        );
      }
      return id;
    },
    [dismissToast, duration],
  );

  useEffect(
    () => () => {
      timers.current.forEach((timer) => clearTimeout(timer));
      timers.current.clear();
    },
    [],
  );

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}
      <div className="iy-toasts" aria-label="Notifications">
        {toasts.map((toast) => (
          <div
            className={`iy-toast iy-toast--${toast.tone}`}
            key={toast.id}
            role={toast.tone === 'danger' ? 'alert' : 'status'}
            aria-live={toast.tone === 'danger' ? 'assertive' : 'polite'}
          >
            <span>{toast.message}</span>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => dismissToast(toast.id)}
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within a ToastProvider.');
  return context;
}
