import React, { useState, useEffect } from 'react'
import { 
  X, 
  KeyRound, 
  Check, 
  Copy, 
  CreditCard, 
  Sparkles, 
  Lock 
} from 'lucide-react'
import { useToast } from '../context/ToastContext'
import { copyTextToClipboard } from '../utils/clipboard'
import { useAppVersion } from '../hooks/useAppVersion'
import { SAMPLE_PRO_KEY, verifyPortalLicenseKey } from '../utils/licenseVerifier'

interface LicenseModalProps {
  isOpen: boolean
  initialMode: 'checkout' | 'activation'
  onClose: () => void
}

export const LicenseModal: React.FC<LicenseModalProps> = ({
  isOpen,
  initialMode,
  onClose
}) => {
  const { showToast } = useToast()
  const { majorVersion } = useAppVersion()
  const [mode, setMode] = useState<'checkout' | 'activation'>(initialMode)
  const [email, setEmail] = useState('')
  const [inputKey, setInputKey] = useState('')
  const [validationResult, setValidationResult] = useState<null | { valid: boolean; message: string }>(null)
  const [purchaseComplete, setPurchaseComplete] = useState(false)
  const [generatedKey, setGeneratedKey] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)

  // Keyboard accessibility: Escape to close
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  // Prevent background body scroll when modal is open
  useEffect(() => {
    if (!isOpen) return
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = originalOverflow
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleTestKeyValidation = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputKey.trim()) return

    const res = await verifyPortalLicenseKey(inputKey)
    setValidationResult({
      valid: res.valid,
      message: res.message,
    })

    if (res.valid) {
      showToast('License Key Verified', 'RFC 8032 Ed25519 signature verified offline', 'success')
    } else {
      showToast('Verification Failed', res.message, 'info')
    }
  }

  const handleSimulatePurchase = (e: React.FormEvent) => {
    e.preventDefault()
    setIsProcessing(true)

    setTimeout(() => {
      setIsProcessing(false)
      // Static portal demo issues the real Ed25519-signed evaluation Pro key
      // (production per-seat keys are signed server-side by the Offline Root Authority).
      setGeneratedKey(SAMPLE_PRO_KEY)
      setPurchaseComplete(true)
      showToast('Evaluation Key Issued', 'Pre-signed Ed25519 ZE-PRO key ready for activation', 'success')
    }, 600)
  }

  const copyToClipboard = async (text: string, label: string) => {
    const ok = await copyTextToClipboard(text)
    if (ok) {
      showToast('Copied to clipboard', label, 'success')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div 
        className="relative w-full max-w-lg rounded-2xl bg-zinc-900 border border-zinc-700/80 shadow-2xl shadow-black p-5 sm:p-7 md:p-8 text-zinc-100 max-h-[calc(100dvh-2rem)] overflow-y-auto scroll-touch"
        role="dialog"
        aria-modal="true"
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 sm:top-5 right-4 sm:right-5 p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Tabs: Checkout vs Activation */}
        <div className="flex items-center gap-2 border-b border-zinc-800 pb-3 sm:pb-4 mb-5 sm:mb-6 pr-8">
          <button
            onClick={() => { setMode('checkout'); setPurchaseComplete(false) }}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-colors cursor-pointer flex items-center gap-1.5 min-h-[34px] ${
              mode === 'checkout'
                ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Purchase (₹99)</span>
          </button>
          <button
            onClick={() => setMode('activation')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-colors cursor-pointer flex items-center gap-1.5 min-h-[34px] ${
              mode === 'activation'
                ? 'bg-zinc-800 text-white border border-zinc-700'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Activation Guide</span>
          </button>
        </div>

        {/* Mode 1: Checkout Flow */}
        {mode === 'checkout' && !purchaseComplete && (
          <div className="space-y-5 sm:space-y-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 mb-2">
                <Sparkles className="w-3 h-3" />
                <span>Perpetual License • No Subscription</span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-white">
                Purchase ZeroEgress Pro Perpetual
              </h3>
              <p className="text-xs text-zinc-400 mt-1">
                One-time payment of ₹99 INR. Includes standalone native binaries for Windows, macOS, Linux, and Android.
              </p>
            </div>

            <div className="p-3.5 sm:p-4 rounded-xl bg-zinc-950 border border-zinc-800/80 space-y-2 text-xs font-mono">
              <div className="flex justify-between text-zinc-300">
                <span>ZeroEgress Pro Desktop License (3 machines)</span>
                <span>₹99</span>
              </div>
              <div className="flex justify-between text-zinc-500">
                <span>Sales Tax / GST</span>
                <span>₹0</span>
              </div>
              <div className="pt-2 border-t border-zinc-800 flex justify-between font-bold text-emerald-400 text-sm">
                <span>Total Due</span>
                <span>₹99 INR</span>
              </div>
            </div>

            <form onSubmit={handleSimulatePurchase} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Email Address for License Key Delivery
                </label>
                <input
                  type="email"
                  required
                  placeholder="developer@company.internal"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700/80 text-base sm:text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 font-mono transition-colors min-h-[44px]"
                />
              </div>

              <div className="p-3 rounded-xl bg-zinc-950/60 border border-zinc-800 text-[11px] text-zinc-400 space-y-1">
                <div className="flex items-center gap-1.5 text-zinc-300 font-medium">
                  <Lock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Demo Checkout (Pre-Signed Ed25519 Key)</span>
                </div>
                <p>
                  This static portal preview issues a pre-signed <code className="text-zinc-300">ZE-PRO.&lt;payload&gt;.&lt;sig&gt;</code> evaluation key accepted directly by the ZeroEgress app. Production per-seat keys are signed offline by the Root Authority.
                </p>
              </div>

              <button
                type="submit"
                disabled={isProcessing}
                className="w-full py-3 px-4 rounded-xl font-semibold text-sm bg-emerald-400 hover:bg-emerald-300 text-zinc-950 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-950/20 min-h-[46px]"
              >
                {isProcessing ? (
                  <span className="flex items-center gap-2 font-mono">
                    <span className="w-4 h-4 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin"></span>
                    Issuing License...
                  </span>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4" />
                    <span>Pay ₹99 (Instant Checkout)</span>
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {/* Mode 1: Purchase Success Screen */}
        {mode === 'checkout' && purchaseComplete && (
          <div className="space-y-5 sm:space-y-6 text-center animate-in zoom-in-95">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto">
              <Check className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-lg sm:text-xl font-bold text-white">License Key Issued!</h3>
              <p className="text-xs text-zinc-400 mt-1">
                Thank you for supporting air-gapped open software. Your perpetual license key is ready:
              </p>
            </div>

            {/* License Box */}
            <div className="p-3.5 sm:p-4 rounded-xl bg-zinc-950 border border-emerald-500/40 space-y-2 text-left">
              <div className="text-[10px] font-mono uppercase text-emerald-400 flex justify-between">
                <span>ZeroEgress Pro License Key</span>
                <span>v{majorVersion}.x Lifetime</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <code className="text-xs sm:text-sm font-mono font-bold text-white tracking-wider break-all">
                  {generatedKey}
                </code>
                <button
                  onClick={() => copyToClipboard(generatedKey, 'License Key')}
                  className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors cursor-pointer shrink-0 min-h-[32px] min-w-[32px] flex items-center justify-center"
                  title="Copy Key"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-mono text-zinc-400 text-left">
              <span className="text-zinc-300 block mb-1">Activate via CLI:</span>
              <code className="text-emerald-400 block break-all text-[11px] sm:text-xs">
                zeroegress activate --key {generatedKey}
              </code>
            </div>

            <button
              onClick={() => setMode('activation')}
              className="w-full py-2.5 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-mono transition-colors cursor-pointer min-h-[42px]"
            >
              View Desktop UI Activation Steps
            </button>
          </div>
        )}

        {/* Mode 2: Activation Guide */}
        {mode === 'activation' && (
          <div className="space-y-4 sm:space-y-5">
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-emerald-400 shrink-0" />
                <span>License Activation Guide</span>
              </h3>
              <p className="text-xs text-zinc-400 mt-1">
                ZeroEgress does not phone home to activate. Keys are cryptographically verified locally on your device.
              </p>
            </div>

            {/* Method 1: Desktop App GUI */}
            <div className="p-3.5 sm:p-4 rounded-xl bg-zinc-950 border border-zinc-800/80 space-y-2 text-xs">
              <div className="font-semibold text-zinc-200 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-zinc-800 flex items-center justify-center font-mono text-[10px] shrink-0">1</span>
                <span>In the Desktop App (GUI)</span>
              </div>
              <ol className="list-decimal list-inside text-zinc-400 space-y-1 pl-1 leading-relaxed">
                <li>Click the <strong className="text-zinc-200">License</strong> key button in the top header.</li>
                <li>Paste your <code className="text-zinc-300">ZE-PRO.&lt;payload&gt;.&lt;signature&gt;</code> key.</li>
                <li>Click <strong className="text-zinc-200">Verify &amp; Activate</strong> to verify the Ed25519 signature offline.</li>
              </ol>
            </div>

            {/* Method 2: Command Line CLI */}
            <div className="p-3.5 sm:p-4 rounded-xl bg-zinc-950 border border-zinc-800/80 space-y-2 text-xs">
              <div className="font-semibold text-zinc-200 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-zinc-800 flex items-center justify-center font-mono text-[10px] shrink-0">2</span>
                <span>Via Headless CLI</span>
              </div>
              <div className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 font-mono text-[11px] text-emerald-400 flex items-center justify-between gap-2 overflow-x-auto scroll-touch">
                <span className="truncate">zeroegress activate --key ZE-PRO.&lt;payload&gt;.&lt;signature&gt;</span>
                <button
                  onClick={() => copyToClipboard('zeroegress activate --key ZE-PRO.<payload>.<signature>', 'CLI command')}
                  className="text-zinc-400 hover:text-white p-1 shrink-0"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Interactive Key Tester */}
            <div className="pt-2 border-t border-zinc-800 space-y-3">
              <div className="text-xs font-mono text-zinc-400 flex items-center justify-between">
                <span>Test Offline Ed25519 Key Validator</span>
                <button
                  type="button"
                  onClick={() => setInputKey(SAMPLE_PRO_KEY)}
                  className="text-[11px] text-emerald-400 hover:underline cursor-pointer"
                >
                  Fill sample key
                </button>
              </div>

              <form onSubmit={handleTestKeyValidation} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  placeholder="ZE-PRO.<payload>.<signature>"
                  value={inputKey}
                  onChange={(e) => setInputKey(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700/80 text-base sm:text-xs text-zinc-100 placeholder-zinc-500 font-mono focus:outline-none focus:border-zinc-500 min-h-[40px]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 hover:text-white text-xs font-mono font-medium transition-colors cursor-pointer min-h-[40px] shrink-0"
                >
                  Test Validate
                </button>
              </form>

              {validationResult && (
                <div className={`p-3 rounded-xl border text-xs font-mono ${
                  validationResult.valid
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                }`}>
                  <div className="flex items-center gap-1.5 font-semibold">
                    {validationResult.valid ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                    <span>{validationResult.valid ? 'Signature Status: VALID' : 'Signature Status: INVALID'}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-zinc-300">
                    {validationResult.message}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
