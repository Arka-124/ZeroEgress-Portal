import { GITHUB_REPO_URL, PORTAL_REPO_URL, WEB_APP_URL } from '../data/releases'
import { useAppVersion } from '../hooks/useAppVersion'

interface DossierFooterProps {
  onOpenDocs: () => void
  onOpenLegal: (tab: 'privacy' | 'terms') => void
}

const CURRENT_YEAR = 2026

/** The footer of both pages: the brand line, every product, platform and source link, and the legal links. */
export function DossierFooter({ onOpenDocs, onOpenLegal }: DossierFooterProps) {
  const { version } = useAppVersion()
  return (
    <footer className="ax-footer">
      <div className="cols">
        <div className="brand">
          <b>ZeroEgress <span className="mono">{version}</span></b>
          <p>
            Private PDF and file tools. Everyday tools run in your browser; the free desktop app adds the pro
            tools and removes every limit. Your files never leave your device. MIT licensed.
          </p>
          <span className="status mono"><i aria-hidden="true" />FILES STAY ON YOUR DEVICE · UPLOADS: 0 B</span>
        </div>
        <nav aria-label="Product">
          <h5 className="mono">PRODUCT</h5>
          <a href="#/appendix/features" data-cur="READ">How it works</a>
          <a href="#/appendix/compare" data-cur="READ">Web vs desktop</a>
          <a href="#/appendix/downloads" data-cur="READ">Release files</a>
          <a href={WEB_APP_URL} data-cur="OPEN">Open the free web app ↗</a>
        </nav>
        <nav aria-label="Platforms">
          <h5 className="mono">PLATFORMS</h5>
          <a href="#/appendix/downloads" data-cur="GET IT">Windows (.exe / .msi)</a>
          <a href="#/appendix/downloads" data-cur="GET IT">macOS (Apple Silicon .dmg)</a>
          <a href="#/appendix/downloads" data-cur="GET IT">macOS (Intel .dmg)</a>
          <a href="#/appendix/downloads" data-cur="GET IT">Linux (.AppImage / .deb)</a>
        </nav>
        <nav aria-label="Source and docs">
          <h5 className="mono">SOURCE &amp; DOCS</h5>
          <button type="button" onClick={onOpenDocs} data-cur="READ">Architecture documentation</button>
          <button type="button" onClick={onOpenDocs} data-cur="READ">Network verification guide</button>
          <a href={GITHUB_REPO_URL} data-cur="OPEN">App source ↗</a>
          <a href={PORTAL_REPO_URL} data-cur="OPEN">Site source ↗</a>
        </nav>
      </div>
      <div className="bottom mono">
        <span>© {CURRENT_YEAR} ARKA DATTA · OPEN SOURCE, MIT LICENSE · END OF FILE</span>
        <span className="links">
          <button type="button" onClick={() => onOpenLegal('privacy')} data-cur="READ">PRIVACY POLICY</button>
          <button type="button" onClick={() => onOpenLegal('terms')} data-cur="READ">TERMS OF LICENSE</button>
          <a href={GITHUB_REPO_URL} data-cur="OPEN">GITHUB</a>
        </span>
      </div>
    </footer>
  )
}
