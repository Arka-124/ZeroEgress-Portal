import { useSyncExternalStore } from 'react'
import { APP_VERSION } from '../data/releases.ts'

export interface VersionState {
  version: string
  rawVersion: string
  majorVersion: string
  isLive: boolean
  isLoading: boolean
}

export function formatVersionString(ver: string): string {
  const clean = ver.trim().replace(/^v/i, '')
  return clean ? `v${clean}` : APP_VERSION
}

function buildState(raw: string): VersionState {
  const clean = raw.trim().replace(/^v/i, '') || APP_VERSION.replace(/^v/i, '')
  const majorVersion = clean.split('.')[0] || '3'
  return {
    version: `v${clean}`,
    rawVersion: clean,
    majorVersion,
    isLive: false,
    isLoading: false
  }
}

const currentState: VersionState = buildState(APP_VERSION)

function subscribe(): () => void {
  return () => {}
}

function getSnapshot(): VersionState {
  return currentState
}

/**
 * Provides the bundled release version without making any external network requests.
 */
export function useAppVersion(): VersionState {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}
