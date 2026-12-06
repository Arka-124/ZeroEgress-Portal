import { useState } from 'react'
import { CopyButton, Tabs, TypedHeading } from '../bits'

type Tab = 'build' | 'verify' | 'audit'

const SNIPPETS: Record<Tab, string> = {
  build: `# Clone and build the ZeroEgress web app or desktop app from source
git clone https://github.com/Arka-124/ZeroEgress.git
cd ZeroEgress
npm install
npm run build            # Builds the offline web app in dist/
npm run tauri build      # Compiles the desktop installer in src-tauri/target/`,
  verify: `# Verify downloaded GitHub release files against SHA256SUMS.txt
# Linux / macOS:
sha256sum -c SHA256SUMS.txt --ignore-missing

# Windows PowerShell:
Get-FileHash .\\ZeroEgress_*_x64-setup.exe -Algorithm SHA256`,
  audit: `# Verify tests, TypeScript checks, and zero-vulnerability production deps
npm test                 # 66 unit tests (archives, PDF, OCR, crypto, auditor)
npm run lint             # Oxlint with no-explicit-any enforcement
npm audit --omit=dev     # 0 production vulnerabilities`,
}

/** Splits a shell snippet into comment and command spans for the ink code block. */
function Shell({ code }: { code: string }) {
  return (
    <pre>
      {code.split('\n').map((line, i) => {
        const hash = line.indexOf('#')
        const cmd = hash === -1 ? line : line.slice(0, hash)
        const comment = hash === -1 ? '' : line.slice(hash)
        return <span key={i}>{cmd}{comment && <span className="c">{comment}</span>}{'\n'}</span>
      })}
    </pre>
  )
}

/** Appendix D: build it from source, run the checks, verify the checksums. */
export function PartBuild() {
  const [tab, setTab] = useState<Tab>('build')
  return (
    <section className="ax-part" id="verify" data-page="PART D">
      <span className="ax-letter plx" data-d="0.18" aria-hidden="true">D</span>
      <div className="sec-h">
        <div className="k mono">APPENDIX D · REPRODUCIBLE SOURCE · BUILD AND VERIFY</div>
        <TypedHeading text="Build, audit and verify it yourself." />
      </div>
      <p className="ax-lede">
        ZeroEgress is open source. Build the web app or the Tauri desktop app from source, run the full test
        suite, and verify the release checksums offline.
      </p>

      <div className="ax-terminal reveal">
        <div className="ax-check-head">
          <Tabs value={tab} onChange={setTab} label="Commands" options={[
            { id: 'build', label: 'SOURCE BUILD' },
            { id: 'verify', label: 'VERIFY SHA-256' },
            { id: 'audit', label: 'TEST & AUDIT' },
          ]} />
          <CopyButton text={SNIPPETS[tab]} what="commands" />
        </div>
        <div className="ax-code big"><Shell code={SNIPPETS[tab]} /></div>
        <ul className="ax-facts mono">
          <li>✓ ZERO OUTBOUND NETWORK REQUESTS AT RUNTIME</li>
          <li>✓ GITHUB ACTIONS CI AND RELEASE PIPELINE</li>
          <li>✓ TAURI V2 + RUST DESKTOP TARGET</li>
        </ul>
      </div>
    </section>
  )
}
