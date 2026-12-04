import type { PlatformKey } from '../types'
import { APP_VERSION } from '../data/releases'

export interface DetectedOS {
  platform: PlatformKey
  label: string
  sublabel: string
  defaultFileName: string
  arch: string
}

export function detectUserOS(appVersion: string = APP_VERSION): DetectedOS {
  const ver = appVersion

  if (typeof window === 'undefined') {
    return {
      platform: 'windows',
      label: 'Windows',
      sublabel: 'Windows 10 / 11 (x64)',
      defaultFileName: `ZeroEgress-${ver}-windows-x64-setup.exe`,
      arch: 'x64',
    }
  }

  const ua = window.navigator.userAgent.toLowerCase()
  const platform = (window.navigator as unknown as { userAgentData?: { platform?: string } }).userAgentData?.platform?.toLowerCase() ||
                   window.navigator.platform?.toLowerCase() || ''

  // Android detection
  if (ua.includes('android')) {
    return {
      platform: 'android',
      label: 'Android',
      sublabel: 'Android 10+ (Universal ARM64 / x86_64)',
      defaultFileName: `ZeroEgress-${ver}-android-universal.apk`,
      arch: 'ARM64/x86',
    }
  }

  // macOS detection
  if (ua.includes('mac') || platform.includes('mac')) {
    let isAppleSilicon = false

    try {
      // Check WebGL unmasked renderer for Apple M-series GPU
      const canvas = document.createElement('canvas')
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
      if (gl && gl instanceof WebGLRenderingContext) {
        const debugInfo = gl.getExtension('WEBGL_debug_renderer_info')
        if (debugInfo) {
          const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)?.toLowerCase() || ''
          if (renderer.includes('apple m') || (renderer.includes('apple') && !renderer.includes('intel'))) {
            isAppleSilicon = true
          }
        }
      }
    } catch {
      // Fallback
    }

    if (!isAppleSilicon && (ua.includes('arm64') || window.navigator.maxTouchPoints > 0)) {
      isAppleSilicon = true
    }

    return {
      platform: 'macos',
      label: 'macOS',
      sublabel: isAppleSilicon ? 'Apple Silicon (M1–M4)' : 'Apple Silicon & Intel',
      defaultFileName: isAppleSilicon
        ? `ZeroEgress-${ver}-macos-arm64.dmg`
        : `ZeroEgress-${ver}-macos-x64.dmg`,
      arch: isAppleSilicon ? 'arm64' : 'universal',
    }
  }

  // Linux detection
  if (ua.includes('linux') || platform.includes('linux') || platform.includes('x11')) {
    return {
      platform: 'linux',
      label: 'Linux',
      sublabel: 'x86_64 (AppImage & Deb)',
      defaultFileName: `ZeroEgress-${ver}-linux-x86_64.AppImage`,
      arch: 'x86_64',
    }
  }

  // Windows detection (default)
  return {
    platform: 'windows',
    label: 'Windows',
    sublabel: 'Windows 10 / 11 (64-bit)',
    defaultFileName: `ZeroEgress-${ver}-windows-x64-setup.exe`,
    arch: 'x64',
  }
}
