import { useState } from 'react'
import { BINARY_RELEASES, CHECKSUMS_URL, RELEASE_VERSION } from '../../data/releases'
import type { BinaryRelease, PlatformKey } from '../../types'
import { CopyButton, Tabs, TypedHeading } from '../bits'

type PlatformFilter = PlatformKey | 'all'
type VerifyTab = 'windows' | 'unix' | 'sums'

/** Appendix C: every installer of the published release, its SHA-256, and how to check it. */
export function PartDownloads({ onDownload }: { onDownload: (release: BinaryRelease) => void }) {
  const [platform, setPlatform] = useState<PlatformFilter>('all')
  const [search, setSearch] = useState('')
  const [verify, setVerify] = useState<VerifyTab>('windows')

  const byId = (id: string) => BINARY_RELEASES.find((r) => r.id === id) ?? BINARY_RELEASES[0]
  const winExe = byId('win-exe'), macArm = byId('mac-arm64'), appImage = byId('linux-appimage')
  const needle = search.trim().toLowerCase()
  const rows = BINARY_RELEASES.filter((r) =>
    (platform === 'all' || r.platform === platform) &&
    [r.fileName, r.platformName, r.arch, r.format].some((f) => f.toLowerCase().includes(needle)))

  return (
    <section className="ax-part" id="downloads" data-page="PART C">
      <span className="ax-letter plx" data-d="0.18" aria-hidden="true">C</span>
      <div className="sec-h">
        <div className="k mono">APPENDIX C · CRYPTOGRAPHIC INTEGRITY · OFFICIAL BINARIES</div>
        <TypedHeading text="Every installer, and its fingerprint." />
      </div>
      <p className="ax-lede">
        The ZeroEgress <b className="mono">v{RELEASE_VERSION}</b> installers, built in public from the source code by the
        release workflow on GitHub Actions. Check the SHA-256 before installing.
      </p>

      <div className="ax-notice reveal">
        <div className="stamp" data-on-view aria-hidden="true">UNSIGNED</div>
        <div className="mono t">NOTICE · THE INSTALLERS ARE NOT CODE-SIGNED YET</div>
        <p><b>Windows:</b> SmartScreen may say it protected your PC. Click <span className="mono">More info</span>, then <span className="mono">Run anyway</span>.</p>
        <p><b>macOS:</b> if it says the app can&apos;t be verified, open <span className="mono">System Settings → Privacy &amp; Security</span> and click <span className="mono">Open Anyway</span>.</p>
        <p className="dim">
          Signing certificates cost money; until then, compare the file&apos;s SHA-256 with the list below
          (<span className="mono">Get-FileHash</span> on Windows, <span className="mono">shasum -a 256</span> on macOS and Linux).
        </p>
      </div>

      <div className="ax-controls">
        <Tabs value={platform} onChange={setPlatform} label="Platform" options={[
          { id: 'all', label: `ALL (${BINARY_RELEASES.length})` },
          { id: 'windows', label: 'WINDOWS' },
          { id: 'macos', label: 'MACOS' },
          { id: 'linux', label: 'LINUX' },
        ]} />
        <label className="ax-search mono">
          <span>SEARCH</span>
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="package or arch" />
        </label>
      </div>

      <div className="ax-ledger ax-dl">
        <div className="ax-head mono" aria-hidden="true">
          <span>PLATFORM</span><span>FILE</span><span>SIZE</span><span>SHA-256</span><span />
        </div>
        {rows.length === 0 && <div className="ax-empty mono">NO INSTALLER MATCHES “{search}”.</div>}
        {rows.map((r) => (
          <div className="ax-row" key={r.id}>
            <div className="feat">
              <b>{r.platformName} <span className="chip mono">{r.arch}</span></b>
              <span className="cat mono">{r.recommendedFor}</span>
            </div>
            <div data-label="FILE" className="file">
              <span className="mono name" title={r.fileName}>{r.fileName}</span>
              <span className="cat mono">{r.format}</span>
            </div>
            <div data-label="SIZE" className="mono">{r.fileSize}</div>
            <div data-label="SHA-256" className="sha">
              <span className="mono" title={r.sha256}>{r.sha256.slice(0, 10)}…{r.sha256.slice(-6)}</span>
              <CopyButton text={r.sha256} what={`SHA-256 of ${r.fileName}`} />
            </div>
            <div className="act">
              <button type="button" className="b-ink mag" data-cur="GET IT" onClick={() => onDownload(r)}>Download</button>
            </div>
          </div>
        ))}
      </div>

      <div className="ax-check reveal" id="cli">
        <div className="ax-check-head">
          <h3>How to check a download</h3>
          <Tabs value={verify} onChange={setVerify} label="Verification commands" options={[
            { id: 'windows', label: 'POWERSHELL' },
            { id: 'unix', label: 'MACOS / LINUX' },
            { id: 'sums', label: 'SHA256SUMS.TXT' },
          ]} />
        </div>
        <div className="ax-code">
          {verify === 'windows' && (
            <pre><span className="c"># In the Downloads folder; prints True when the file is intact:</span>{'\n'}
(<span className="k">Get-FileHash</span> .\{winExe.fileName} -Algorithm SHA256).Hash -eq &apos;{winExe.sha256}&apos;</pre>
          )}
          {verify === 'unix' && (
            <pre><span className="c"># macOS; prints OK when the file is intact:</span>{'\n'}
echo &apos;{macArm.sha256}  {macArm.fileName}&apos; | <span className="k">shasum</span> -a 256 -c{'\n'}
<span className="c"># Linux:</span>{'\n'}
echo &apos;{appImage.sha256}  {appImage.fileName}&apos; | <span className="k">sha256sum</span> -c</pre>
          )}
          {verify === 'sums' && (
            <pre><span className="c"># Download </span><a href={CHECKSUMS_URL} className="k ink-link">SHA256SUMS.txt</a><span className="c"> next to the installers, then:</span>{'\n'}
<span className="k">sha256sum</span> -c SHA256SUMS.txt --ignore-missing</pre>
          )}
        </div>
      </div>
    </section>
  )
}
