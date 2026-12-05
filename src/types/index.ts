export type PlatformKey = 'windows' | 'macos' | 'linux'

export interface PlatformInfo {
  name: string
  label: string
  subtext: string
  primaryExt: string
  icon: 'windows' | 'apple' | 'linux'
}

/** One installer of the published GitHub release (see scripts/sync-release.mjs). */
export interface PublishedAsset {
  name: string
  size: number
  sha256: string
  url: string
}

export interface PublishedRelease {
  tag: string
  version: string
  publishedAt: string
  pageUrl: string
  checksumsUrl: string
  assets: PublishedAsset[]
}

export interface BinaryRelease {
  id: string
  platform: PlatformKey
  platformName: string
  arch: string
  fileName: string
  fileSize: string
  format: string
  sha256: string
  sigAvailable: boolean
  downloadUrl: string
  recommendedFor?: string
}

export interface FeaturePillar {
  id: string
  badge: string
  title: string
  tagline: string
  description: string
  stats: { label: string; value: string }[]
  codeSnippet?: string
  icon: string
}

export interface ComparisonItem {
  feature: string
  category: 'Tools' | 'Privacy & Security' | 'Performance & Scale' | 'OS Integration' | 'Licensing & Updates'
  webPwa: string | boolean
  nativePro: string | boolean
  tooltip?: string
}

export interface PricingPlan {
  name: string
  tagline: string
  price: string
  period?: string
  isPopular?: boolean
  description: string
  features: string[]
  ctaText: string
  badge?: string
}
