import { createContext, use, useCallback, useMemo, useState, type ReactNode } from 'react';

import { Toast } from '@/components/Toast';

type ToastState = {
  showToast: (message: string) => void;
};

const ToastContext = createContext<ToastState | null>(null);

/** Hosts one app-wide toast above every screen. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);

  const showToast = useCallback((message: string) => {
    setToast((current) => ({ id: (current?.id ?? 0) + 1, message }));
  }, []);

  const hide = useCallback(() => setToast(null), []);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext value={value}>
      {children}
      {toast && <Toast id={toast.id} message={toast.message} onHidden={hide} />}
    </ToastContext>
  );
}

export function useToast(): ToastState {
  const context = use(ToastContext);
  if (!context) throw new Error('useToast must be used inside <ToastProvider>');
  return context;
}
