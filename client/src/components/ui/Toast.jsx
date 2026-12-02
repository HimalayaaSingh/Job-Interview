import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Check, CircleAlert, X } from 'lucide-react';

const ToastContext = createContext(null);
export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const dismiss = useCallback((id) => setItems((all) => all.filter((item) => item.id !== id)), []);
  const toast = useCallback((message, tone = 'success') => {
    const id = `${Date.now()}-${Math.random()}`;
    setItems((all) => [...all, { id, message, tone }]);
    window.setTimeout(() => dismiss(id), 4200);
  }, [dismiss]);
  const value = useMemo(() => ({ toast }), [toast]);
  return <ToastContext.Provider value={value}>{children}<div className="fixed bottom-4 right-4 z-[60] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2" aria-live="polite">
    {items.map((item) => <div key={item.id} className="flex items-start gap-2 rounded-card border border-border bg-white p-3 text-sm text-ink shadow-floating">
      {item.tone === 'error' ? <CircleAlert size={17} className="mt-0.5 text-status-red-text" /> : <Check size={17} className="mt-0.5 text-accent" />}
      <span className="flex-1">{item.message}</span><button onClick={() => dismiss(item.id)} aria-label="Dismiss notification" className="rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"><X size={16} /></button>
    </div>)}
  </div></ToastContext.Provider>;
}
export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside ToastProvider.');
  return context.toast;
}
