import { useState } from 'react'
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

  const handleOpenLegalModal = (tab: 'privacy' | 'terms') => {
    setLegalModalTab(tab)
    setIsLegalModalOpen(true)
  }

  const pageProps = {
    onDownload: handleDownloadRelease,
    onOpenDocs: () => setIsDocsModalOpen(true),
    onOpenLegal: handleOpenLegalModal,
  }

  return (
    <>
      {/* Home: the short, playful "classified file". Appendix: every technical detail. */}
      {route.page === 'appendix' ? <Appendix {...pageProps} /> : <ClassifiedHome {...pageProps} />}

      <DocumentationModal
        isOpen={isDocsModalOpen}
        onClose={() => setIsDocsModalOpen(false)}
      />

      <LegalModal
        key={`${legalModalTab}-${isLegalModalOpen ? 'open' : 'closed'}`}
        isOpen={isLegalModalOpen}
        initialTab={legalModalTab}
        onClose={() => setIsLegalModalOpen(false)}
      />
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
