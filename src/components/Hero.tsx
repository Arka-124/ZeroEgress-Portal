import React, { useState, useEffect, useRef } from 'react'
import { 
  Download, 
  ChevronDown, 
  ExternalLink, 
  ShieldCheck, 
  Check, 
  Sparkles, 
  Zap
} from 'lucide-react'
import { BrandLogo } from './BrandLogo'
import { detectUserOS } from '../utils/osDetection'
import type { DetectedOS } from '../utils/osDetection'
import { BINARY_RELEASES, RELEASE_VERSION, WEB_APP_URL } from '../data/releases'
import type { BinaryRelease } from '../types'
import { useAppVersion } from '../hooks/useAppVersion'

interface HeroProps {
  onSelectRelease: (release: BinaryRelease) => void
}

export const Hero: React.FC<HeroProps> = ({ onSelectRelease }) => {
  const { version } = useAppVersion()
  const detectedOS: DetectedOS = detectUserOS()
  const releases = BINARY_RELEASES
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Close dropdown when clicking outside or pressing Escape
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false)
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isDropdownOpen) {
        setIsDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isDropdownOpen])

  // Find the primary release matching the detected OS
  const primaryRelease = releases.find(
    (r) => r.id === detectedOS.releaseId
  ) || releases.find((r) => r.platform === detectedOS.platform) || releases[0]

  // The parent starts the download of the file itself and shows a toast.
  const handleDownload = (release: BinaryRelease) => {
    onSelectRelease(release)
  }

  return (
    <section className="relative pt-28 pb-16 sm:pt-36 sm:pb-24 md:pt-40 md:pb-32 overflow-hidden">
      {/* Background radial gradients for subtle high-contrast glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] max-w-[90vw] h-[400px] bg-purple-500/10 blur-[140px] pointer-events-none rounded-full" />
      <div className="absolute top-1/3 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[500px] max-w-[80vw] h-[300px] bg-sky-500/5 blur-[120px] pointer-events-none rounded-full" />
      
      {/* Subtle developer grid pattern */}
      <div 
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)`,
          backgroundSize: '32px 32px',
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-4xl mx-auto text-center space-y-6 sm:space-y-7">
          
          {/* Top Pill / Status Tag with canonical BrandLogo */}
          <div className="inline-flex flex-wrap items-center justify-center gap-2 px-3 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 text-[11px] sm:text-xs text-zinc-300 font-mono shadow-sm max-w-full">
            <BrandLogo size={16} />
            <span className="text-zinc-400">ZeroEgress Engine {version}</span>
            <span className="text-zinc-600 hidden sm:inline">/</span>
            <span className="text-emerald-400 font-medium truncate">Free · Open source · No uploads</span>
          </div>

          {/* Headline */}
          <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-[1.12] sm:leading-[1.08] px-1">
            Private PDF &amp; File Tools.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-zinc-100 via-zinc-300 to-zinc-500 block sm:inline">
              Your Files Never Leave Your Device.
            </span>
          </h1>

          {/* Subheading with ground truth clarity */}
          <p className="text-base sm:text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto leading-relaxed px-2">
            The work of an online PDF suite and a cloud converter, done on your own computer.{' '}
            <span className="text-zinc-200 font-medium">Everyday tools run right in your browser</span>; OCR, verified redaction, Compare,
            Workflows and no size limits come in the <span className="text-zinc-200 font-medium">free desktop app</span>.
            No account, no uploads, <span className="text-emerald-400 font-medium">free and open source</span>.
          </p>

          {/* Primary CTA & Dynamic OS Download Button */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3.5 max-w-3xl mx-auto w-full px-2">
            {/* Split Download Button with OS Auto-Detection & Dropdown */}
            <div className="relative w-full sm:w-auto shrink-0" ref={dropdownRef}>
              <div className="inline-flex w-full sm:w-auto rounded-xl shadow-xl shadow-emerald-950/20 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-medium transition-all group">
                <button
                  type="button"
                  onClick={() => handleDownload(primaryRelease)}
                  className="flex-1 sm:flex-none px-4 sm:px-5 py-3 sm:py-3.5 flex items-center justify-center gap-2 text-sm sm:text-base font-semibold cursor-pointer text-zinc-950 min-h-[46px]"
                >
                  <Download className="w-4 sm:w-5 h-4 sm:h-5 text-zinc-950 transition-transform group-hover:-translate-y-0.5 shrink-0" />
                  <span className="truncate">Download for {detectedOS.label}</span>
                  <span className="text-xs px-2 py-0.5 rounded bg-zinc-950/15 font-mono text-zinc-900 font-medium hidden sm:inline shrink-0">
                    {primaryRelease.format.split(' ')[0]}
                  </span>
                </button>

                {/* Dropdown Toggle */}
                <button
                  type="button"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="px-3.5 border-l border-emerald-600/30 hover:bg-emerald-600/20 transition-colors flex items-center justify-center cursor-pointer rounded-r-xl min-h-[46px]"
                  title="Choose other platforms"
                  aria-label="Other platforms"
                  aria-expanded={isDropdownOpen}
                >
                  <ChevronDown className={`w-4 h-4 text-zinc-950 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
              </div>

              {/* Other Platforms Dropdown Menu */}
              {isDropdownOpen && (
                <div className="absolute left-1/2 -translate-x-1/2 sm:translate-x-0 sm:left-auto sm:right-0 top-full mt-2 w-[calc(100vw-2rem)] sm:w-80 max-w-sm rounded-xl bg-zinc-900/98 border border-zinc-700/80 shadow-2xl shadow-black/90 backdrop-blur-xl p-2 z-50 animate-in fade-in slide-in-from-top-2 text-left">
                  <div className="px-3 py-2 text-[11px] font-mono uppercase tracking-wider text-zinc-500 border-b border-zinc-800 flex items-center justify-between">
                    <span>Desktop installers (v{RELEASE_VERSION})</span>
                    <span className="text-emerald-400 font-semibold">Open Source</span>
                  </div>
                  <div className="py-1 max-h-72 overflow-y-auto space-y-1 scroll-touch">
                    {releases.map((rel) => {
                      const isCurrent = rel.id === primaryRelease.id
                      return (
                        <button
                          key={rel.id}
                          onClick={() => {
                            handleDownload(rel)
                            setIsDropdownOpen(false)
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2.5 text-xs rounded-lg transition-colors cursor-pointer text-left min-h-[44px] ${
                            isCurrent
                              ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30'
                              : 'text-zinc-300 hover:text-white hover:bg-zinc-800/70'
                          }`}
                        >
                          <div className="min-w-0 pr-2">
                            <div className="font-semibold flex items-center gap-1.5 truncate">
                              <span>{rel.platformName}</span>
                              <span className="text-[11px] text-zinc-400 font-mono font-normal">({rel.arch})</span>
                            </div>
                            <div className="text-[10px] text-zinc-500 truncate font-mono">
                              {rel.format}
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="font-mono text-[11px] text-zinc-400">{rel.fileSize}</span>
                            {isCurrent && (
                              <div className="flex items-center gap-1 text-[10px] text-emerald-400 font-mono">
                                <Check className="w-3 h-3" /> Detected
                              </div>
                            )}
                          </div>
                        </button>
                      )
                    })}
                  </div>
                  <div className="pt-2 px-2 border-t border-zinc-800 text-[11px] text-zinc-500 flex justify-between items-center">
                    <a href="#downloads" onClick={() => setIsDropdownOpen(false)} className="hover:text-zinc-300 underline underline-offset-2">
                      View Release Targets
                    </a>
                    <span>CI SHA256SUMS</span>
                  </div>
                </div>
              )}
            </div>

            {/* Secondary CTA: Use Web App */}
            <a
              href={WEB_APP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto shrink-0 whitespace-nowrap px-5 py-3 sm:py-3.5 rounded-xl border border-zinc-800 hover:border-zinc-700 bg-zinc-900/60 hover:bg-zinc-800/80 text-zinc-200 hover:text-white text-sm sm:text-base font-medium transition-all flex items-center justify-center gap-2 group cursor-pointer min-h-[46px]"
            >
              <Sparkles className="w-4 h-4 text-zinc-400 group-hover:text-amber-400 transition-colors shrink-0" />
              <span>Use Free Web App Online</span>
              <ExternalLink className="w-3.5 h-3.5 text-zinc-500 group-hover:text-zinc-300 transition-colors shrink-0" />
            </a>
          </div>

          {/* Quick Meta Subtext */}
          <div className="text-xs text-zinc-500 font-mono flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 pt-1 px-2">
            <span className="flex items-center gap-1 text-emerald-400 font-medium">
              <Check className="w-3.5 h-3.5 shrink-0" /> Web App: 100% Free Forever
            </span>
            <span className="text-zinc-700 hidden sm:inline">•</span>
            <span className="flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" /> Desktop Suite: Free &amp; Open Source
            </span>
            <span className="text-zinc-700 hidden sm:inline">•</span>
            <span className="flex items-center gap-1">
              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> Zero Cloud Uploads
            </span>
          </div>

        </div>

        {/* A real screenshot of the web app (docs/screenshots in the app repo), not a mock-up. */}
        <figure className="mt-12 sm:mt-14 max-w-5xl mx-auto">
          <div className="rounded-2xl bg-zinc-900/80 border border-zinc-800 p-1 shadow-2xl shadow-black/80">
            <div className="flex items-center gap-2 px-3 sm:px-4 py-2.5 border-b border-zinc-800/80 bg-zinc-950/60 rounded-t-xl text-xs font-mono">
              <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-700"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-700"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-700"></span>
              </div>
              <span className="flex-1 min-w-0 text-center truncate text-zinc-400">zero-egress.vercel.app</span>
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] shrink-0">
                <ShieldCheck className="w-3.5 h-3.5" /> Uploads: 0 B
              </span>
            </div>
            <img
              src="/screenshots/web-app-converter.png"
              width={1440}
              height={1060}
              loading="lazy"
              decoding="async"
              className="block w-full h-auto rounded-b-xl"
              alt="The ZeroEgress web app after converting four files in the browser: a PDF to Word, a PNG to WebP, a CSV to Excel and a Markdown file to PDF"
            />
          </div>
          <figcaption className="mt-3 text-center text-xs text-zinc-500">
            The web app, converting four files inside the browser tab.{' '}
            <a href={WEB_APP_URL} target="_blank" rel="noopener noreferrer" className="text-zinc-300 hover:text-white underline underline-offset-2">
              Try it yourself
            </a>{' '}
            and watch your browser&rsquo;s Network tab stay empty.
          </figcaption>
        </figure>

      </div>
    </section>
  )
}
