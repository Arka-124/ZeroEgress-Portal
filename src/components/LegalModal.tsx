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
            <p className="text-xs text-zinc-400 font-mono truncate">ZeroEgress Systems • Air-Gapped Guarantee</p>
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
                ZeroEgress is built on strict local-first execution. Neither the Web App nor the Native Desktop/Android binaries upload, log, or inspect user files on any remote server.
              </p>
              <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2 text-xs">
                <div><strong className="text-zinc-100">Zero Analytics &amp; Cookies:</strong> This portal uses no tracking cookies, ad pixels, or third-party analytics SDKs.</div>
                <div><strong className="text-zinc-100">Session Cache Only:</strong> The portal stores only the latest public release version tag in browser <code className="text-emerald-400 font-mono">sessionStorage</code> for 10 minutes to avoid redundant GitHub raw fetches.</div>
                <div><strong className="text-zinc-100">Offline Validation:</strong> Native Pro license keys are verified locally via embedded Ed25519 public-key cryptography without network requests.</div>
              </div>
            </div>
          )}

          {activeTab === 'terms' && (
            <div className="space-y-3">
              <h4 className="text-sm sm:text-base font-semibold text-white">ZeroEgress Software License Terms</h4>
              <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2 text-xs">
                <div><strong className="text-zinc-100">Web App (Free Forever):</strong> All browser utilities on <code className="text-emerald-400 font-mono">zero-egress.vercel.app</code> are 100% free for personal and commercial use with zero paywalls or account requirements.</div>
                <div><strong className="text-zinc-100">Native Pro License (₹99 INR One-Time):</strong> Grants a perpetual, offline lifetime license for the ZeroEgress Native Desktop (Windows, macOS, Linux) and Android binaries, including up to 3 personal workstations per key.</div>
                <div><strong className="text-zinc-100">No Subscriptions:</strong> One-time payment covers all v{majorVersion}.x releases and offline CLI/daemon usage indefinitely.</div>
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
