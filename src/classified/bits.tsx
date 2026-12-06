import { useState } from 'react'
import { useToast } from '../context/ToastContext'
import { copyTextToClipboard } from '../utils/clipboard'

/** A heading that types itself out when it scrolls into view; screen readers get the whole text at once. */
export function TypedHeading({ text, level = 2 }: { text: string; level?: 2 | 3 }) {
  const Tag = level === 2 ? 'h2' : 'h3'
  return (
    <Tag data-type aria-label={text}>
      <span className="tw" aria-hidden="true" />
    </Tag>
  )
}

/** Small ink "COPY" button that confirms with a toast. */
export function CopyButton({ text, what, className = '' }: { text: string; what: string; className?: string }) {
  const { showToast } = useToast()
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    if (!(await copyTextToClipboard(text))) return
    setCopied(true)
    showToast('Copied', what, 'success')
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button type="button" className={`ax-copy mono ${className}`} data-cur="COPY" onClick={() => void copy()} aria-label={`Copy ${what}`}>
      {copied ? '✓ COPIED' : 'COPY'}
    </button>
  )
}

/** Folder-tab style switcher used by every filter in the appendix. */
export function Tabs<T extends string>({ value, options, onChange, label }: {
  value: T
  options: readonly { id: T; label: string }[]
  onChange: (id: T) => void
  label: string
}) {
  return (
    <div className="ax-tabs mono" role="tablist" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} type="button" role="tab" aria-selected={value === o.id}
                className={value === o.id ? 'on' : ''} data-cur="FILTER" onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}
