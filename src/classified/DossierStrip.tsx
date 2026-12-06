import { WEB_APP_URL } from '../data/releases'

interface DossierStripProps {
  page: 'home' | 'appendix'
}

/** The fixed case-file header. On the home page the page number follows the scroll. */
export function DossierStrip({ page }: DossierStripProps) {
  return (
    <header className="cf-strip mono">
      <a href="#" data-cur="TOP" aria-label="ZeroEgress home">
        <b>ZEROEGRESS</b>
        <span className="hide-sm"> // {page === 'home' ? <>PAGE <b className="cf-page-no">01</b> / 05</> : <>APPENDIX · <b className="cf-page-no">INDEX</b></>}</span>
      </a>
      <nav aria-label="Main">
        {page === 'home' ? (
          <>
            <a href="#evidence" className="hide-sm" data-cur="OPEN">EVIDENCE</a>
            <a href="#release" data-cur="OPEN">DOWNLOAD</a>
            <a href="#/appendix" data-cur="READ">APPENDIX</a>
          </>
        ) : (
          <>
            <a href="#" data-cur="BACK">← THE FILE</a>
            <a href="#/appendix/compare" className="hide-sm" data-cur="OPEN">COMPARE</a>
            <a href="#/appendix/downloads" className="hide-sm" data-cur="OPEN">INSTALLERS</a>
          </>
        )}
        <a href={WEB_APP_URL} className="pill" data-cur="OPEN">WEB APP</a>
      </nav>
    </header>
  )
}
