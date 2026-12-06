import { useEffect, useSyncExternalStore } from 'react'

export type Route = { page: 'home' | 'appendix'; section: string | null }

/**
 * Two pages on one static deploy, without a router or server rewrites:
 *   #/appendix            the technical appendix
 *   #/appendix/compare    the appendix, scrolled to #compare
 *   anything else         the home page (#release etc. are plain anchors on it)
 */
export function parseHash(hash: string): Route {
  const clean = hash.replace(/^#/, '')
  if (clean === '/appendix' || clean.startsWith('/appendix/')) {
    const section = clean.slice('/appendix/'.length) || null
    return { page: 'appendix', section }
  }
  return { page: 'home', section: clean || null }
}

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

const getHash = () => window.location.hash

export function useHashRoute(): Route {
  const hash = useSyncExternalStore(subscribe, getHash, () => '')
  const route = parseHash(hash)

  // After a page switch the target section only exists once React has rendered it.
  useEffect(() => {
    const target = route.section ? document.getElementById(route.section) : null
    if (target) target.scrollIntoView()
    else if (!route.section) window.scrollTo(0, 0)
  }, [route.page, route.section])

  return route
}
