import React, { useState } from 'react'
import { 
  Download, 
  Search, 
  FileCheck,
  MoveHorizontal,
  Copy,
  Check
} from 'lucide-react'
import { BINARY_RELEASES, CHECKSUMS_URL, RELEASE_VERSION } from '../data/releases'
import type { BinaryRelease, PlatformKey } from '../types'
import { useToast } from '../context/ToastContext'
import { copyTextToClipboard } from '../utils/clipboard'

interface ChecksumsMatrixProps {
  onDownload: (release: BinaryRelease) => void
}

export const ChecksumsMatrix: React.FC<ChecksumsMatrixProps> = ({ onDownload }) => {
  const releases = BINARY_RELEASES
  const version = `v${RELEASE_VERSION}`
  const { showToast } = useToast()
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformKey | 'all'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeVerifyTab, setActiveVerifyTab] = useState<'windows' | 'unix' | 'sums'>('windows')
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const byId = (id: string) => releases.find((r) => r.id === id) ?? releases[0]
  const winExe = byId('win-exe')
  const macArm = byId('mac-arm64')
  const appImage = byId('linux-appimage')

  const copyHash = async (rel: BinaryRelease) => {
    if (!(await copyTextToClipboard(rel.sha256))) return
    setCopiedId(rel.id)
    showToast('SHA-256 copied', rel.fileName, 'success')
    setTimeout(() => setCopiedId(null), 2000)
  }

  const filteredReleases = releases.filter((r) => {
    const matchesPlatform = selectedPlatform === 'all' || r.platform === selectedPlatform
    const matchesSearch = 
      r.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.platformName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.arch.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.format.toLowerCase().includes(searchQuery.toLowerCase())

    return matchesPlatform && matchesSearch
  })

  return (
    <section id="downloads" className="py-16 sm:py-24 border-t border-zinc-800/80 bg-zinc-950/40 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center space-y-3 sm:space-y-4 mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono text-zinc-400 bg-zinc-900 border border-zinc-800">
            <span>Cryptographic Integrity</span>
            <span className="text-zinc-600">/</span>
            <span className="text-emerald-400">Official Binaries</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white leading-tight">
            Release & Checksums Matrix
          </h2>

          <p className="text-sm sm:text-base md:text-lg text-zinc-400 leading-relaxed max-w-2xl mx-auto">
            The ZeroEgress <span className="font-mono text-zinc-200">{version}</span> installers, built in public by the release workflow on GitHub Actions.
            Check the SHA-256 before installing.
          </p>
          <div className="text-left max-w-2xl mx-auto p-4 rounded-xl border border-amber-900/60 bg-amber-950/20 text-xs sm:text-sm text-zinc-300 space-y-1.5">
            <p className="font-semibold text-amber-300">The installers are not code-signed yet</p>
            <p>
              <span className="text-zinc-100 font-medium">Windows:</span> SmartScreen may say it protected your PC. Click <span className="font-mono">More info</span>, then <span className="font-mono">Run anyway</span>.{' '}
              <span className="text-zinc-100 font-medium">macOS:</span> if it says the app can&apos;t be verified, open <span className="font-mono">System Settings → Privacy &amp; Security</span> and click <span className="font-mono">Open Anyway</span>.
            </p>
            <p className="text-zinc-400">
              Signing certificates cost money; until then, compare the file&apos;s SHA-256 with the table below (<span className="font-mono">Get-FileHash</span> on Windows, <span className="font-mono">shasum -a 256</span> on macOS and Linux). The installers are built in public by GitHub Actions from the source code.
            </p>
          </div>
        </div>

        {/* Filter Tabs & Search Bar */}
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
          {/* Platform Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-mono">
            <button
              onClick={() => setSelectedPlatform('all')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer min-h-[34px] ${
                selectedPlatform === 'all'
                  ? 'bg-zinc-800 text-white font-medium shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              All ({releases.length})
            </button>
            <button
              onClick={() => setSelectedPlatform('windows')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer min-h-[34px] ${
                selectedPlatform === 'windows'
                  ? 'bg-zinc-800 text-white font-medium shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Windows
            </button>
            <button
              onClick={() => setSelectedPlatform('macos')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer min-h-[34px] ${
                selectedPlatform === 'macos'
                  ? 'bg-zinc-800 text-white font-medium shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              macOS
            </button>
            <button
              onClick={() => setSelectedPlatform('linux')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer min-h-[34px] ${
                selectedPlatform === 'linux'
                  ? 'bg-zinc-800 text-white font-medium shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Linux
            </button>
          </div>

          {/* Search Filter */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search package or arch..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs font-mono rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-zinc-600 transition-colors min-h-[38px]"
            />
          </div>
        </div>

        {/* Mobile Swipe Hint */}
        <div className="md:hidden flex items-center justify-center gap-1.5 text-[11px] font-mono text-zinc-500 mb-2.5">
          <MoveHorizontal className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
          <span>Swipe table horizontally to view hashes & downloads</span>
        </div>

        {/* Releases Table Container */}
        <div className="max-w-5xl mx-auto rounded-2xl border border-zinc-800 bg-zinc-900/50 shadow-2xl shadow-black/80 overflow-hidden">
          <div className="overflow-x-auto scroll-touch">
            <table className="w-full min-w-[660px] text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-800 bg-zinc-950/80 text-xs font-mono uppercase tracking-wider text-zinc-400">
                  <th className="py-3.5 px-4 sm:px-6 font-semibold">Platform & Architecture</th>
                  <th className="py-3.5 px-4 sm:px-6 font-semibold">File Name</th>
                  <th className="py-3.5 px-4 sm:px-6 font-semibold">Size</th>
                  <th className="py-3.5 px-4 sm:px-6 font-semibold">SHA-256</th>
                  <th className="py-3.5 px-4 sm:px-6 font-semibold text-right">Download</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60 text-xs font-mono">
                {filteredReleases.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-zinc-500 font-sans">
                      No matching binaries found for "{searchQuery}".
                    </td>
                  </tr>
                ) : (
                  filteredReleases.map((rel) => {
                    return (
                      <tr key={rel.id} className="hover:bg-zinc-800/40 transition-colors">
                        
                        {/* Platform & Arch */}
                        <td className="py-3.5 sm:py-4 px-4 sm:px-6">
                          <div className="font-semibold text-zinc-200 text-sm font-sans flex items-center gap-2">
                            <span>{rel.platformName}</span>
                            <span className="text-[11px] font-mono text-zinc-400 px-1.5 py-0.5 rounded bg-zinc-800 border border-zinc-700/60">
                              {rel.arch}
                            </span>
                          </div>
                          <div className="text-[11px] text-zinc-500 font-mono mt-0.5">
                            {rel.recommendedFor}
                          </div>
                        </td>

                        {/* File Name */}
                        <td className="py-3.5 sm:py-4 px-4 sm:px-6">
                          <div className="text-zinc-300 font-semibold truncate max-w-xs" title={rel.fileName}>
                            {rel.fileName}
                          </div>
                          <div className="text-[11px] text-zinc-500">
                            {rel.format}
                          </div>
                        </td>

                        {/* File Size */}
                        <td className="py-3.5 sm:py-4 px-4 sm:px-6 text-zinc-300 font-medium whitespace-nowrap">
                          {rel.fileSize}
                        </td>

                        {/* SHA-256 of the uploaded file */}
                        <td className="py-3.5 sm:py-4 px-4 sm:px-6">
                          <button
                            type="button"
                            onClick={() => void copyHash(rel)}
                            className="inline-flex items-center gap-1.5 font-mono text-zinc-400 hover:text-zinc-200 bg-zinc-950 px-2 py-1 rounded border border-zinc-800/80 text-[11px] cursor-pointer transition-colors"
                            title={`${rel.sha256} (click to copy)`}
                            aria-label={`Copy SHA-256 of ${rel.fileName}`}
                          >
                            <span>{rel.sha256.slice(0, 10)}…{rel.sha256.slice(-6)}</span>
                            {copiedId === rel.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          </button>
                        </td>

                        {/* Direct Download Link */}
                        <td className="py-3.5 sm:py-4 px-4 sm:px-6 text-right">
                          <button
                            onClick={() => onDownload(rel)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-semibold font-sans transition-all shadow-sm hover:shadow-zinc-200/20 cursor-pointer min-h-[34px]"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download</span>
                          </button>
                        </td>

                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Verification Terminal Drawer */}
        <div id="cli" className="max-w-5xl mx-auto mt-6 sm:mt-8 p-4 sm:p-6 rounded-2xl bg-zinc-900/40 border border-zinc-800">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-4">
            <div className="flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <h4 className="text-sm font-semibold text-white">How to check a download</h4>
            </div>

            {/* Platform tabs for verification commands */}
            <div className="flex items-center gap-1 bg-zinc-950 p-1 rounded-lg border border-zinc-800 text-xs font-mono overflow-x-auto scroll-touch">
              <button
                onClick={() => setActiveVerifyTab('windows')}
                className={`px-2.5 py-1 rounded transition-colors cursor-pointer shrink-0 min-h-[30px] ${
                  activeVerifyTab === 'windows' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                PowerShell
              </button>
              <button
                onClick={() => setActiveVerifyTab('unix')}
                className={`px-2.5 py-1 rounded transition-colors cursor-pointer shrink-0 min-h-[30px] ${
                  activeVerifyTab === 'unix' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                macOS / Linux
              </button>
              <button
                onClick={() => setActiveVerifyTab('sums')}
                className={`px-2.5 py-1 rounded transition-colors cursor-pointer shrink-0 min-h-[30px] ${
                  activeVerifyTab === 'sums' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                SHA256SUMS.txt
              </button>
            </div>
          </div>

          <div className="rounded-xl bg-zinc-950 border border-zinc-800/80 p-3 sm:p-4 font-mono text-xs text-zinc-300 overflow-x-auto scroll-touch">
            {activeVerifyTab === 'windows' && (
              <pre className="text-zinc-300 leading-relaxed">
                <span className="text-zinc-500"># In the Downloads folder; prints True when the file is intact:</span>{'\n'}
                (<span className="text-emerald-400">Get-FileHash</span> .\{winExe.fileName} -Algorithm SHA256).Hash -eq '{winExe.sha256}'
              </pre>
            )}

            {activeVerifyTab === 'unix' && (
              <pre className="text-zinc-300 leading-relaxed">
                <span className="text-zinc-500"># macOS; prints OK when the file is intact:</span>{'\n'}
                echo '{macArm.sha256}  {macArm.fileName}' | <span className="text-emerald-400">shasum</span> -a 256 -c{'\n'}
                <span className="text-zinc-500"># Linux:</span>{'\n'}
                echo '{appImage.sha256}  {appImage.fileName}' | <span className="text-emerald-400">sha256sum</span> -c
              </pre>
            )}

            {activeVerifyTab === 'sums' && (
              <pre className="text-zinc-300 leading-relaxed">
                <span className="text-zinc-500"># Download </span><a href={CHECKSUMS_URL} className="text-emerald-400 underline underline-offset-2">SHA256SUMS.txt</a><span className="text-zinc-500"> next to the installers, then:</span>{'\n'}
                <span className="text-emerald-400">sha256sum</span> -c SHA256SUMS.txt --ignore-missing
              </pre>
            )}
          </div>
        </div>

      </div>
    </section>
  )
}
