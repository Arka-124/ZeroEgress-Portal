import React, { useState } from 'react'
import { 
  Check, 
  X, 
  HelpCircle, 
  Globe, 
  Monitor, 
  Download,
  ExternalLink,
  MoveHorizontal
} from 'lucide-react'
import { COMPARISON_DATA, WEB_APP_URL } from '../data/releases'

export const ComparisonMatrix: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string>('All')

  const categories = ['All', 'Privacy & Security', 'Performance & Scale', 'OS Integration', 'Licensing & Updates']

  const filteredData = activeCategory === 'All' 
    ? COMPARISON_DATA 
    : COMPARISON_DATA.filter((item) => item.category === activeCategory)

  const renderValue = (value: string | boolean, isPro: boolean) => {
    if (value === true) {
      return (
        <div className="flex items-center gap-1.5 text-emerald-400 font-medium">
          <div className="w-5 h-5 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
            <Check className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs">Supported</span>
        </div>
      )
    }

    if (value === false) {
      return (
        <div className="flex items-center gap-1.5 text-zinc-500 font-medium">
          <div className="w-5 h-5 rounded-full bg-zinc-800/80 border border-zinc-700/50 flex items-center justify-center shrink-0">
            <X className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs">Unavailable</span>
        </div>
      )
    }

    return (
      <span className={`text-xs sm:text-sm font-mono leading-relaxed ${
        isPro ? 'text-zinc-200 font-medium' : 'text-zinc-400'
      }`}>
        {value}
      </span>
    )
  }

  return (
    <section id="compare" className="py-16 sm:py-24 border-t border-zinc-800/80 bg-zinc-950/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center space-y-3 sm:space-y-4 mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono text-zinc-400 bg-zinc-900 border border-zinc-800">
            <span>Capability Breakdown</span>
            <span className="text-zinc-600">/</span>
            <span className="text-zinc-200">Side-by-Side</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white leading-tight">
            100% Free Web App vs. Native Desktop
          </h2>

          <p className="text-sm sm:text-base md:text-lg text-zinc-400 leading-relaxed max-w-2xl mx-auto">
            The browser web app is <span className="text-emerald-400 font-medium">100% free with zero paywalls or accounts</span>. 
            The ₹99 Native Pro license is specifically for standalone offline binaries, direct OS context-menu shortcuts, and multi-gigabyte processing without browser memory caps.
          </p>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-3 sm:pt-4">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer min-h-[34px] ${
                  activeCategory === cat
                    ? 'bg-zinc-800 text-white border border-zinc-600 shadow-sm'
                    : 'bg-zinc-900/60 text-zinc-400 border border-zinc-800 hover:text-zinc-200 hover:border-zinc-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile Swipe Hint */}
        <div className="md:hidden flex items-center justify-center gap-1.5 text-[11px] font-mono text-zinc-500 mb-2.5">
          <MoveHorizontal className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
          <span>Swipe table horizontally to view comparison</span>
        </div>

        {/* Comparison Table Container */}
        <div className="max-w-5xl mx-auto overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/40 shadow-2xl shadow-black/80">
          <div className="overflow-x-auto scroll-touch">
            <table className="w-full min-w-[580px] text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-800 bg-zinc-950/80 text-xs font-mono uppercase tracking-wider text-zinc-400">
                  <th className="py-3.5 sm:py-4 px-4 sm:px-6 w-5/12 font-semibold">Capability / Spec</th>
                  <th className="py-3.5 sm:py-4 px-4 sm:px-6 w-3/12 font-semibold text-zinc-300">
                    <div className="flex items-center gap-1.5">
                      <Globe className="w-4 h-4 text-sky-400 shrink-0" />
                      <span>Free Web App (₹0)</span>
                    </div>
                  </th>
                  <th className="py-3.5 sm:py-4 px-4 sm:px-6 w-4/12 font-semibold text-white bg-zinc-900/80 border-l border-zinc-800/80">
                    <div className="flex items-center justify-between gap-1">
                      <div className="flex items-center gap-1.5 text-emerald-300">
                        <Monitor className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>Native Desktop (₹99)</span>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shrink-0">
                        Lifetime
                      </span>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60 text-xs sm:text-sm">
                {filteredData.map((item, idx) => (
                  <tr 
                    key={idx}
                    className="hover:bg-zinc-800/40 transition-colors"
                  >
                    {/* Capability Name */}
                    <td className="py-3.5 sm:py-4 px-4 sm:px-6">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-zinc-200">
                          {item.feature}
                        </span>
                        {item.tooltip && (
                          <span 
                            title={item.tooltip}
                            className="text-zinc-500 hover:text-zinc-300 cursor-help shrink-0"
                          >
                            <HelpCircle className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] sm:text-[11px] font-mono text-zinc-500 block mt-0.5">
                        {item.category}
                      </span>
                    </td>

                    {/* Web PWA Value */}
                    <td className="py-3.5 sm:py-4 px-4 sm:px-6 align-middle">
                      {renderValue(item.webPwa, false)}
                    </td>

                    {/* Native Pro Value */}
                    <td className="py-3.5 sm:py-4 px-4 sm:px-6 align-middle bg-zinc-900/40 border-l border-zinc-800/80">
                      {renderValue(item.nativePro, true)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Table Footer Summary CTA */}
          <div className="p-4 sm:p-6 bg-zinc-950/80 border-t border-zinc-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <div className="text-xs text-zinc-400 font-mono text-center sm:text-left">
              <span className="text-emerald-400 font-semibold">Zero Server Uploads:</span> All tools on the Web App are 100% free with zero paywalls.
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3">
              <a
                href={WEB_APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-lg text-xs font-mono font-medium text-zinc-300 hover:text-white border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 transition-colors flex items-center justify-center gap-1.5 min-h-[38px]"
              >
                <span>Launch Free Web App</span>
                <ExternalLink className="w-3 h-3 text-zinc-400" />
              </a>
              <a
                href="#pricing"
                className="px-4 py-2 rounded-lg text-xs font-mono font-medium text-zinc-950 bg-emerald-400 hover:bg-emerald-300 transition-colors flex items-center justify-center gap-1.5 min-h-[38px] font-bold"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Get Desktop License (₹99)</span>
              </a>
            </div>
          </div>
        </div>

      </div>
    </section>
  )
}
