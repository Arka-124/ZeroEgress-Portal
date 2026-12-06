import { useState } from 'react'
import { useAppVersion } from '../hooks/useAppVersion'
import { PaperDialog } from '../classified/PaperDialog'
import { Tabs } from '../classified/bits'

interface LegalModalProps {
  isOpen: boolean
  initialTab: 'privacy' | 'terms'
  onClose: () => void
}

type LegalTab = 'privacy' | 'terms'

const TABS: readonly { id: LegalTab; label: string }[] = [
  { id: 'privacy', label: 'PRIVACY POLICY' },
  { id: 'terms', label: 'TERMS OF LICENSE' },
]

export function LegalModal({ isOpen, initialTab, onClose }: LegalModalProps) {
  const [tab, setTab] = useState<LegalTab>(initialTab)
  const { majorVersion } = useAppVersion()

  return (
    <PaperDialog
      isOpen={isOpen}
      onClose={onClose}
      kicker="ZEROEGRESS · MIT LICENSE"
      title="Privacy and license terms."
      stamp="PUBLIC RECORD"
      footer={<>
        <span>READ IT ONCE. NOTHING TO SIGN.</span>
        <button type="button" className="b-ink mag" data-cur="CLOSE" onClick={onClose}>Close</button>
      </>}
    >
      <div className="pd-tabs"><Tabs value={tab} options={TABS} onChange={setTab} label="Legal document" /></div>

      <div className="pd-body">
        {tab === 'privacy' && (
          <>
            <h4>Zero-byte egress privacy policy</h4>
            <p>
              ZeroEgress is built on strict local-first execution. Neither the web app nor the Tauri desktop builds upload,
              log, or inspect user files on any remote server.
            </p>
            <ul className="pd-points">
              <li><b>Zero analytics and cookies.</b> This portal uses no tracking cookies, ad pixels, external font CDNs, or third-party analytics SDKs.</li>
              <li><b>Zero outbound requests.</b> The portal bundles its fonts and release metadata locally and performs zero background network requests.</li>
              <li><b>Offline validation.</b> Optional Ed25519 audit keys are verified locally against the shared root public key without network requests.</li>
            </ul>
          </>
        )}

        {tab === 'terms' && (
          <>
            <h4>ZeroEgress software license terms</h4>
            <ul className="pd-points">
              <li><b>Source code.</b> MIT License. You may use, copy, modify and distribute it, including commercially, as long as the copyright notice stays. The desktop installers bundle FFmpeg, a separate program under the GPL; its license ships with it.</li>
              <li><b>Web app (free and open source).</b> All browser utilities on <code>zero-egress.vercel.app</code> are 100% free for personal and commercial use with zero paywalls or account requirements.</li>
              <li><b>Desktop app (free and open source).</b> Standalone Tauri v2 desktop builds for Windows, macOS, and Linux are free to build from source or download from GitHub Releases.</li>
              <li><b>Ed25519 compliance attestation.</b> Organizations using v{majorVersion}.x can optionally verify an Ed25519 organization audit key offline in the app&apos;s Compliance &amp; Audit window. It is an attestation, not a compliance certification.</li>
            </ul>
          </>
        )}
      </div>
    </PaperDialog>
  )
}
