import { useEffect } from "react"
import { isDateInPast } from "../config"

const SELECTORS = ".palace-sec, .curtain-panel, .curtain-closing, .palace-gallery img, .curtain-panel img, .invite-public-page section, .palace-footer"
const VARIANTS = ["rv-up", "rv-right", "rv-left", "rv-zoom"]

/** حركات الدعوة: ظهور مختلف لكل قسم، وبارالاكس خفيف للخلفية. */
export function InviteMotion() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduce) return
    const root = document.documentElement
    let frame = 0
    const onScroll = () => {
      if (frame) return
      frame = requestAnimationFrame(() => { frame = 0; root.style.setProperty("--sy", String(Math.min(window.scrollY, 900))) })
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    onScroll()

    const seen = new WeakSet<Element>()
    const observer = "IntersectionObserver" in window
      ? new IntersectionObserver((entries) => entries.forEach((entry) => {
          if (entry.isIntersecting) { entry.target.classList.add("rv-in"); observer?.unobserve(entry.target) }
        }), { threshold: 0.12 })
      : null
    const scan = () => {
      let i = 0
      document.querySelectorAll(SELECTORS).forEach((el) => {
        if (seen.has(el) || !observer) return
        seen.add(el)
        const rect = el.getBoundingClientRect()
        if (rect.top < window.innerHeight * 0.9) return // اللي ظاهر من الأول مش بنخبيه
        el.classList.add("rv", VARIANTS[i++ % VARIANTS.length])
        observer.observe(el)
      })
    }
    scan()
    const timer = window.setInterval(scan, 1200) // أقسام بتظهر بعد الفتح
    const safety = window.setTimeout(() => document.querySelectorAll(".rv:not(.rv-in)").forEach((el) => el.classList.add("rv-in")), 20000)
    return () => { window.removeEventListener("scroll", onScroll); window.clearInterval(timer); window.clearTimeout(safety); observer?.disconnect(); root.style.removeProperty("--sy") }
  }, [])
  return null
}

const Rose = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#e0607e" /><circle r={r * 0.72} fill="#c8344f" /><circle r={r * 0.46} fill="#e0607e" /><circle r={r * 0.22} fill="#a02040" />
    <path d={`M${-r * 0.5} 0 Q0 ${-r * 0.6} ${r * 0.5} 0`} fill="none" stroke="#ffc2d1" strokeWidth="1.4" opacity=".7" />
  </g>
)

/** زهور في أركان الشاشة بتتمايل. */
export function FloralFrame() {
  return (
    <div className="floral-frame" aria-hidden="true">
      {["tl", "tr", "bl", "br"].map((pos) => (
        <svg key={pos} className={`ff-corner ff-${pos}`} viewBox="0 0 160 160" width="132" height="132">
          <g fill="#5f8f62"><ellipse cx="86" cy="22" rx="30" ry="9" transform="rotate(18 86 22)" /><ellipse cx="22" cy="88" rx="30" ry="9" transform="rotate(72 22 88)" /><ellipse cx="66" cy="60" rx="28" ry="8" transform="rotate(48 66 60)" /><ellipse cx="108" cy="50" rx="20" ry="6" transform="rotate(-10 108 50)" /><ellipse cx="46" cy="108" rx="20" ry="6" transform="rotate(100 46 108)" /></g>
          <Rose x={38} y={38} r={26} /><Rose x={92} y={26} r={15} /><Rose x={26} y={92} r={15} />
          <circle cx="62" cy="14" r="5" fill="#ffc2d1" /><circle cx="14" cy="64" r="5" fill="#ffc2d1" /><circle cx="76" cy="62" r="4" fill="#fff0f4" />
        </svg>
      ))}
    </div>
  )
}

/** بعد الفرح بيوم: شكر بدل التحضير. */
export function AfterWeddingRibbon({ date }: { date: string }) {
  if (!date) return null
  const day = new Date(`${date}T00:00:00`)
  if (Number.isNaN(day.getTime()) || !isDateInPast(date) || Date.now() - day.getTime() < 36 * 3600_000) return null
  return <p className="after-ribbon">تمّ الفرح 🤍 شكرًا لكل اللي شاركونا أحلى ليلة</p>
}

/** خاتمين متداخلين بيدوروا ببطء. */
export function Rings() {
  return (
    <svg className="rings" viewBox="0 0 64 40" width="64" height="40" aria-hidden="true">
      <circle cx="24" cy="22" r="13" fill="none" stroke="#f0d39a" strokeWidth="3" /><circle cx="40" cy="22" r="13" fill="none" stroke="#e8b45a" strokeWidth="3" />
      <path d="M32 2 l3 5 -3 4 -3 -4z" fill="#fff3dc" />
    </svg>
  )
}
