import { useMemo, useRef } from 'react'
import { BINARY_RELEASES, RELEASE_VERSION, WEB_APP_URL } from '../data/releases'
import { detectUserOS } from '../utils/osDetection'
import type { BinaryRelease, PlatformKey } from '../types'
import { DossierStrip } from './DossierStrip'
import { DossierFooter } from './DossierFooter'
import { useDossierEffects } from './useDossierEffects'

interface ClassifiedHomeProps {
  onDownload: (release: BinaryRelease) => void
  onOpenDocs: () => void
  onOpenLegal: (tab: 'privacy' | 'terms') => void
}

const HEADLINE = 'Your files never leave your device.'

/** A heading that types itself out when it scrolls into view; screen readers get the whole text at once. */
function TypedHeading({ text }: { text: string }) {
  return (
    <h2 data-type aria-label={text}>
      <span className="tw" aria-hidden="true" />
    </h2>
  )
}

const EXHIBITS = [
  { r: '-3deg', pos: { left: 0, top: 30 }, ex: 'A', big: '36', title: 'PDF tools', text: 'Merge, split, sign, OCR, compress.', section: 'features' },
  { r: '2.5deg', pos: { left: '36%', top: 0 }, ex: 'B', big: '114', title: 'Formats', text: 'Documents, images, audio, video, archives.', section: 'features' },
  { r: '-2deg', pos: { right: 0, top: 60 }, ex: 'C', tag: 'DESKTOP', title: 'Verified redaction', text: 'Removed from the page, then re-read to prove it.', section: 'features' },
  { r: '3deg', pos: { left: '14%', top: 340 }, ex: 'D', tag: 'DESKTOP', title: 'Works offline', text: 'No connection needed. No size limits either.', section: 'compare' },
  { r: '-2.5deg', pos: { left: '56%', top: 370 }, ex: 'E', tag: 'DESKTOP', title: 'Receipts', text: 'A SHA-256 record of every file a job touched.', section: 'features' },
] as const

const HANDED_OVER = [
  ['Your file.', 'THE WHOLE THING'],
  ['Its metadata.', 'AUTHOR, GPS, DATES'],
  ['Your IP address.', 'WHERE YOU ARE'],
  ['Hours on their disk.', 'BEFORE DELETION'],
] as const

/** One installer per platform on the form; the rest (.msi, .deb) are in the appendix. */
const FORM_ROWS: { id: string; label: string; platform: PlatformKey }[] = [
  { id: 'win-exe', label: 'Windows', platform: 'windows' },
  { id: 'mac-arm64', label: 'macOS · Apple Silicon', platform: 'macos' },
  { id: 'mac-x64', label: 'macOS · Intel', platform: 'macos' },
  { id: 'linux-appimage', label: 'Linux', platform: 'linux' },
]

export function ClassifiedHome({ onDownload, onOpenDocs, onOpenLegal }: ClassifiedHomeProps) {
  const root = useRef<HTMLDivElement>(null)
  useDossierEffects(root)

  const os = useMemo(() => detectUserOS(), [])
  const primary = BINARY_RELEASES.find((r) => r.id === os.releaseId) ?? BINARY_RELEASES[0]
  const rows = useMemo(() => {
    const list = FORM_ROWS
      .map((row) => ({ ...row, release: BINARY_RELEASES.find((r) => r.id === row.id) }))
      .filter((row): row is typeof row & { release: BinaryRelease } => !!row.release)
    // The visitor's own system goes first.
    return [...list.filter((r) => r.platform === os.platform), ...list.filter((r) => r.platform !== os.platform)]
  }, [os.platform])

  return (
    <div className="cf" ref={root} id="top">
      <div className="cf-progress" aria-hidden="true" />
      <div className="cf-cursor" aria-hidden="true" />
      <div className="cf-coord" aria-hidden="true" />
      <DossierStrip page="home" />

      <main>
        {/* PAGE 01 · the cover */}
        <section className="cf-hero" data-page="01" aria-label="ZeroEgress">
          <div className="prop p-photo" data-d="0.35" style={{ right: '6vw', top: '13vh' }}>
            <div className="polaroid">
              <img src="/screenshots/web-app-converter.png" alt="The ZeroEgress web app" width="230" height="150" />
              <p>EXHIBIT 0 · THE APP<br />LOCATION: YOUR DEVICE</p>
            </div>
          </div>
          <div className="prop p-sticky" data-d="0.6" style={{ right: '30vw', bottom: '14vh' }}>
            <div className="sticky">NO UPLOADS.<br />NO ACCOUNT.<br />NO KIDDING.</div>
          </div>
          <div className="prop p-coffee" data-d="0.15" style={{ right: '22vw', top: '30vh' }}><div className="coffee" /></div>
          <div className="prop p-tape" data-d="0.8" style={{ right: '13vw', top: '11vh' }}><div className="tape" /></div>

          <h1>
            {HEADLINE.split(' ').map((word, i) => (
              <span key={i}>
                <span className="w" data-cur="REDACT">{word}</span>{' '}
              </span>
            ))}
          </h1>
          <p className="hint mono">↳ <span className="on-hover">HOVER</span><span className="on-touch">TAP</span> ANY WORD TO REDACT IT. THAT&apos;S ONE OF 36 TOOLS.</p>
          <div className="ctas">
            {primary && (
              <button type="button" className="b-ink mag" data-cur="GET IT" onClick={() => onDownload(primary)}>
                Download for {os.label} <small>{primary.fileSize}</small>
              </button>
            )}
            <a href={WEB_APP_URL} className="b-line mag" data-cur="OPEN">Open the web app</a>
          </div>
          <p className="sub mono">
            FREE · OPEN SOURCE (MIT) · V{RELEASE_VERSION} · <a href="#release" className="ink-link" data-cur="OPEN">OTHER SYSTEMS</a>
          </p>
          <div className="stamp hero-stamp" aria-hidden="true">PROCESSED<br />LOCALLY</div>
          <div className="zeros mono">
            <span><b>0</b> BYTES UPLOADED</span>
            <span><b>0</b> TRACKERS</span>
            <span><b>0</b> ACCOUNTS</span>
            <span><b>₹0</b> FOREVER</span>
          </div>
        </section>

        {/* PAGE 02 · evidence board */}
        <section className="cf-board-sec" id="evidence" data-page="02">
          <div className="sec-h">
            <div className="k mono">PAGE 02 · EVIDENCE</div>
            <TypedHeading text="Everything points to your device." />
          </div>
          <div className="cf-board">
            <svg className="cf-string" aria-hidden="true"><path fill="none" stroke="#c8102e" strokeWidth="2" /></svg>
            {EXHIBITS.map((c) => (
              <a key={c.ex} href={`#/appendix/${c.section}`} className="card tilt" data-cur={`EXHIBIT ${c.ex}`}
                 style={{ ['--r' as string]: c.r, ...c.pos }}>
                <span className="pin" aria-hidden="true" />
                <span className="ex mono"><span>EXHIBIT {c.ex}</span>{'tag' in c && <span>{c.tag}</span>}</span>
                {'big' in c && <div className="big">{c.big}</div>}
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </a>
            ))}
          </div>
          <a href="#/appendix/features" className="more mono" data-cur="READ">↳ FULL FEATURE FILE IN THE APPENDIX</a>
        </section>

        {/* PAGE 03 · hidden ink */}
        <section className="cf-uv" data-page="03" data-dark>
          <div className="sec-h">
            <div className="k mono">PAGE 03 · HIDDEN INK · MOVE YOUR CURSOR</div>
            <TypedHeading text="What an upload hands over." />
          </div>
          <div className="uvwrap">
            <p className="uvlist base">
              {HANDED_OVER.map(([line, note]) => <span key={line}>{line} <em>{note}</em><br /></span>)}
            </p>
            <p className="uvlist lit" aria-hidden="true">
              {HANDED_OVER.map(([line, note]) => <span key={line}>{line} <em>{note}</em><br /></span>)}
            </p>
          </div>
          <p className="verdict">What ZeroEgress takes: <b>nothing.</b></p>
          <a href="#/appendix/compare" className="more mono" data-cur="READ">↳ HOW THAT IS ENFORCED, IN THE APPENDIX</a>
        </section>

        {/* PAGE 04 · redaction, driven by the scroll */}
        <section className="cf-redact" data-page="04">
          <div className="pin-wrap">
            <div className="side">
              <div className="mono" style={{ fontSize: 12, color: 'var(--muted)' }}>PAGE 04 · DEMONSTRATION</div>
              <h2>Keep scrolling. Watch it disappear.</h2>
              <p>Verified redaction deletes the text under each bar, then reads the file again to prove it&apos;s gone.</p>
              <div className="meter mono">REDACTED: <b className="cf-redact-count">0</b> / 6</div>
            </div>
            <div className="doc" aria-label="A sample medical report being redacted">
              <div className="hdr mono"><span>MEDICAL_REPORT_FINAL.PDF</span><span>PAGE 1 OF 3</span></div>
              Patient <span className="r">Riya Sharma</span>, age <span className="r">34</span>, was seen at{' '}
              <span className="r">City General Hospital</span> on 12 March. Insurance ID <span className="r">LIC-4417-2290</span>.
              Contact <span className="r">+91 98200 41177</span> or <span className="r">riya.s@mail.com</span> for follow-up.
              The scan showed no concerns and no further visits are needed.
              <div className="stamp" aria-hidden="true">VERIFIED<br />TEXT REMOVED</div>
            </div>
          </div>
        </section>

        {/* PAGE 05 · downloads */}
        <section className="cf-release" id="release" data-page="05">
          <div className="form">
            <div className="mono" style={{ fontSize: 12, color: 'var(--muted)' }}>PAGE 05 · RELEASE FORM ZE-{RELEASE_VERSION}</div>
            <h2>Approved for release.</h2>
            {rows.map(({ id, label, platform, release }) => (
              <div className="row" key={id}>
                <span>{label}{platform === os.platform && <span className="you mono">YOUR SYSTEM</span>}</span>
                <span className="mono">{release.format.split(' ')[0].toUpperCase()} · {release.fileSize}</span>
                <button type="button" className="b-ink mag" data-cur="SIGN" onClick={() => onDownload(release)}>Download</button>
              </div>
            ))}
            <div className="row">
              <span>Any browser</span>
              <span className="mono">NO INSTALL</span>
              <a href={WEB_APP_URL} className="b-line mag" data-cur="OPEN">Open web app</a>
            </div>
            <div className="sig mono">
              <a href="#/appendix/downloads" className="ink-link" data-cur="READ">.MSI, .DEB AND SHA-256 CHECKSUMS →</a>
              <span>COST: ₹0 · LICENSE: MIT</span>
            </div>
            <div className="stamp" aria-hidden="true">APPROVED</div>
          </div>
        </section>
      </main>

      <DossierFooter onOpenDocs={onOpenDocs} onOpenLegal={onOpenLegal} />
    </div>
  )
}
