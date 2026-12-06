import { useState } from 'react'
import { useAppVersion } from '../hooks/useAppVersion'
import { DESKTOP_BUNDLES_FFMPEG } from '../data/releases'
import { PaperDialog } from '../classified/PaperDialog'
import { Tabs } from '../classified/bits'

interface DocumentationModalProps {
  isOpen: boolean
  onClose: () => void
}

type DocTab = 'architecture' | 'formats' | 'security' | 'cli'

const TABS: readonly { id: DocTab; label: string }[] = [
  { id: 'architecture', label: 'OFFLINE ARCHITECTURE' },
  { id: 'formats', label: 'CODECS & FORMATS' },
  { id: 'security', label: 'SECURITY & COMPLIANCE' },
  { id: 'cli', label: 'BUILD & VERIFY' },
]

const FORMATS = [
  { name: 'Video', list: 'MP4, WebM, MKV, MOV, AVI, WMV, FLV, 3GP, M4V, MPEG, TS, OGV, animated GIF', engine: 'FFmpeg. Desktop H.264 on NVIDIA, Intel, AMD or Apple GPUs' },
  { name: 'Documents & PDFs', list: 'PDF (Flatten, Sanitize, Strip Metadata), DOCX, XLSX, EPUB, TXT', engine: 'pdf-lib, pdf.js & Tesseract OCR' },
  { name: 'Images', list: 'PNG, JPEG, WebP, AVIF, GIF, BMP, ICO, TIFF; reads PSD, HEIC (where the system can decode it) and camera RAW (CR3, ARW, NEF)', engine: 'canvas, UTIF and a built-in PSD decoder' },
  { name: 'Data & archives', list: 'JSON, CSV, YAML, XLSX; ZIP, TAR, GZ (the desktop app adds 7z, RAR, ISO, ZST and more)', engine: 'fflate and 7-Zip (WebAssembly)' },
]

const COMMANDS = [
  { cmd: 'npm run build', text: 'Type-checks and bundles the offline web app with local pdf.js, FFmpeg WASM, and Tesseract OCR assets.' },
  { cmd: 'npm run tauri build', text: 'Compiles the standalone Tauri v2 desktop binary (Windows, macOS, Linux).' },
  { cmd: 'npm test && npm run lint', text: 'Runs unit tests across engines, DOMPurify sanitization, Ed25519 verification, and networkAuditor.' },
  { cmd: 'sha256sum -c SHA256SUMS.txt --ignore-missing', text: 'Verifies GitHub Release desktop installers against CI-generated SHA-256 checksums.' },
]

export function DocumentationModal({ isOpen, onClose }: DocumentationModalProps) {
  const [tab, setTab] = useState<DocTab>('architecture')
  const { version } = useAppVersion()

  return (
    <PaperDialog
      isOpen={isOpen}
      onClose={onClose}
      wide
      kicker={`DOCUMENT ZE-${version.toUpperCase()} · ARCHITECTURE, FORMATS & SECURITY`}
      title="Documentation."
      stamp="ENGINE MANUAL"
      footer={<>
        <span>ZEROEGRESS ENGINE MANUAL {version.toUpperCase()}</span>
        <button type="button" className="b-ink mag" data-cur="CLOSE" onClick={onClose}>Close</button>
      </>}
    >
      <div className="pd-tabs"><Tabs value={tab} options={TABS} onChange={setTab} label="Documentation section" /></div>

      <div className="pd-body">
        {tab === 'architecture' && (
          <>
            <h4>How ZeroEgress eliminates egress</h4>
            <p>
              ZeroEgress is engineered around a simple thesis: <b>sensitive data should never touch a network interface</b>.
              Traditional web-based converters upload your files to remote cloud buckets (AWS S3, GCP Cloud Storage), where your
              data is vulnerable to misconfigurations, retention policies, and unauthorized inspection.
            </p>
            <div className="ax-code">
              <div className="bar mono"><span>THE ZEROEGRESS EXECUTION CHAIN</span></div>
              <ol className="pd-chain">
                <li>File read from the browser file picker or the local disk; nothing is uploaded</li>
                <li>Processed by WebAssembly (browser) or Rust and {DESKTOP_BUNDLES_FFMPEG ? 'the bundled' : 'system'} FFmpeg (desktop)</li>
                <li>{DESKTOP_BUNDLES_FFMPEG ? 'GPU H.264 encoders (NVENC, Quick Sync, AMF, VideoToolbox) used when a test encode works' : 'GPU encoders (NVENC, VideoToolbox, QuickSync) used when FFmpeg reports them'}</li>
                <li>Result saved to a local path or downloaded from an in-memory blob URL</li>
                <li>Content-Security-Policy (default-src &apos;self&apos;) blocks requests to any other origin</li>
              </ol>
            </div>
            <p>
              In the web app, execution runs inside sandboxed WebAssembly threads in the browser, using the HTML5 File System
              Access API. In the desktop app, the webview runs under the same policy and the Rust backend includes no HTTP client at all.
            </p>
          </>
        )}

        {tab === 'formats' && (
          <>
            <h4>Supported formats and hardware engines</h4>
            <div className="pd-grid">
              {FORMATS.map((f) => (
                <div key={f.name} className="pd-card">
                  <b>{f.name}</b>
                  <p className="mono">{f.list}</p>
                  <span className="mono eng">ENGINE: {f.engine}</span>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === 'security' && (
          <>
            <h4>Security model and compliance</h4>
            <p>
              Because files are processed on your device and never uploaded, ZeroEgress helps you keep sensitive documents under
              rules such as <b>GDPR and HIPAA</b>. It is not certified under any compliance framework, so your organisation stays
              responsible for its own compliance.
            </p>
            <ul className="pd-points">
              <li><b>Zero analytics or crash reporting.</b> No Bugsnag, Sentry, Google Analytics or Segment. Errors are never reported anywhere: nothing about your usage leaves your device.</li>
              <li><b>Ed25519 audit keys.</b> Optional organization audit keys are checked offline with RFC 8032 Ed25519 against <code>rootPublicKey.json</code>, with no network request.</li>
              <li><b>Public builds.</b> Installers are built by GitHub Actions from the tagged source, and every release publishes a <code>SHA256SUMS.txt</code>, so you can check a download is the exact published file, or build it yourself from source.</li>
            </ul>
          </>
        )}

        {tab === 'cli' && (
          <>
            <h4>Local build and verification commands</h4>
            <div className="pd-cmds">
              {COMMANDS.map((c) => (
                <div key={c.cmd} className="pd-cmd">
                  <code className="mono">$ {c.cmd}</code>
                  <p>{c.text}</p>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </PaperDialog>
  )
}
