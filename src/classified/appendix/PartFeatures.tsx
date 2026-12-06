import { DESKTOP_SELF_UPDATES, VALUE_PILLARS } from '../../data/releases'
import { CopyButton, TypedHeading } from '../bits'

const TILT = ['-.6deg', '.5deg', '.4deg', '-.5deg', '-.3deg', '.6deg']

/** Appendix A: the six features in full, each a case note with its stats and verification log. */
export function PartFeatures() {
  return (
    <section className="ax-part" id="features" data-page="PART A">
      <span className="ax-letter plx" data-d="0.18" aria-hidden="true">A</span>
      <div className="sec-h">
        <div className="k mono">APPENDIX A · ENGINEERING ARCHITECTURE · WHY NATIVE MATTERS</div>
        <TypedHeading text="Built for local hardware. Not the cloud." />
      </div>
      <p className="ax-lede">
        The web app runs instantly inside your browser, while the Tauri desktop app streams large files
        directly off disk without leaking a single byte of telemetry.
      </p>

      <div className="ax-notes">
        {VALUE_PILLARS.map((p, i) => (
          <article key={p.id} className="ax-note reveal" style={{ ['--r' as string]: TILT[i % TILT.length] }}>
            <div className="lbl mono"><span>A.{i + 1}</span><span>{p.badge.toUpperCase()}</span></div>
            <h3>{p.title}</h3>
            <p className="tagline">{p.tagline}</p>
            <p>{p.description}</p>
            <dl className="ax-stats">
              {p.stats.map((s) => (
                <div key={s.label}><dt className="mono">{s.label.toUpperCase()}</dt><dd className="mono">{s.value}</dd></div>
              ))}
            </dl>
            {p.codeSnippet && (
              <div className="ax-code">
                <div className="bar mono"><span>VERIFICATION LOG</span><CopyButton text={p.codeSnippet} what={`${p.title} snippet`} /></div>
                <pre>{p.codeSnippet}</pre>
              </div>
            )}
          </article>
        ))}
      </div>

      <aside className="ax-memo reveal">
        <div className="mono k">MEMO · TO WHOEVER IS SKEPTICAL</div>
        <h4>Don&apos;t trust us. Inspect the sockets yourself.</h4>
        <p>
          ZeroEgress binaries contain zero analytics SDKs or telemetry pings. Monitor the process with{' '}
          <code>netstat</code>, <code>lsof</code> or Wireshark to confirm zero egress
          {DESKTOP_SELF_UPDATES ? ' (turn off update checks under Architecture → Updates first; they are the desktop app’s only request)' : ''}.
        </p>
        <a href="#/appendix/verify" className="b-ink mag" data-cur="OPEN">Run the network audit guide →</a>
      </aside>
    </section>
  )
}
