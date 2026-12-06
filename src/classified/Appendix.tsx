import { ValuePillars } from '../components/ValuePillars'
import { ComparisonMatrix } from '../components/ComparisonMatrix'
import { ChecksumsMatrix } from '../components/ChecksumsMatrix'
import { CliQuickstart } from '../components/CliQuickstart'
import { Footer } from '../components/Footer'
import type { BinaryRelease } from '../types'
import { DossierStrip } from './DossierStrip'

interface AppendixProps {
  onDownload: (release: BinaryRelease) => void
  onOpenDocs: () => void
  onOpenLegal: (tab: 'privacy' | 'terms') => void
}

const PARTS = [
  { id: 'features', title: 'How each part works', note: 'A · 6 FEATURES' },
  { id: 'compare', title: 'Web app vs desktop app', note: 'B · FULL COMPARISON' },
  { id: 'downloads', title: 'Every installer and its SHA-256', note: 'C · 6 INSTALLERS' },
  { id: 'verify', title: 'Build and verify it yourself', note: 'D · SOURCE' },
]

/** The technical file: every detail the home page leaves out, unchanged from the earlier site. */
export function Appendix({ onDownload, onOpenDocs, onOpenLegal }: AppendixProps) {
  return (
    <div className="cf">
      <DossierStrip page="appendix" />
      <section className="cf-appendix-cover">
        <div className="mono" style={{ fontSize: 12, color: 'var(--muted)' }}>APPENDIX · TECHNICAL FILE · FOR THE CURIOUS</div>
        <h1>The full file.</h1>
        <p>Everything the front page leaves out: how the privacy is enforced, what runs where, the limits of the web app, and how to check every download.</p>
        <ol>
          {PARTS.map((p) => (
            <li key={p.id}><a href={`#/appendix/${p.id}`}><span>{p.title}</span><span>{p.note}</span></a></li>
          ))}
        </ol>
      </section>

      <div className="cf-annex">
        <ValuePillars />
        <ComparisonMatrix />
        <ChecksumsMatrix onDownload={onDownload} />
        <div id="verify"><CliQuickstart /></div>
        <Footer onOpenDocs={onOpenDocs} onOpenLegalModal={onOpenLegal} />
      </div>
    </div>
  )
}
