import { useRef, type CSSProperties } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useGSAP } from "@gsap/react"

gsap.registerPlugin(useGSAP, ScrollTrigger)

/** لكل دعوة توقيع حركي خاص بيها. */
export type FxVariant = "velvet" | "pearl" | "garden" | "gold" | "ivory"

type Preset = { from: gsap.TweenVars; ease: string; duration: number; dust: string }

const PRESETS: Record<FxVariant, Preset> = {
  velvet: { from: { y: 56, opacity: 0 }, ease: "power3.out", duration: 1, dust: "#f0d39a" },
  pearl: { from: { y: 36, scale: 0.94, opacity: 0 }, ease: "back.out(1.3)", duration: 0.95, dust: "#ffc2d1" },
  garden: { from: { y: 34, opacity: 0, clipPath: "inset(16% 0% 0% 0% round 22px)" }, ease: "power2.out", duration: 1.1, dust: "#fffbe6" },
  gold: { from: { opacity: 0, clipPath: "inset(0% 50% 0% 50%)" }, ease: "expo.out", duration: 1.25, dust: "#f5c162" },
  ivory: { from: { y: 44, opacity: 0, scale: 0.97 }, ease: "power3.out", duration: 1.1, dust: "#c9a15a" },
}

const DUST = Array.from({ length: 12 }, (_, i) => ({
  left: `${(i * 83 + 11) % 97}%`,
  top: `${(i * 57 + 23) % 93}%`,
  size: 3 + ((i * 5) % 5),
}))

const HERO = ".curtain-hero, .palace-hero"
const MEDIA = ".curtain-hero > video, .curtain-hero > img, .palace-hero > .palace-art"
const KIDS = "p, .palace-count > *, .royal-count-cell, .curtain-actions > *, .palace-ovals figure, .venue-map-card, .invite-additions-parent"

/**
 * حركات النزول لصفحة الدعوة: ظهور الأقسام، باراالاكس للصور، شريط تقدّم، وغبار ذهبي.
 * بيتحط جوه صفحة الدعوة نفسها (بعد الفتحة) وبيتنضف لوحده مع useGSAP.
 */
export function InviteScrollFX({ variant }: { variant: FxVariant }) {
  const anchor = useRef<HTMLSpanElement>(null)
  const bar = useRef<HTMLElement>(null)
  const dust = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    const root = anchor.current?.closest("main") as HTMLElement | null
    if (!root) return
    const preset = PRESETS[variant]
    const mm = gsap.matchMedia()

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      root.setAttribute("data-fx", variant)
      const container = root.querySelector<HTMLElement>(".curtain-page, .palace-page, .invite-public-page > .grid")
      const cleanups: Array<() => void> = []

      // 1) باراالاكس لميديا الواجهة: صورة/فيديو بيتحركوا أبطأ من الصفحة
      gsap.utils.toArray<HTMLElement>(MEDIA, root).forEach((media) => {
        const hero = media.closest<HTMLElement>(HERO)
        if (!hero) return
        gsap.fromTo(media, { scale: 1.14, yPercent: 0 }, { scale: 1.3, yPercent: 9, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } })
      })

      if (container) {
        // 2) ظهور الأقسام
        const isParts = (el: Element) => el.matches(".invite-additions")
        const raw = Array.from(container.children).filter((el): el is HTMLElement => el instanceof HTMLElement && !el.matches(`${HERO}, .garden-hero, .fx-progress, .fx-dust, [hidden], [data-fx-skip]`))
        const blocks = raw.flatMap((el) => (isParts(el) ? Array.from(el.children).filter((c): c is HTMLElement => c instanceof HTMLElement) : [el]))
        blocks.forEach((el, index) => {
          if (variant === "ivory" && index === 0 && el.classList.contains("magnolia-full")) return
          const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 90%", once: true } })
          tl.from(el, { ...preset.from, duration: preset.duration, ease: preset.ease, clearProps: "transform,opacity,clipPath,scale" })
          const heading = el.querySelector("h2")
          if (heading) tl.from(heading, { y: 24, opacity: 0, duration: 0.8, ease: "power3.out", clearProps: "transform,opacity" }, 0.12)
          const kids = gsap.utils.toArray<HTMLElement>(el.querySelectorAll(KIDS)).slice(0, 10)
          if (kids.length) tl.from(kids, { y: 18, opacity: 0, duration: 0.7, stagger: 0.08, ease: "power2.out", clearProps: "transform,opacity" }, 0.28)
          const orn = el.querySelector<HTMLElement>(".palace-orn")
          if (orn) tl.from(orn, { "--o": 0, duration: 0.9, ease: "power2.out" }, 0.3)
        })

        // 3) باراالاكس جوه إطارات الصور
        gsap.utils.toArray<HTMLElement>(".palace-shot img, .palace-oval img", container).forEach((img) => {
          const frame = img.parentElement
          if (!frame) return
          gsap.fromTo(img, { scale: 1.28, yPercent: -7 }, { scale: 1, yPercent: 7, ease: "none", scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true } })
        })
      }

      // 4) زخارف بتتنفّس بهدوء
      gsap.utils.toArray<HTMLElement>(".palace-orn, .rings, .invite-additions-ornament", root).forEach((el, i) => {
        gsap.to(el, { y: -4, duration: 2.4 + (i % 3) * 0.3, ease: "sine.inOut", repeat: -1, yoyo: true, delay: i * 0.2 })
      })

      // 5) شريط تقدّم النزول
      if (bar.current) {
        gsap.set(bar.current, { scaleX: 0, transformOrigin: getComputedStyle(root).direction === "rtl" ? "100% 50%" : "0% 50%" })
        gsap.to(bar.current, { scaleX: 1, ease: "none", scrollTrigger: { trigger: document.documentElement, start: 0, end: "max", scrub: 0.3 } })
      }

      // 6) غبار ذهبي طافي
      dust.current?.querySelectorAll("i").forEach((dot, i) => {
        gsap.set(dot, { opacity: 0 })
        gsap.to(dot, { opacity: 0.55 + (i % 3) * 0.12, duration: 1.6, delay: i * 0.25, ease: "sine.inOut", repeat: -1, yoyo: true, repeatDelay: (i % 4) * 0.4 })
        gsap.to(dot, { y: -(60 + (i % 5) * 26), x: (i % 2 ? 1 : -1) * (16 + (i % 4) * 9), duration: 7 + (i % 5) * 1.5, delay: i * 0.3, ease: "sine.inOut", repeat: -1, yoyo: true })
      })

      // الصور والخطوط بتغيّر الطول بعد التحميل: نعيد الحساب
      const refresh = () => ScrollTrigger.refresh()
      const timers = [window.setTimeout(refresh, 700), window.setTimeout(refresh, 2200)]
      window.addEventListener("load", refresh)
      let settle = 0
      if (typeof ResizeObserver !== "undefined" && container) {
        const debounced = new ResizeObserver(() => { window.clearTimeout(settle); settle = window.setTimeout(refresh, 250) })
        debounced.observe(container)
        cleanups.push(() => debounced.disconnect())
      }
      cleanups.push(() => { timers.forEach((t) => window.clearTimeout(t)); window.clearTimeout(settle); window.removeEventListener("load", refresh); root.removeAttribute("data-fx") })
      return () => cleanups.forEach((fn) => fn())
    })
  }, { scope: anchor, dependencies: [variant] })

  return (
    <>
      <span ref={anchor} hidden aria-hidden="true" />
      <i ref={bar} className="fx-progress" aria-hidden="true" />
      <div ref={dust} className="fx-dust" aria-hidden="true" style={{ "--fx-dust": PRESETS[variant].dust } as CSSProperties}>
        {DUST.map((d, i) => <i key={i} style={{ left: d.left, top: d.top, width: d.size, height: d.size }} />)}
      </div>
    </>
  )
}
