import { useEffect, useId, useRef, type ReactNode } from 'react'

interface PaperDialogProps {
  isOpen: boolean
  onClose: () => void
  kicker: string
  title: string
  stamp: string
  footer: ReactNode
  children: ReactNode
  wide?: boolean
}

/** A sheet of paper dropped on the desk: the shared shell of the documentation and legal pop-ups. */
export function PaperDialog({ isOpen, onClose, kicker, title, stamp, footer, children, wide }: PaperDialogProps) {
  const titleId = useId()
  const closeRef = useRef<HTMLButtonElement>(null)

  // Escape closes; focus goes to the close button and back to where it was afterwards.
  useEffect(() => {
    if (!isOpen) return
    const before = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); before?.focus?.() }
  }, [isOpen, onClose])

  // The page behind stays put while the sheet is open.
  useEffect(() => {
    if (!isOpen) return
    const original = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = original }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div className="pd-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className={`pd-sheet${wide ? ' wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div className="stamp hit pd-stamp" aria-hidden="true">{stamp}</div>
        <header className="pd-head">
          <div className="mono k">{kicker}</div>
          <h3 id={titleId}>{title}</h3>
          <button ref={closeRef} type="button" className="pd-x mono" data-cur="CLOSE" onClick={onClose} aria-label={`Close ${title}`}>
            CLOSE ✕
          </button>
        </header>
        {children}
        <footer className="pd-foot mono">{footer}</footer>
      </div>
    </div>
  )
}
