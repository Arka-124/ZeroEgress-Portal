import React, { useState } from 'react'
import { 
  Terminal, 
  Copy, 
  Check, 
  ShieldCheck, 
  Workflow, 
  HardDrive 
} from 'lucide-react'
import { useToast } from '../context/ToastContext'
import { copyTextToClipboard } from '../utils/clipboard'

export const CliQuickstart: React.FC = () => {
  const { showToast } = useToast()
  const [activeTab, setActiveTab] = useState<'build' | 'verify' | 'audit'>('build')
  const [copied, setCopied] = useState(false)

  const snippets = {
    build: `# Clone and build ZeroEgress Web PWA or Native Desktop from source
git clone https://github.com/Arka-124/ZeroEgress.git
cd ZeroEgress
npm install
npm run build            # Builds offline Web PWA in dist/
npm run tauri build      # Compiles native desktop installer in src-tauri/target/`,
    verify: `# Verify downloaded GitHub Release artifacts against SHA256SUMS.txt
# Linux / macOS:
sha256sum -c SHA256SUMS.txt --ignore-missing

# Windows PowerShell:
Get-FileHash .\\ZeroEgress-*-windows-x64-setup.exe -Algorithm SHA256`,
    audit: `# Verify tests, TypeScript checks, and zero-vulnerability production deps
npm test                 # 66 unit tests (archives, PDF, OCR, crypto, auditor)
npm run lint             # Oxlint with no-explicit-any enforcement
npm audit --omit=dev     # 0 production vulnerabilities`
  }

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(snippets[activeTab])
    if (!ok) return
    setCopied(true)
    showToast('Copied Commands', 'Ready to paste in your terminal', 'success')
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <section className="py-16 sm:py-20 border-t border-zinc-800/80 bg-zinc-950/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="max-w-3xl mx-auto text-center space-y-3 sm:space-y-4 mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono text-zinc-400 bg-zinc-900 border border-zinc-800">
            <Terminal className="w-3.5 h-3.5 text-zinc-400" />
            <span>Reproducible Source</span>
            <span className="text-zinc-600">/</span>
            <span className="text-emerald-400">Build &amp; Verify</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
            Build, Audit, and Verify Locally
          </h2>

          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-2xl mx-auto">
            ZeroEgress is open source. Build the PWA or Tauri desktop app from source, run the full test suite, and verify release checksums offline.
          </p>
        </div>

        <div className="max-w-4xl mx-auto rounded-2xl bg-zinc-900/60 border border-zinc-800 shadow-2xl overflow-hidden">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 px-3 sm:px-4 py-3 bg-zinc-950 border-b border-zinc-800">
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex items-center gap-1.5 mr-1 shrink-0 hidden sm:flex">
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-700"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-700"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-700"></span>
              </div>
              
              <div className="flex items-center gap-1 overflow-x-auto scroll-touch pb-0.5 no-scrollbar">
                <button
                  onClick={() => setActiveTab('build')}
                  className={`px-3 py-1.5 rounded-md text-xs font-mono transition-colors cursor-pointer shrink-0 min-h-[32px] ${
                    activeTab === 'build'
                      ? 'bg-zinc-800 text-white font-medium'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Source Build
                </button>
                <button
                  onClick={() => setActiveTab('verify')}
                  className={`px-3 py-1.5 rounded-md text-xs font-mono transition-colors cursor-pointer shrink-0 min-h-[32px] ${
                    activeTab === 'verify'
                      ? 'bg-zinc-800 text-white font-medium'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Verify SHA-256
                </button>
                <button
                  onClick={() => setActiveTab('audit')}
                  className={`px-3 py-1.5 rounded-md text-xs font-mono transition-colors cursor-pointer shrink-0 min-h-[32px] ${
                    activeTab === 'audit'
                      ? 'bg-zinc-800 text-white font-medium'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Test &amp; Audit
                </button>
              </div>
            </div>

            <button
              onClick={handleCopy}
              className="self-end sm:self-auto px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white text-xs font-mono transition-colors flex items-center gap-1.5 cursor-pointer min-h-[32px]"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-zinc-400" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          <div className="p-4 sm:p-6 bg-[#050507] font-mono text-xs sm:text-sm text-zinc-300 overflow-x-auto scroll-touch">
            <pre className="leading-relaxed">
              <code>{snippets[activeTab]}</code>
            </pre>
          </div>

          <div className="px-4 py-3 bg-zinc-950/80 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono text-zinc-500">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Zero outbound network requests in runtime</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Workflow className="w-3.5 h-3.5 text-sky-400" />
              <span>GitHub Actions CI &amp; Release pipeline</span>
            </span>
            <span className="flex items-center gap-1.5">
              <HardDrive className="w-3.5 h-3.5 text-amber-400" />
              <span>Tauri v2 + Rust native desktop target</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
