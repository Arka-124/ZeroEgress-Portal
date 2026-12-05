import type { BinaryRelease, FeaturePillar, ComparisonItem, PricingPlan } from '../types'
import { PUBLISHED_RELEASE } from './publishedRelease.ts'

export const APP_VERSION = 'v3.10'

/**
 * Tauri bundles use the three-part version from tauri.conf.json (3.6 -> 3.6.0),
 * and tauri-action names the GitHub release v<that version>.
 */
export function toBundleVersion(version: string): string {
  const parts = version.trim().replace(/^v/i, '').split('.').filter(Boolean)
  while (parts.length < 3) parts.push('0')
  return parts.slice(0, 3).join('.')
}

export const BUNDLE_VERSION = toBundleVersion(APP_VERSION)

/** Installer file names exactly as `tauri build` / tauri-action produce them. */
export function tauriFileName(
  kind: 'nsis' | 'msi' | 'dmg-arm64' | 'dmg-x64' | 'appimage' | 'deb',
  version: string = APP_VERSION
): string {
  const v = toBundleVersion(version)
  switch (kind) {
    case 'nsis': return `ZeroEgress_${v}_x64-setup.exe`
    case 'msi': return `ZeroEgress_${v}_x64_en-US.msi`
    case 'dmg-arm64': return `ZeroEgress_${v}_aarch64.dmg`
    case 'dmg-x64': return `ZeroEgress_${v}_x64.dmg`
    case 'appimage': return `ZeroEgress_${v}_amd64.AppImage`
    case 'deb': return `ZeroEgress_${v}_amd64.deb`
  }
}
export const RELEASE_DATE = 'December 2026'
export const WEB_APP_URL = 'https://zero-egress.vercel.app/'
export const GITHUB_REPO_URL = 'https://github.com/Arka-124/ZeroEgress'
export const GITHUB_RELEASES_URL = 'https://github.com/Arka-124/ZeroEgress/releases'
export const PORTAL_REPO_URL = 'https://github.com/Arka-124/ZeroEgress-Portal'

/** Everything is free for now, so the Pricing section and its links are hidden. Set to true to show them. */
export const SHOW_PRICING = false

/** The newest published desktop release; may trail APP_VERSION until its installers are out. */
export const RELEASE_VERSION = PUBLISHED_RELEASE.version
export const CHECKSUMS_URL = PUBLISHED_RELEASE.checksumsUrl

/** Limits of the web app, as src/engine/webLimits.ts in the app sets them. The desktop app has none. */
export const WEB_APP_LIMITS = { maxFileSize: '512 MB', maxVideo: '720p', maxFiles: 20 } as const

export function versionAtLeast(version: string, minimum: string): boolean {
  const a = toBundleVersion(version).split('.').map(Number)
  const b = toBundleVersion(minimum).split('.').map(Number)
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i]
  return true
}

/**
 * Installers carry their own FFmpeg (and test GPU encoders with a real encode) from v3.9.0 on.
 * Copy about the desktop app follows the published release, so it never promises more than the
 * download buttons deliver.
 */
export const DESKTOP_BUNDLES_FFMPEG = versionAtLeast(RELEASE_VERSION, '3.9.0')

/** The published desktop app checks GitHub for signed updates (it can be turned off) from 3.10 on. */
export const DESKTOP_SELF_UPDATES = versionAtLeast(RELEASE_VERSION, '3.10.0')

/**
 * Tools the web app shows with a "Desktop app" badge but runs only in the desktop app.
 * Mirrors DESKTOP_ONLY_TOOLS in the app's src/engine/webLimits.ts.
 */
export const DESKTOP_ONLY_TOOLS = [
  'OCR & Scan to PDF',
  'Verified Redaction',
  'Compare PDF',
  'Summarize',
  'PDF/A',
  'Repair PDF',
  'Workflows & processing receipts',
  'Watch Folders',
  'CAD & Camera RAW',
  'Vector tracing & SVGO',
  'Font Converter',
  'Screen & Page Capture',
  '7z, RAR & disk images',
] as const

/** PDF Studio tools that run in the browser (36 in all; the rest are desktop-only). */
export const WEB_PDF_TOOLS = 24
const DESKTOP_FFMPEG = DESKTOP_BUNDLES_FFMPEG ? 'the FFmpeg included with the app' : 'your system FFmpeg'

export function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`
  return `${bytes} B`
}

type InstallerKind = Parameters<typeof tauriFileName>[0]

/** Each row takes its name, size, hash and link from the actual uploaded file. */
function installer(
  kind: InstallerKind,
  row: Omit<BinaryRelease, 'fileName' | 'fileSize' | 'sha256' | 'sigAvailable' | 'downloadUrl'>
): BinaryRelease | null {
  const expected = tauriFileName(kind, RELEASE_VERSION)
  const asset = PUBLISHED_RELEASE.assets.find((a) => a.name === expected)
  if (!asset) return null
  return {
    ...row,
    fileName: asset.name,
    fileSize: formatFileSize(asset.size),
    sha256: asset.sha256,
    sigAvailable: false,
    downloadUrl: asset.url
  }
}

export const BINARY_RELEASES: BinaryRelease[] = [
  installer('nsis', {
    id: 'win-exe',
    platform: 'windows',
    platformName: 'Windows',
    arch: 'x64',
    format: '.exe (NSIS installer)',
    recommendedFor: 'Windows 10 / 11, 64-bit'
  }),
  installer('msi', {
    id: 'win-msi',
    platform: 'windows',
    platformName: 'Windows',
    arch: 'x64',
    format: '.msi (WiX installer)',
    recommendedFor: 'Enterprise / Intune / GPO deploy'
  }),
  installer('dmg-arm64', {
    id: 'mac-arm64',
    platform: 'macos',
    platformName: 'macOS',
    arch: 'Apple Silicon',
    format: '.dmg (Apple Silicon)',
    recommendedFor: 'macOS 10.15+, M1–M4'
  }),
  installer('dmg-x64', {
    id: 'mac-x64',
    platform: 'macos',
    platformName: 'macOS',
    arch: 'Intel x64',
    format: '.dmg (Intel)',
    recommendedFor: 'macOS 10.15+, Intel'
  }),
  installer('appimage', {
    id: 'linux-appimage',
    platform: 'linux',
    platformName: 'Linux',
    arch: 'x64',
    format: '.AppImage (portable)',
    recommendedFor: 'Most Linux distributions'
  }),
  installer('deb', {
    id: 'linux-deb',
    platform: 'linux',
    platformName: 'Linux',
    arch: 'amd64',
    format: '.deb (package)',
    recommendedFor: 'Ubuntu / Debian / Mint'
  })
].filter((r): r is BinaryRelease => r !== null)

export const VALUE_PILLARS: FeaturePillar[] = [
  {
    id: 'zero-egress',
    badge: 'Verifiable Privacy',
    title: 'Zero-Byte Egress',
    tagline: 'No telemetry. No cloud logging. True air-gapped security.',
    description: `ZeroEgress operates fully local with zero telemetry. The web app and the desktop app both ship a Content-Security-Policy of default-src 'self', so the browser itself refuses any request to another origin.${DESKTOP_SELF_UPDATES ? ' The desktop app makes one kind of request: the signed update check to GitHub, which sends no files and can be turned off.' : ''} Run Wireshark or the built-in network auditor to check it yourself while converting NDAs, medical records, or proprietary media.`,
    stats: [
      { label: DESKTOP_SELF_UPDATES ? 'File bytes sent' : 'Outbound Packets', value: '0 bytes' },
      { label: 'Cloud Uploads', value: '0' },
      { label: 'Air-Gap State', value: 'Verified' }
    ],
    codeSnippet: '<meta http-equiv="Content-Security-Policy" content="default-src \'self\'; ...">\n// networkAuditor.getReport() in src/utils/networkAuditor.ts\n{ isAirGapped: true, externalEgressCount: 0, externalBytesSent: 0 }',
    icon: 'ShieldCheck'
  },
  {
    id: 'all-in-one',
    badge: 'One Suite, Offline',
    title: 'PDF Studio + Universal Converter',
    tagline: 'Every tool of an online PDF suite and a cloud converter, without the upload.',
    description: 'PDF Studio has 36 tools: merge, split, organize, crop, page numbers, compress, repair, OCR, Office and image conversion both ways, PDF/A, edit, sign, forms, watermark, protect, unlock and compare. The Universal Converter reads 114 formats, from HEIC and PSD to 7z, RAR and EPUB, with about 1,700 conversion pairs. Everything runs in WebAssembly on your device.',
    stats: [
      { label: 'PDF tools', value: '36' },
      { label: 'Formats', value: '114' },
      { label: 'Uploads', value: '0' }
    ],
    codeSnippet: 'PDF Studio → Organize · Optimize · Convert to PDF · Convert from PDF\n             Edit & sign · Security · Intelligence & automation\nUniversal Converter → 9 categories, ~1,700 format pairs',
    icon: 'LayoutGrid'
  },
  {
    id: 'receipts',
    badge: 'Only in ZeroEgress',
    title: 'Verified Redaction & Processing Receipts',
    tagline: 'Proof of what happened to a file, not just a promise.',
    description: 'Redaction removes words and personal data (emails, phone and card numbers, IBAN, Aadhaar, PAN, SSN) from the page content, then re-reads the result to prove nothing is left. Every job can produce a receipt with the SHA-256 of each input and output, the settings (never passwords) and the number of network requests made while it ran. Verify a receipt shows whether a file is exactly what a job produced, and whether the receipt was edited. Workflows chain 22 steps into recipes for whole batches, and offline summaries need no AI service.',
    stats: [
      { label: 'Redaction', value: 'Re-read & verified' },
      { label: 'Receipts', value: 'SHA-256 per file' },
      { label: 'Workflow steps', value: '22' }
    ],
    codeSnippet: '{ "tool": "Redact PDF", "network": { "externalRequests": 0 },\n  "inputs":  [{ "name": "contract.pdf", "sha256": "9f2c…" }],\n  "outputs": [{ "name": "contract-redacted.pdf", "sha256": "41ab…" }] }',
    icon: 'ReceiptText'
  },
  {
    id: 'bypass-limits',
    badge: 'Scale Without Bounds',
    title: 'Desktop Disk Streaming',
    tagline: 'Quick jobs in the browser; every tool and no limits in the desktop app.',
    description: `The web app works inside one browser tab, so it opens files up to ${WEB_APP_LIMITS.maxFileSize}, takes ${WEB_APP_LIMITS.maxFiles} at a time and saves video at up to ${WEB_APP_LIMITS.maxVideo}. The Tauri desktop app streams files to disk and converts them with ${DESKTOP_FFMPEG}, keeping 4K as 4K, with no size or count limit. It also has the professional tools the web app leaves out: ${DESKTOP_ONLY_TOOLS.join(', ')}.`,
    stats: [
      { label: 'Web app', value: `${WEB_APP_LIMITS.maxFileSize} · ${WEB_APP_LIMITS.maxVideo}` },
      { label: 'Desktop app', value: 'No limit' },
      { label: 'Server Uploads', value: '0 bytes' }
    ],
    codeSnippet: 'invoke("media_job_run", { jobId, options: { targetFormat: "mp4" } })\n[i] Read from disk by native FFmpeg; source resolution kept',
    icon: 'Cpu'
  },
  {
    id: 'watch-folders',
    badge: 'Native Workflow',
    title: 'Watch Folders',
    tagline: 'Drop files into a folder and find them converted in another.',
    description: `Point the desktop app at an input and an output folder and pick a rule. Each file is converted as soon as it finishes copying in: images to lossless WebP, images with their EXIF/XMP/ICC metadata stripped, or video and audio to MP3 through ${DESKTOP_FFMPEG}. A live log shows every file, and nothing leaves the machine.`,
    stats: [
      { label: 'Rules', value: 'WebP / Strip / MP3' },
      { label: 'Trigger', value: 'File finished copying' },
      { label: 'Network', value: 'Not used' }
    ],
    codeSnippet: 'invoke("start_watch_folder_native", { inputDir, outputDir, targetFormat: "webp" })\n[processed] scan.png -> scan_converted.webp (184,220 -> 61,934 bytes)\n[skipped]   notes.txt: not a PNG, JPEG or WebP image',
    icon: 'Layers'
  },
  {
    id: 'hardware-acceleration',
    badge: 'Native Silicon Speed',
    title: 'Hardware Acceleration',
    tagline: DESKTOP_BUNDLES_FFMPEG
      ? 'Encodes H.264 on your GPU when a test encode shows it works.'
      : 'Uses the GPU video encoders your system FFmpeg reports.',
    description: DESKTOP_BUNDLES_FFMPEG
      ? 'In the browser, video runs in a single WebAssembly worker. The desktop app hands media to the FFmpeg included with it, using every CPU core, and tries each hardware H.264 encoder with a short test encode: NVIDIA NVENC, Intel Quick Sync and AMD AMF on Windows, VideoToolbox on Apple silicon. If none works, or one refuses a file, multi-threaded libx264 does the job.'
      : 'In the browser, video runs in a single WebAssembly worker. The desktop app hands media to your installed FFmpeg instead, using every CPU core and the hardware encoder it finds: NVIDIA NVENC, Apple VideoToolbox, or Intel QuickSync, with multi-threaded libx264 as the fallback. If FFmpeg is missing, the app says so and how to install it.',
    stats: [
      { label: 'GPU Encoders', value: DESKTOP_BUNDLES_FFMPEG ? 'NVENC / QSV / AMF / VideoToolbox' : 'NVENC / VideoToolbox / QSV' },
      { label: 'Detection', value: DESKTOP_BUNDLES_FFMPEG ? 'Test encode' : 'Automatic' },
      { label: 'Fallback', value: 'libx264 (CPU)' }
    ],
    codeSnippet: 'invoke("get_system_capabilities")\n{ ffmpeg_cli_available: true, headless_browser_available: true,\n  hardware_acceleration: { nvenc: true, best_encoder: "h264_nvenc (NVIDIA GPU)" } }',
    icon: 'Zap'
  }
]

export const COMPARISON_DATA: ComparisonItem[] = [
  {
    category: 'Tools',
    feature: 'PDF Studio (merge, split, OCR, Office conversion, edit, sign, forms, PDF/A, compare…)',
    webPwa: `${WEB_PDF_TOOLS} everyday tools: merge, split, compress, convert, edit, sign, forms, protect`,
    nativePro: 'All 36, adding OCR, redaction, Compare, Summarize, PDF/A, Repair and Workflows',
  },
  {
    category: 'Tools',
    feature: 'Universal Converter',
    webPwa: `114 formats, about 1,700 conversion pairs; files up to ${WEB_APP_LIMITS.maxFileSize}`,
    nativePro: DESKTOP_BUNDLES_FFMPEG ? 'Every format, incl. 7z/RAR, camera RAW, fonts and SVG tracing; no size limit; FFmpeg included' : 'Every format, incl. 7z/RAR, camera RAW, fonts and SVG tracing; large media through system FFmpeg',
  },
  {
    category: 'Tools',
    feature: 'Verified redaction of words and personal data',
    webPwa: false,
    nativePro: 'Removed from page content, then re-read to prove it',
  },
  {
    category: 'Tools',
    feature: 'Workflows & processing receipts',
    webPwa: false,
    nativePro: '22-step recipes on batches, SHA-256 receipts you can verify, Watch Folders',
    tooltip: 'A receipt lists the SHA-256 of every input and output and the network requests made while the job ran.'
  },
  {
    category: 'Tools',
    feature: 'OCR & Scan to PDF',
    webPwa: false,
    nativePro: 'Searchable PDFs from scans and camera photos, with per-page confidence',
  },
  {
    category: 'Tools',
    feature: 'Compare, Summarize, PDF/A & Repair',
    webPwa: false,
    nativePro: 'Word and visual diffs, offline summaries, archival PDF/A, damaged-file recovery',
  },
  {
    category: 'Tools',
    feature: 'Pro formats (7z/RAR/ISO, camera RAW, CAD, fonts, SVG tracing, page capture)',
    webPwa: 'ZIP and TAR archives; common image, audio, video and document formats',
    nativePro: 'All of them',
  },
  {
    category: 'Privacy & Security',
    feature: 'Web Utility Suite Access (Images, PDFs, Media, Hashes)',
    webPwa: '100% Free Forever (Zero Paywalls, Zero Logins)',
    nativePro: '100% Free & Bundled in Native App',
    tooltip: 'Every web tool is completely free on https://zero-egress.vercel.app/ without accounts.'
  },
  {
    category: 'Privacy & Security',
    feature: 'Zero Outbound Telemetry or Cloud Logging',
    webPwa: 'Zero telemetry (enforced by Content-Security-Policy)',
    nativePro: DESKTOP_SELF_UPDATES ? 'No telemetry; only the optional signed update check (auditable with Wireshark)' : 'Strict zero byte egress (auditable with Wireshark)',
  },
  {
    category: 'Privacy & Security',
    feature: 'Standalone Offline / Air-Gapped Execution',
    webPwa: 'Requires initial web page load (cached via PWA)',
    nativePro: DESKTOP_SELF_UPDATES ? 'Standalone binary; runs fully offline (update checks can be turned off)' : 'Standalone binary, zero network socket requirement',
    tooltip: 'Native runs on completely disconnected workstations without an internet connection.'
  },
  {
    category: 'Performance & Scale',
    feature: 'Maximum Single File Size',
    webPwa: `${WEB_APP_LIMITS.maxFileSize} per file, ${WEB_APP_LIMITS.maxFiles} files at a time`,
    nativePro: 'No limit (files are streamed to disk)',
    tooltip: 'The web app keeps each file in browser memory, so it caps size and count to stay responsive. The desktop app hands files to native FFmpeg on disk.'
  },
  {
    category: 'Performance & Scale',
    feature: 'Video Output Resolution',
    webPwa: `Up to ${WEB_APP_LIMITS.maxVideo} (larger video is scaled down)`,
    nativePro: 'Source resolution kept (4K stays 4K)',
    tooltip: 'Re-encoding 1080p or 4K on single-threaded WebAssembly takes many minutes, so the web app scales video to 720p. Lossless trims keep the source in both.'
  },
  {
    category: 'Performance & Scale',
    feature: 'Hardware Video & Media Acceleration',
    webPwa: 'In-browser WebAssembly worker',
    nativePro: DESKTOP_BUNDLES_FFMPEG ? 'NVENC, Intel Quick Sync, AMD AMF, Apple VideoToolbox' : 'NVENC, Apple VideoToolbox, Intel QSV',
  },
  {
    category: 'Performance & Scale',
    feature: 'Multi-threaded SIMD Vector Parallelism',
    webPwa: 'Browser Web Workers',
    nativePro: 'All CPU cores through native FFmpeg and Rust',
  },
  {
    category: 'OS Integration',
    feature: 'OS Context Menu ("Open in ZeroEgress")',
    webPwa: false,
    nativePro: 'Optional scripts for Windows Explorer, macOS Finder, and Linux',
    tooltip: 'Registration scripts live in src-tauri/scripts/ and launch the desktop app from the right-click menu.'
  },
  {
    category: 'OS Integration',
    feature: 'Autonomous Watch Folder Automation',
    webPwa: false,
    nativePro: 'Images to WebP, metadata strip, media to MP3 while the app runs',
    tooltip: 'Drop files into a folder and they are converted as soon as they finish copying.'
  },
  {
    category: 'OS Integration',
    feature: 'Tauri Native Rust Backend',
    webPwa: false,
    nativePro: DESKTOP_BUNDLES_FFMPEG ? 'Compiled Rust IPC + bundled native FFmpeg' : 'Compiled Rust IPC + native system FFmpeg execution',
  },
  {
    category: 'Licensing & Updates',
    feature: 'Pricing Model',
    webPwa: 'Free & Open Source (₹0)',
    nativePro: 'Free & Open Source (₹0) + Optional Ed25519 Audit Key',
  }
]

export const PRICING_PLANS: PricingPlan[] = [
  {
    name: 'Web App (PWA)',
    tagline: '100% Free Forever. Zero paywalls, zero accounts, zero limits.',
    price: '₹0',
    period: 'Free & Open Source',
    description: 'Every utility (Universal Converter, the 36-tool PDF Studio, Workflows and receipts, Metadata Stripper, Media Studio, Hashes & Data, Spreadsheets, Archives) runs locally in your browser with bundled WASM assets.',
    features: [
      '100% Free forever with ZERO paywalls',
      'Zero accounts, logins, or tracking required',
      'Bundled local pdf.js, FFmpeg WASM, and Tesseract OCR data',
      'Content-Security-Policy blocks every request to another origin',
      'Real-time networkAuditor verifying zero outbound traffic',
      'Instant drag-and-drop in any modern browser',
      'Offline PWA Service Worker support after first visit'
    ],
    ctaText: 'Open Web App Free',
    badge: '100% Free Forever'
  },
  {
    name: 'Native Desktop (Tauri v2)',
    tagline: 'Free, open-source desktop builds for Windows, macOS, and Linux.',
    price: '₹0',
    period: 'Open Source / Optional Ed25519 Compliance Key',
    isPopular: true,
    description: 'Standalone Tauri v2 + Rust desktop suite with direct disk-path processing, native FFmpeg hardware encoding, watch folders, and offline Ed25519 compliance certificates.',
    features: [
      'Windows (.exe/.msi), macOS (.dmg), and Linux (.AppImage/.deb) CI builds',
      '"Open in ZeroEgress" context-menu scripts in src-tauri/scripts/',
      'Direct local disk processing without browser WASM heap caps',
      DESKTOP_BUNDLES_FFMPEG ? 'FFmpeg included: nothing else to install for audio and video' : 'Native FFmpeg hardware acceleration detection (NVENC / VideoToolbox / QSV)',
      'Watch Folders: images to WebP, metadata strip, media to MP3',
      DESKTOP_BUNDLES_FFMPEG ? 'GPU H.264 encoding checked with a test encode (NVENC / QSV / AMF / VideoToolbox)' : 'Explains how to install FFmpeg or a headless browser when one is missing',
      'Strict Tauri CSP blocking inline scripts and external origins',
      'Offline Ed25519 compliance attestation & JSON/HTML audit export',
      '100% Free & Open Source — build from source or download from GitHub Releases'
    ],
    ctaText: 'View Desktop Releases',
    badge: 'Desktop Suite'
  }
]
