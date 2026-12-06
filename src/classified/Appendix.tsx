import { useRef, type ReactNode } from 'react'
import { RELEASE_VERSION } from '../data/releases'
import type { BinaryRelease } from '../types'
import { DossierStrip } from './DossierStrip'
import { DossierFooter } from './DossierFooter'
import { useDossierEffects } from './useDossierEffects'
import { PartFeatures } from './appendix/PartFeatures'
import { PartCompare } from './appendix/PartCompare'
import { PartDownloads } from './appendix/PartDownloads'
import { PartBuild } from './appendix/PartBuild'

interface AppendixProps {
  onDownload: (release: BinaryRelease) => void
  onOpenDocs: () => void
  onOpenLegal: (tab: 'privacy' | 'terms') => void
  /** Pop-ups, rendered inside the page so its cursor and styles apply to them. */
  children?: ReactNode
}

const PARTS = [
  { id: 'features', letter: 'A', title: 'How each part works', note: '6 FEATURES, IN FULL' },
  { id: 'compare', letter: 'B', title: 'Web app vs desktop app', note: 'EVERY DIFFERENCE' },
  { id: 'downloads', letter: 'C', title: 'Every installer and its SHA-256', note: `V${RELEASE_VERSION}` },
  { id: 'verify', letter: 'D', title: 'Build and verify it yourself', note: 'SOURCE' },
]

/** The technical file: everything the home page leaves out, in the same paper-and-ink style. */
export function Appendix({ onDownload, onOpenDocs, onOpenLegal, children }: AppendixProps) {
  const root = useRef<HTMLDivElement>(null)
  useDossierEffects(root)

  return (
    <div className="cf" ref={root}>
      <div className="cf-progress" aria-hidden="true" />
      <div className="cf-cursor" aria-hidden="true" />
      <div className="cf-coord" aria-hidden="true" />
      <DossierStrip page="appendix" />

      <main>
        <section className="ax-cover" data-page="INDEX">
          <div className="prop p-sticky" data-d="0.5" style={{ right: '9vw', top: '18vh' }}>
            <div className="sticky">FOR THE<br />CURIOUS.<br />AND THE<br />SKEPTICAL.</div>
          </div>
          <div className="prop p-coffee" data-d="0.2" style={{ right: '22vw', top: '46vh' }}><div className="coffee" /></div>
          <div className="mono k">APPENDIX · TECHNICAL FILE ZE-{RELEASE_VERSION}</div>
          <h1>The full file.</h1>
          <p>Everything the front page leaves out: how the privacy is enforced, what runs where, the limits of the web app, and how to check every download.</p>
          <ol className="ax-index">
            {PARTS.map((p) => (
              <li key={p.id}>
                <a href={`#/appendix/${p.id}`} data-cur={`PART ${p.letter}`}>
                  <span className="l">{p.letter}</span>
                  <span className="t">{p.title}</span>
                  <span className="n mono">{p.note}</span>
                  <span className="arr" aria-hidden="true">→</span>
                </a>
              </li>
            ))}
          </ol>
          <div className="stamp ax-cover-stamp" data-on-view aria-hidden="true">DECLASSIFIED</div>
        </section>

        <PartFeatures />
        <PartCompare />
        <PartDownloads onDownload={onDownload} />
        <PartBuild />
      </main>

      <DossierFooter onOpenDocs={onOpenDocs} onOpenLegal={onOpenLegal} />
      {children}
    </div>
  )
}
