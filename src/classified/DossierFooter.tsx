import { GITHUB_REPO_URL, PORTAL_REPO_URL, WEB_APP_URL } from '../data/releases'
import { useAppVersion } from '../hooks/useAppVersion'

interface DossierFooterProps {
  onOpenDocs: () => void
  onOpenLegal: (tab: 'privacy' | 'terms') => void
}

export function DossierFooter({ onOpenDocs, onOpenLegal }: DossierFooterProps) {
  const { version } = useAppVersion()
  return (
    <footer className="cf-footer mono">
      <span>ZEROEGRESS {version.toUpperCase()} · 0 BYTES UPLOADED · END OF FILE</span>
      <nav aria-label="Footer">
        <a href="#/appendix" data-cur="READ">APPENDIX</a>
        <button type="button" onClick={onOpenDocs} data-cur="READ">DOCS</button>
        <a href={WEB_APP_URL} data-cur="OPEN">WEB APP</a>
        <a href={GITHUB_REPO_URL} data-cur="OPEN">SOURCE</a>
        <a href={PORTAL_REPO_URL} data-cur="OPEN">SITE SOURCE</a>
        <button type="button" onClick={() => onOpenLegal('privacy')} data-cur="READ">PRIVACY</button>
        <button type="button" onClick={() => onOpenLegal('terms')} data-cur="READ">TERMS</button>
      </nav>
    </footer>
  )
}
