import React, { useState, useCallback } from 'react'
import { ToastContext } from '../context/ToastContext'
import type { ToastMessage } from '../context/ToastContext'

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  const showToast = useCallback((title: string, message?: string, type: 'success' | 'info' = 'success') => {
    const id = Math.random().toString(36).substring(2, 9)
    setToasts((prev) => [...prev, { id, title, message, type }])

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 4000)
  }, [])

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="cf-toasts" role="status" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className="cf-toast">
            <span className="mark mono" aria-hidden="true">{toast.type === 'info' ? 'NOTE' : '✓ OK'}</span>
            <div className="txt">
              <p className="t">{toast.title}</p>
              {toast.message && <p className="m mono">{toast.message}</p>}
            </div>
            <button type="button" className="x mono" onClick={() => removeToast(toast.id)} aria-label="Close notification">✕</button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
