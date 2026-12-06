import { useState } from 'react'
import { COMPARISON_DATA, WEB_APP_URL } from '../../data/releases'
import type { ComparisonItem } from '../../types'
import { Tabs, TypedHeading } from '../bits'

type Category = 'All' | ComparisonItem['category']
const CATEGORIES: readonly { id: Category; label: string }[] = [
  { id: 'All', label: 'ALL' },
  { id: 'Tools', label: 'TOOLS' },
  { id: 'Privacy & Security', label: 'PRIVACY & SECURITY' },
  { id: 'Performance & Scale', label: 'PERFORMANCE & SCALE' },
  { id: 'OS Integration', label: 'OS INTEGRATION' },
  { id: 'Licensing & Updates', label: 'LICENSING' },
]

function Value({ v }: { v: string | boolean }) {
  if (v === true) return <span className="ax-yes mono">✓ SUPPORTED</span>
  if (v === false) return <span className="ax-no mono">NOT AVAILABLE</span>
  return <span className="mono">{v}</span>
}

/** Appendix B: every row of the web app vs desktop app comparison. */
export function PartCompare() {
  const [cat, setCat] = useState<Category>('All')
  const rows = cat === 'All' ? COMPARISON_DATA : COMPARISON_DATA.filter((r) => r.category === cat)

  return (
    <section className="ax-part" id="compare" data-page="PART B">
      <span className="ax-letter plx" data-d="0.18" aria-hidden="true">B</span>
      <div className="sec-h">
        <div className="k mono">APPENDIX B · CAPABILITY BREAKDOWN · SIDE BY SIDE</div>
        <TypedHeading text="Free web app vs. desktop app." />
      </div>
      <p className="ax-lede">
        Both the browser web app and the Tauri v2 desktop app are <b>100% free and open source</b>. Use the
        web app for instant browser workflows, or the desktop app for direct local disk streaming and native FFmpeg.
      </p>

      <Tabs value={cat} options={CATEGORIES} onChange={setCat} label="Comparison category" />

      <div className="ax-ledger ax-cmp">
        <div className="ax-head mono" aria-hidden="true">
          <span>CAPABILITY</span><span>WEB APP · ₹0</span><span>DESKTOP APP · ₹0 · OPEN SOURCE</span>
        </div>
        {rows.map((r) => (
          <div className="ax-row" key={r.feature}>
            <div className="feat">
              <b>{r.feature}</b>
              <span className="cat mono">{r.category.toUpperCase()}</span>
              {r.tooltip && <span className="note">↳ {r.tooltip}</span>}
            </div>
            <div data-label="WEB APP"><Value v={r.webPwa} /></div>
            <div data-label="DESKTOP APP" className="desk"><Value v={r.nativePro} /></div>
          </div>
        ))}
        <div className="ax-foot-row">
          <span className="mono"><b>ZERO SERVER UPLOADS:</b> EVERY WEB APP TOOL IS FREE, WITH NO PAYWALLS.</span>
          <span className="btns">
            <a href={WEB_APP_URL} className="b-line mag" data-cur="OPEN">Launch the web app</a>
            <a href="#/appendix/downloads" className="b-ink mag" data-cur="GET IT">Download the desktop app</a>
          </span>
        </div>
      </div>
    </section>
  )
}
