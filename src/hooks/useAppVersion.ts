import { useSyncExternalStore } from 'react'

const FALLBACK_VERSION = '3.2'
const LAST_KNOWN_KEY = 'zeroegress_last_known_version'
const RAW_PACKAGE_JSON_URL = 'https://raw.githubusercontent.com/Arka-124/ZeroEgress/main/package.json'

export interface VersionState {
  version: string
  rawVersion: string
  majorVersion: string
  isLive: boolean
  isLoading: boolean
}

export function formatVersionString(ver: string): string {
  const clean = ver.trim().replace(/^v/i, '')
  return clean ? `v${clean}` : `v${FALLBACK_VERSION}`
}

function buildState(raw: string, isLive: boolean, isLoading: boolean): VersionState {
  const clean = raw.trim().replace(/^v/i, '') || FALLBACK_VERSION
  const majorVersion = clean.split('.')[0] || FALLBACK_VERSION.split('.')[0]
  return {
    version: `v${clean}`,
    rawVersion: clean,
    majorVersion,
    isLive,
    isLoading
  }
}

function readOfflineFallback(fallback: string): string {
  try {
    const saved = localStorage.getItem(LAST_KNOWN_KEY)
    if (saved && saved.trim()) {
      return saved.trim()
    }
  } catch {
    // Ignore storage read errors
  }
  return fallback
}

let currentState: VersionState = buildState(readOfflineFallback(FALLBACK_VERSION), false, true)
let hasStartedFetch = false
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((listener) => listener())
}

async function fetchLatestVersionOnce(): Promise<void> {
  if (hasStartedFetch || typeof window === 'undefined') return
  hasStartedFetch = true

  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 5000)

    // Always bypass browser & CDN caches so every page load gets the latest version from main
    const cacheBustedUrl = `${RAW_PACKAGE_JSON_URL}?t=${Date.now()}`
    const response = await fetch(cacheBustedUrl, {
      signal: controller.signal,
      cache: 'no-store',
      headers: {
        Accept: 'application/json'
      }
    })
    clearTimeout(timeoutId)

    if (!response.ok) {
      throw new Error(`Failed to fetch package.json: ${response.status}`)
    }

    const data = await response.json()
    if (data && typeof data.version === 'string' && data.version.trim()) {
      const raw = data.version.trim()
      currentState = buildState(raw, true, false)

      try {
        localStorage.setItem(LAST_KNOWN_KEY, raw)
      } catch {
        // Ignore storage write errors
      }
      emit()
      return
    }
  } catch {
    // Fall back to last known / default version when offline or unreachable
  }

  currentState = { ...currentState, isLoading: false }
  emit()
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  void fetchLatestVersionOnce()
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot(): VersionState {
  return currentState
}

export function useAppVersion(): VersionState {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}
