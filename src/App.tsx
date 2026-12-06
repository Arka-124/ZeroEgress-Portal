import { useCallback, useState } from 'react'
import { ToastProvider } from './components/Toast'
import { useToast } from './context/ToastContext'
import { DocumentationModal } from './components/DocumentationModal'
import { LegalModal } from './components/LegalModal'
import { ClassifiedHome } from './classified/ClassifiedHome'
import { Appendix } from './classified/Appendix'
import { useHashRoute } from './hooks/useHashRoute'
import type { BinaryRelease } from './types'
import './classified/classified.css'

function PortalContent() {
  const { showToast } = useToast()
  const route = useHashRoute()
  const [isDocsModalOpen, setIsDocsModalOpen] = useState(false)
  const [isLegalModalOpen, setIsLegalModalOpen] = useState(false)
  const [legalModalTab, setLegalModalTab] = useState<'privacy' | 'terms'>('privacy')

  // GitHub serves release files as attachments, so following the link downloads the file
  // and the portal stays open.
  const handleDownloadRelease = (release: BinaryRelease) => {
    const link = document.createElement('a')
    link.href = release.downloadUrl
    link.rel = 'noopener'
    document.body.appendChild(link)
    link.click()
    link.remove()
    showToast(
      `Downloading ${release.fileName} (${release.fileSize})`,
      `SHA-256 ${release.sha256.slice(0, 12)}…${release.sha256.slice(-6)}: check it against the checksums in the appendix before installing.`,
      'success'
    )
  }

  // Stable, so the dialogs' Escape/focus effects don't re-run on every render.
  const closeDocs = useCallback(() => setIsDocsModalOpen(false), [])
  const closeLegal = useCallback(() => setIsLegalModalOpen(false), [])

  const handleOpenLegalModal = (tab: 'privacy' | 'terms') => {
    setLegalModalTab(tab)
    setIsLegalModalOpen(true)
  }

  const pageProps = {
    onDownload: handleDownloadRelease,
    onOpenDocs: () => setIsDocsModalOpen(true),
    onOpenLegal: handleOpenLegalModal,
  }

  const modals = (
    <>
      <DocumentationModal
        isOpen={isDocsModalOpen}
        onClose={closeDocs}
      />
      <LegalModal
        key={`${legalModalTab}-${isLegalModalOpen ? 'open' : 'closed'}`}
        isOpen={isLegalModalOpen}
        initialTab={legalModalTab}
        onClose={closeLegal}
      />
    </>
  )

  return (
    <>
      {/* Home: the short, playful "classified file". Appendix: every technical detail. */}
      {route.page === 'appendix'
        ? <Appendix {...pageProps}>{modals}</Appendix>
        : <ClassifiedHome {...pageProps}>{modals}</ClassifiedHome>}
    </>
  )
}

export function App() {
  return (
    <ToastProvider>
      <PortalContent />
    </ToastProvider>
  )
}

export default App
