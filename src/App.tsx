import { useState } from 'react'
import { ToastProvider } from './components/Toast'
import { useToast } from './context/ToastContext'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { ValuePillars } from './components/ValuePillars'
import { ComparisonMatrix } from './components/ComparisonMatrix'
import { PricingSection } from './components/PricingSection'
import { ChecksumsMatrix } from './components/ChecksumsMatrix'
import { CliQuickstart } from './components/CliQuickstart'
import { Footer } from './components/Footer'
import { LicenseModal } from './components/LicenseModal'
import { DocumentationModal } from './components/DocumentationModal'
import { LegalModal } from './components/LegalModal'
import { GITHUB_RELEASES_URL } from './data/releases'
import type { BinaryRelease } from './types'

function PortalContent() {
  const { showToast } = useToast()
  const [isLicenseModalOpen, setIsLicenseModalOpen] = useState(false)
  const [licenseModalMode, setLicenseModalMode] = useState<'checkout' | 'activation'>('checkout')
  const [isDocsModalOpen, setIsDocsModalOpen] = useState(false)
  const [isLegalModalOpen, setIsLegalModalOpen] = useState(false)
  const [legalModalTab, setLegalModalTab] = useState<'privacy' | 'terms'>('privacy')

  const handleDownloadRelease = (release: BinaryRelease) => {
    showToast(
      `Opening GitHub Releases for ${release.fileName}`,
      'Official Tauri builds & SHA256SUMS are published on GitHub Releases (or build locally via npm run tauri build).',
      'info'
    )
    window.open(GITHUB_RELEASES_URL, '_blank', 'noopener,noreferrer')
  }

  const handleOpenCheckout = () => {
    setLicenseModalMode('checkout')
    setIsLicenseModalOpen(true)
  }

  const handleOpenActivationGuide = () => {
    setLicenseModalMode('activation')
    setIsLicenseModalOpen(true)
  }

  const handleOpenDocs = () => {
    setIsDocsModalOpen(true)
  }

  const handleOpenLegalModal = (tab: 'privacy' | 'terms') => {
    setLegalModalTab(tab)
    setIsLegalModalOpen(true)
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* Top Fixed Header */}
      <Header
        onOpenDocs={handleOpenDocs}
        onOpenLicenseModal={handleOpenActivationGuide}
      />

      {/* Main Content Sections */}
      <main>
        {/* 1. Hero Section with dynamic OS detection & interactive pipeline */}
        <Hero onSelectRelease={handleDownloadRelease} />

        {/* 2. Core Value Pillars (Why Native?) */}
        <ValuePillars />

        {/* 3. Comparison Matrix (Web vs Native Pro) */}
        <ComparisonMatrix />

        {/* 4. Transparent Pricing & Perpetual License */}
        <PricingSection
          onOpenCheckout={handleOpenCheckout}
          onOpenActivationGuide={handleOpenActivationGuide}
        />

        {/* 5. Release & Checksums Matrix */}
        <ChecksumsMatrix onDownload={handleDownloadRelease} />

        {/* 6. CLI Quickstart & Air-gap Verification */}
        <CliQuickstart />
      </main>

      {/* Footer */}
      <Footer
        onOpenDocs={handleOpenDocs}
        onOpenLicenseModal={handleOpenActivationGuide}
        onOpenLegalModal={handleOpenLegalModal}
      />

      {/* Modals */}
      <LicenseModal
        key={`${licenseModalMode}-${isLicenseModalOpen ? 'open' : 'closed'}`}
        isOpen={isLicenseModalOpen}
        initialMode={licenseModalMode}
        onClose={() => setIsLicenseModalOpen(false)}
      />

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
    </div>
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
