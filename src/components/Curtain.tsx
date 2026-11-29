import { useEffect, useRef, useState } from "react"
import type { InviteDraft, TemplateId } from "../types"

/** القوالب اللي اتحولت لشكل الستارة. لإضافة قالب: حط الفيديو والصورة في public/curtain. */
export const curtainThemes: Partial<Record<TemplateId, { video: string; poster: string }>> = {
  "burgundy-velvet": { video: "/curtain/burgundy.mp4", poster: "/curtain/burgundy.jpg" },
}

const OPEN_MS = 1800

const initial = (name: string) => Array.from(name.trim())[0] ?? "♡"

export function CurtainOpening({ draft, onOpen, onComplete }: { draft: InviteDraft; onOpen: () => void; onComplete: () => void }) {
  const templateId: TemplateId = draft.templateId
  const [open, setOpen] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  function start() {
    if (open) return
    setOpen(true)
    onOpen()
    timer.current = window.setTimeout(onComplete, OPEN_MS)
  }

  return (
    <main className={`curtain-screen${open ? " is-open" : ""}`} dir="rtl" lang="ar">
      <img src={curtainThemes[templateId]?.poster} alt="" className="curtain-behind" />
      <div className="curtain-half curtain-right" aria-hidden="true" />
      <div className="curtain-half curtain-left" aria-hidden="true" />
      <div className="curtain-valance" aria-hidden="true">{Array.from({ length: 3 }, (_, i) => <i key={i} />)}</div>
      <img src="/curtain/burgundy-roses-left.jpg" alt="" className="curtain-roses is-left" />
      <img src="/curtain/burgundy-roses-left.jpg" alt="" className="curtain-roses is-right" />
      <div className="curtain-invite">
        <span>ليلة مميزة في انتظاركم</span>
        <h1>أنتم مدعوون</h1>
        <button type="button" className="curtain-seal" onClick={start} aria-label="اضغط لفتح الدعوة">
          <b>{initial(draft.groom)}<small>❦</small>{initial(draft.bride)}</b>
        </button>
        <em>اضغط على الختم لفتح الدعوة</em>
      </div>
    </main>
  )
}

export function CurtainHero({ draft, en = false }: { draft: InviteDraft; en?: boolean }) {
  const theme = curtainThemes[draft.templateId]
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])
  if (!theme) return null

  const target = new Date(`${draft.date}T${draft.time || "00:00"}:00`).getTime()
  const valid = Boolean(draft.date) && !Number.isNaN(target)
  const left = valid ? Math.max(0, target - now) : 0
  const units: [number, string][] = [
    [Math.floor(left / 86400000), en ? "Days" : "يوم"],
    [Math.floor((left % 86400000) / 3600000), en ? "Hours" : "ساعة"],
    [Math.floor((left % 3600000) / 60000), en ? "Minutes" : "دقيقة"],
    [Math.floor((left % 60000) / 1000), en ? "Seconds" : "ثانية"],
  ]
  const date = valid ? new Intl.DateTimeFormat(en ? "en-GB" : "ar-EG", { day: "numeric", month: "long", year: "numeric" }).format(target) : ""

  return (
    <section className="curtain-hero" dir={en ? "ltr" : "rtl"} style={{ fontFamily: `"${en ? draft.englishFont || "Cormorant Garamond" : draft.arabicFont || "Amiri"}", serif` }}>
      <video src={theme.video} poster={theme.poster} autoPlay muted playsInline preload="auto" aria-hidden="true" />
      <header>
        <span>{en ? "Together with their families" : "بمشاركة العائلتين"}</span>
        <h1><b>{draft.groom}</b> <i>{en ? "&" : "و"}</i> <b>{draft.bride}</b></h1>
        <p>{[date, draft.venue].filter(Boolean).join(" — ")}</p>
      </header>
      {valid ? (
        <footer>
          <span>{left ? (en ? "The big day is coming" : "باقي على فرحتنا") : (en ? "The celebration has begun" : "فرحتنا بدأت ♡")}</span>
          {left ? (
            <div>{units.map(([value, label]) => <strong key={label}>{String(value).padStart(2, "0")}<small>{label}</small></strong>)}</div>
          ) : null}
        </footer>
      ) : null}
    </section>
  )
}

/** صورة القالب في صفحة التصميمات: ستارة مفتوحة نصها وباين منها العرسان. */
export function CurtainThumb({ draft }: { draft: InviteDraft }) {
  return (
    <div className="curtain-thumb" dir="rtl">
      <img src={curtainThemes[draft.templateId]?.poster} alt="" />
      <div className="curtain-thumb-side is-right" />
      <div className="curtain-thumb-side is-left" />
      <div className="curtain-valance">{Array.from({ length: 3 }, (_, i) => <i key={i} />)}</div>
      <div className="curtain-thumb-names">{draft.groom} <i>و</i> {draft.bride}</div>
    </div>
  )
}
