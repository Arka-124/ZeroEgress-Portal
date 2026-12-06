import { useEffect, type RefObject } from 'react'

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

/**
 * All pointer and scroll effects of the classified home page, run imperatively on one
 * requestAnimationFrame loop so React never re-renders while you move the mouse or scroll.
 * Everything is set up inside `root` and torn down on unmount.
 */
export function useDossierEffects(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current
    if (!el) return
    const q = <T extends Element = HTMLElement>(s: string) => el.querySelector<T>(s)
    const qa = <T extends Element = HTMLElement>(s: string) => [...el.querySelectorAll<T>(s)]

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const finePointer = window.matchMedia('(pointer: fine) and (hover: hover)').matches
    const timers: number[] = []
    const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms))
    const off: (() => void)[] = []
    const on = <K extends keyof HTMLElementEventMap>(t: HTMLElement | Window, ev: K, fn: (e: HTMLElementEventMap[K]) => void) => {
      t.addEventListener(ev, fn as EventListener)
      off.push(() => t.removeEventListener(ev, fn as EventListener))
    }

    /* Headline: the redaction bars lift word by word, then the stamp lands. Hover a word to redact it again. */
    const words = qa('.cf-hero h1 .w')
    const heroStamp = q('.hero-stamp')
    if (reduce) {
      words.forEach((w) => w.classList.add('open'))
      heroStamp?.classList.add('hit')
    } else {
      words.forEach((w, i) => later(() => w.classList.add('open'), 500 + i * 200))
      later(() => heroStamp?.classList.add('hit'), 500 + words.length * 200 + 250)
    }
    // Hover-to-redact starts once the opening reveal is over, so a resting cursor can't undo it.
    let hoverReady = reduce
    if (!reduce) later(() => { hoverReady = true }, 500 + words.length * 200 + 400)
    words.forEach((w) => on(w, 'mouseenter', () => { if (hoverReady) w.classList.toggle('open') }))
    words.forEach((w) => on(w, 'click', () => { if (hoverReady && !finePointer) w.classList.toggle('open') }))

    /* Custom cursor with coordinates; it grows and names the action over [data-cur]. */
    const cursor = q('.cf-cursor')
    const coord = q('.cf-coord')
    let mx = window.innerWidth / 2, my = window.innerHeight / 2, cx = mx, cy = my
    if (finePointer) el.classList.add('cursor-on')
    on(window, 'mousemove', (e) => {
      mx = e.clientX; my = e.clientY
      if (!cursor || !coord) return
      const t = (e.target as Element | null)?.closest<HTMLElement>('[data-cur]')
      cursor.classList.toggle('big', !!t)
      cursor.textContent = t?.dataset.cur ?? ''
      coord.textContent = `X ${String(Math.round(mx)).padStart(4, '0')}  Y ${String(Math.round(my + window.scrollY)).padStart(5, '0')}`
    })

    /* Magnetic buttons and tilting evidence cards. */
    if (finePointer && !reduce) {
      qa('.mag').forEach((b) => {
        on(b, 'mousemove', (e) => {
          const r = b.getBoundingClientRect()
          b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`
        })
        on(b, 'mouseleave', () => { b.style.transform = '' })
      })
      qa('.tilt').forEach((c) => {
        on(c, 'mousemove', (e) => {
          const r = c.getBoundingClientRect()
          const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5
          c.style.transform = `perspective(700px) rotateY(${px * 14}deg) rotateX(${-py * 14}deg) scale(1.05)`
        })
        on(c, 'mouseleave', () => { c.style.transform = '' })
      })
    }

    /* Section headings type themselves out the first time they come into view. */
    const io = new IntersectionObserver((entries) => entries.forEach((entry) => {
      const h = entry.target as HTMLElement
      if (!entry.isIntersecting || h.dataset.done) return
      h.dataset.done = '1'
      const out = h.querySelector<HTMLElement>('.tw')
      const text = h.getAttribute('aria-label') ?? ''
      if (!out) return
      if (reduce) { out.textContent = text; return }
      let i = 0
      h.classList.add('caret')
      const tick = () => {
        out.textContent = text.slice(0, ++i)
        if (i < text.length) later(tick, 38)
        else later(() => h.classList.remove('caret'), 900)
      }
      tick()
    }), { threshold: 0.6 })
    qa('[data-type]').forEach((h) => io.observe(h))

    /* UV light: the cursor reveals the hidden ink. Without a mouse the light sweeps by itself. */
    const uvSec = q('.cf-uv'), uvWrap = q('.uvwrap'), uvLit = q('.uvlist.lit')
    let uvAuto = finePointer ? 0 : 0.001
    let uvT = 0
    if (uvSec && uvWrap && uvLit) {
      on(uvSec, 'mousemove', (e) => {
        const r = uvWrap.getBoundingClientRect()
        uvAuto = -1
        uvLit.style.setProperty('--mx', `${e.clientX - r.left}px`)
        uvLit.style.setProperty('--my', `${e.clientY - r.top}px`)
      })
      on(uvSec, 'mouseleave', () => { uvAuto = 1 })
      if (finePointer) uvAuto = 1
    }

    /* Red string between the pins of the evidence board, drawn as the board scrolls in. */
    const board = q('.cf-board'), stringPath = q<SVGPathElement>('.cf-string path')
    let stringLen = 0
    const drawString = () => {
      if (!board || !stringPath) return
      const b = board.getBoundingClientRect()
      const pins = qa('.cf-board .pin').map((p) => {
        const r = p.getBoundingClientRect()
        return [r.left - b.left + r.width / 2, r.top - b.top + r.height / 2] as const
      })
      if (pins.length < 5) return
      const order = [0, 1, 2, 4, 3, 0]
      let d = ''
      order.forEach((i, k) => {
        const [x, y] = pins[i]
        if (k === 0) { d = `M${x} ${y}`; return }
        const [px, py] = pins[order[k - 1]]
        d += ` Q${(px + x) / 2} ${Math.max(py, y) + 60} ${x} ${y}`
      })
      stringPath.setAttribute('d', d)
      stringLen = stringPath.getTotalLength()
      stringPath.style.strokeDasharray = String(stringLen)
    }
    // Cards settle after fonts load; measure again then.
    drawString()
    later(drawString, 600)
    void document.fonts?.ready.then(drawString)
    on(window, 'resize', drawString)

    /* One loop for everything that follows the pointer or the scroll position. */
    const props = qa('.prop')
    const pages = qa('[data-page]')
    const strip = document.querySelector<HTMLElement>('.cf-strip')
    const pageNo = document.querySelector<HTMLElement>('.cf-page-no')
    const progress = q('.cf-progress')
    const redactSec = q('.cf-redact'), redactions = qa('.cf-redact .r'), redactCount = q('.cf-redact-count'), redactStamp = q('.cf-redact .stamp')
    const form = q('.cf .form'), formStamp = q('.cf .form .stamp')
    let lastPage = ''
    let raf = 0
    const frame = () => {
      const vh = window.innerHeight, sy = window.scrollY
      cx += (mx - cx) * 0.22; cy += (my - cy) * 0.22
      if (cursor) cursor.style.transform = `translate(${cx}px, ${cy}px)`
      if (coord) coord.style.transform = `translate(${cx + 22}px, ${cy + 18}px)`
      if (progress) progress.style.width = `${(sy / Math.max(1, document.documentElement.scrollHeight - vh)) * 100}%`

      if (!reduce) props.forEach((p) => {
        const d = Number(p.dataset.d)
        p.style.translate = `${(mx / window.innerWidth - 0.5) * -40 * d}px ${-sy * d + (my / vh - 0.5) * -30 * d}px`
      })

      let current = pages[0]
      pages.forEach((s) => { if (s.getBoundingClientRect().top < vh * 0.4) current = s })
      if (current && current.dataset.page !== lastPage) {
        lastPage = current.dataset.page ?? ''
        if (pageNo) pageNo.textContent = lastPage
        strip?.classList.toggle('dark', current.hasAttribute('data-dark'))
      }

      if (board && stringPath && stringLen) {
        const br = board.getBoundingClientRect()
        const bp = clamp01((vh - br.top) / (vh * 0.9 + br.height * 0.5))
        stringPath.style.strokeDashoffset = String(stringLen * (1 - (reduce ? 1 : bp)))
      }

      if (uvAuto > 0 && uvWrap && uvLit && !reduce) {
        uvT += 0.012
        const r = uvWrap.getBoundingClientRect()
        uvLit.style.setProperty('--mx', `${r.width * (0.5 + 0.42 * Math.sin(uvT))}px`)
        uvLit.style.setProperty('--my', `${r.height * (0.5 + 0.4 * Math.sin(uvT * 1.7))}px`)
      }

      if (redactSec) {
        const rd = redactSec.getBoundingClientRect()
        const p = clamp01(-rd.top / Math.max(1, rd.height - vh))
        const step = 1 / (redactions.length + 1)
        let done = 0
        redactions.forEach((r, i) => {
          const v = clamp01((p - i * step * 0.9) / step)
          r.style.setProperty('--p', String(v))
          if (v > 0.98) done++
        })
        if (redactCount) redactCount.textContent = String(done)
        redactStamp?.classList.toggle('hit', done === redactions.length)
      }

      if (form && formStamp && form.getBoundingClientRect().top < vh * 0.55) formStamp.classList.add('hit')
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      timers.forEach(clearTimeout)
      off.forEach((f) => f())
      io.disconnect()
      el.classList.remove('cursor-on')
    }
  }, [root])
}
