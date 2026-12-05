import React, { useState, useEffect } from 'react'
import { X, ShieldCheck, Scale } from 'lucide-react'
import { BrandLogo } from './BrandLogo'
import { useAppVersion } from '../hooks/useAppVersion'

interface LegalModalProps {
  isOpen: boolean
  initialTab: 'privacy' | 'terms'
  onClose: () => void
}

export const LegalModal: React.FC<LegalModalProps> = ({
  isOpen,
  initialTab,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'privacy' | 'terms'>(initialTab)
  const { majorVersion } = useAppVersion()

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  useEffect(() => {
    if (!isOpen) return
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = originalOverflow
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div
        className="relative w-full max-w-2xl rounded-2xl bg-zinc-900 border border-zinc-700/80 shadow-2xl shadow-black p-4 sm:p-6 md:p-8 text-zinc-100 max-h-[calc(100dvh-2rem)] flex flex-col"
        role="dialog"
        aria-modal="true"
      >
        <button
          onClick={onClose}
          className="absolute top-4 sm:top-5 right-4 sm:right-5 p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
          aria-label="Close legal modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 pb-3 sm:pb-4 border-b border-zinc-800 pr-8">
          <div className="w-8 h-8 rounded-xl bg-zinc-900 border border-zinc-700/80 flex items-center justify-center p-1 shrink-0">
            <BrandLogo size={20} />
          </div>
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-bold text-white truncate">Privacy &amp; License Terms</h3>
            <p className="text-xs text-zinc-400 font-mono truncate">ZeroEgress • MIT License</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 py-3 border-b border-zinc-800/80 text-xs font-mono">
          <button
            onClick={() => setActiveTab('privacy')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 min-h-[32px] ${
              activeTab === 'privacy' ? 'bg-zinc-800 text-white font-medium' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Privacy Policy</span>
          </button>
          <button
            onClick={() => setActiveTab('terms')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 min-h-[32px] ${
              activeTab === 'terms' ? 'bg-zinc-800 text-white font-medium' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Scale className="w-3.5 h-3.5 text-zinc-400" />
            <span>Terms of License</span>
          </button>
        </div>

        <div className="overflow-y-auto scroll-touch py-4 sm:py-5 space-y-4 text-xs sm:text-sm text-zinc-300 pr-1 sm:pr-2 leading-relaxed">
          {activeTab === 'privacy' && (
            <div className="space-y-3">
              <h4 className="text-sm sm:text-base font-semibold text-white">Zero-Byte Egress Privacy Policy</h4>
              <p>
                ZeroEgress is built on strict local-first execution. Neither the Web App nor the Tauri Native Desktop builds upload, log, or inspect user files on any remote server.
              </p>
              <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2 text-xs">
                <div><strong className="text-zinc-100">Zero Analytics &amp; Cookies:</strong> This portal uses no tracking cookies, ad pixels, external font CDNs, or third-party analytics SDKs.</div>
                <div><strong className="text-zinc-100">Zero Outbound Requests:</strong> The portal bundles its fonts and release metadata locally and performs zero background network requests.</div>
                <div><strong className="text-zinc-100">Offline Validation:</strong> Ed25519 compliance attestation keys are verified locally against the shared root public key without network requests.</div>
              </div>
            </div>
          )}

          {activeTab === 'terms' && (
            <div className="space-y-3">
              <h4 className="text-sm sm:text-base font-semibold text-white">ZeroEgress Software License Terms</h4>
              <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2 text-xs">
                <div><strong className="text-zinc-100">Source code:</strong> MIT License. You may use, copy, modify and distribute it, including commercially, as long as the copyright notice stays. The desktop installers bundle FFmpeg, a separate program under the GPL; its license ships with it.</div>
                <div><strong className="text-zinc-100">Web App (Free &amp; Open Source):</strong> All browser utilities on <code className="text-emerald-400 font-mono">zero-egress.vercel.app</code> are 100% free for personal and commercial use with zero paywalls or account requirements.</div>
                <div><strong className="text-zinc-100">Native Desktop Suite (Free &amp; Open Source):</strong> Standalone Tauri v2 desktop builds for Windows, macOS, and Linux are free to build from source or download from GitHub Releases.</div>
                <div><strong className="text-zinc-100">Ed25519 Compliance Attestation:</strong> Organizations using v{majorVersion}.x can verify offline Ed25519 compliance certificates locally in the Compliance &amp; Audit modal.</div>
              </div>
            </div>
          )}
        </div>

        <div className="pt-3 sm:pt-4 border-t border-zinc-800 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 hover:text-white text-xs font-mono transition-colors cursor-pointer min-h-[36px]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
