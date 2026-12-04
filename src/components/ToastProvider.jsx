import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const dismiss = useCallback((id) => setItems((current) => current.filter((item) => item.id !== id)), []);
  const notify = useCallback((message, options = {}) => {
    const id = globalThis.crypto?.randomUUID?.() || String(Date.now()) + Math.random();
    setItems((current) => [...current, {
      id,
      message,
      description: options.description || '',
      duration: options.duration || 4500
    }].slice(-3));
    return id;
  }, []);
  const value = useMemo(() => ({ notify, dismiss }), [notify, dismiss]);

  return <ToastContext.Provider value={value}>
    {children}
    <div className="rw-toast-stack" role="region" aria-label="Notifications" aria-live="polite" aria-relevant="additions">
      {items.map((item) => <Toast key={item.id} item={item} onDismiss={dismiss} />)}
    </div>
  </ToastContext.Provider>;
}

function Toast({ item, onDismiss }) {
  const [paused, setPaused] = useState(false);
  React.useEffect(() => {
    if (paused) return undefined;
    const timer = window.setTimeout(() => onDismiss(item.id), item.duration);
    return () => window.clearTimeout(timer);
  }, [item.id, item.duration, paused, onDismiss]);

  return <div className="rw-toast" role="status" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
    <span className="rw-toast-mark" aria-hidden="true">✓</span>
    <div className="rw-toast-copy"><strong>{item.message}</strong>{item.description && <span>{item.description}</span>}</div>
    <button className="rw-toast-close" type="button" aria-label="Dismiss notification" onClick={() => onDismiss(item.id)}>×</button>
    <span className={paused ? 'rw-toast-progress is-paused' : 'rw-toast-progress'} style={{ animationDuration: item.duration + 'ms' }} />
  </div>;
}

export function useToasts() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToasts must be used inside ToastProvider');
  return context;
}
