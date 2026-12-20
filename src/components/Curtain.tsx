import { useEffect, useRef, useState } from "react"
import type { InviteDraft, TemplateId } from "../types"
import { PetalRain } from "./PetalRain"
import { Rings } from "./InviteMotion"
import { SealBurst, SoundToggle } from "./InvitedKicker"
import { playOpenChime } from "../lib/chime"

/** القوالب اللي اتحولت لشكل الستارة. لإضافة قالب: حط الفيديو والصورة في public/curtain. */
type CurtainTheme = { video?: string; poster: string; intro?: { video: string; poster: string } }

export const curtainThemes: Partial<Record<TemplateId, CurtainTheme>> = {
  "burgundy-velvet": { video: "/curtain/burgundy.mp4", poster: "/curtain/burgundy.webp" },
  "pearl-shell": { video: "/curtain/pearl-couple.mp4", poster: "/curtain/pearl-couple.webp", intro: { video: "/curtain/pearl-open-short.mp4", poster: "/curtain/pearl-closed.webp" } },
  "garden-gate": { video: "/curtain/garden-couple.mp4", poster: "/curtain/garden-couple.webp", intro: { video: "/curtain/garden-open.mp4", poster: "/curtain/garden-closed.jpg" } },
}

const OPEN_MS = 1800

const initial = (name: string) => Array.from(name.trim())[0] ?? "♡"

/** تاريخ الفرح تحت جملة الدعوة في شاشة الفتح (من غير أسامي). */
const openingDate = (date: string, en: boolean) => {
  const value = new Date(`${date}T00:00:00`)
  return date && !Number.isNaN(value.getTime()) ? new Intl.DateTimeFormat(en ? "en-GB" : "ar-EG", { day: "numeric", month: "long", year: "numeric" }).format(value) : ""
}

type OpeningProps = { draft: InviteDraft; onOpen: () => void; onComplete: () => void; en?: boolean; guestName?: string }

const welcome = (name: string | undefined, en: boolean) => name ? <p className="invite-welcome">{en ? `Welcome ${name}` : `أهلًا ${name}`}</p> : null

export function CurtainOpening(props: OpeningProps) {
  const intro = curtainThemes[props.draft.templateId]?.intro
  return intro ? <VideoOpening {...props} intro={intro} /> : <FabricOpening {...props} />
}

/** شاشة دخول بفيديو: واقف على أول لقطة، والضغطة تشغله، وبعد ما يخلص تظهر الدعوة. */
export function VideoOpening({ draft, intro, onOpen, onComplete, en = false, guestName }: OpeningProps & { intro: { video: string; poster: string } }) {
  const video = useRef<HTMLVideoElement>(null)
  const timer = useRef(0)
  const [open, setOpen] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [ready, setReady] = useState(false)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  useEffect(() => {
    const image = new Image()
    image.onload = image.onerror = () => setReady(true)
    image.src = intro.poster
    const fallback = window.setTimeout(() => setReady(true), 2500)
    return () => window.clearTimeout(fallback)
  }, [intro.poster])

  function finish() {
    window.clearTimeout(timer.current)
    onComplete()
  }

  function start() {
    if (open) return
    setOpen(true)
    playOpenChime()
    onOpen()
    // لو الفيديو ماحملش أو اتمنع، الضيف مايفضلش محبوس
    timer.current = window.setTimeout(finish, 11000)
    video.current?.play().catch(finish)
  }

  return (
    <main className={`curtain-screen video-opening${open && playing ? " is-open" : ""}`} dir="rtl" lang="ar">
      <video ref={video} src={intro.video} poster={intro.poster} muted playsInline preload="auto" onPlaying={() => { setPlaying(true); if (open) { window.clearTimeout(timer.current); timer.current = window.setTimeout(finish, 11000) } }} onWaiting={() => setPlaying(false)} onEnded={finish} onError={open ? finish : undefined} aria-hidden="true" />
      <div className="curtain-invite">
        <span className="invite-kicker">You are invited</span>
        {welcome(guestName, en)}
        <p className="opening-line">
          {en ? "With love, we invite you to share the most beautiful moments of our lives" : "بكل الحب ندعوكم لمشاركتنا أجمل لحظات العمر"}
          {openingDate(draft.date, en) ? <small>{openingDate(draft.date, en)}</small> : null}
        </p>
        <button type="button" className="curtain-seal" onClick={start} aria-label={en ? "Tap to enter" : "اضغط للدخول"}>
          <b>{initial(draft.groom)}<small>❦</small>{initial(draft.bride)}</b>
          {open ? <SealBurst /> : null}
        </button>
        <em>{en ? "Tap the seal to enter" : "اضغط على الختم للدخول"}</em>
      </div>
      <SoundToggle />
      {!ready ? <div className="open-loader" aria-hidden="true"><span>دعوتي</span><i /></div> : null}
      {open && !playing ? <p className="curtain-loading" role="status"><i aria-hidden="true" />{en ? "Opening your invitation…" : "بنفتح الدعوة…"}</p> : null}
    </main>
  )
}

function FabricOpening({ draft, onOpen, onComplete, en = false, guestName }: OpeningProps) {
  const templateId: TemplateId = draft.templateId
  const [open, setOpen] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  function start() {
    if (open) return
    setOpen(true)
    playOpenChime()
    onOpen()
    timer.current = window.setTimeout(onComplete, OPEN_MS)
  }

  return (
    <main className={`curtain-screen${open ? " is-open" : ""}`} dir="rtl" lang="ar">
      <img src={curtainThemes[templateId]?.poster} alt="" className="curtain-behind" />
      <div className="curtain-half curtain-right" aria-hidden="true" />
      <div className="curtain-half curtain-left" aria-hidden="true" />
      <div className="curtain-valance" aria-hidden="true">{Array.from({ length: 3 }, (_, i) => <i key={i} />)}</div>
      <img src="/curtain/burgundy-roses-left.webp" alt="" className="curtain-roses is-left" />
      <img src="/curtain/burgundy-roses-left.webp" alt="" className="curtain-roses is-right" />
      <div className="curtain-invite">
        <span>{en ? "A special evening awaits" : "ليلة مميزة في انتظاركم"}</span>
        <h1 className="invite-kicker">You are invited</h1>
        {welcome(guestName, en)}
        <button type="button" className="curtain-seal" onClick={start} aria-label="اضغط لفتح الدعوة">
          <b>{initial(draft.groom)}<small>❦</small>{initial(draft.bride)}</b>
          {open ? <SealBurst /> : null}
        </button>
        <em>{en ? "Tap the seal to open your invitation" : "اضغط على الختم لفتح الدعوة"}</em>
      </div>
      <SoundToggle />
    </main>
  )
}

export function CurtainHero({ draft, en = false, still = false }: { draft: InviteDraft; en?: boolean; still?: boolean }) {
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
      {theme.video && !still
        ? <video src={theme.video} poster={theme.poster} autoPlay muted playsInline preload="auto" aria-hidden="true" />
        : <img src={theme.poster} alt={still ? (en ? "Preview of a Da3wety digital wedding invitation design" : "معاينة تصميم دعوة زفاف رقمية من دعوتي") : ""} />}
      {still ? null : <PetalRain />}
      <header>
        <span>{en ? "Together with their families" : "بمشاركة العائلتين"}</span>
        <h1><b>{draft.groom}</b> <i>{en ? "&" : "و"}</i> <b>{draft.bride}</b></h1>
        <p>{[date, draft.venue].filter(Boolean).join(" — ")}</p>
        <Rings />
      </header>
      {valid ? (
        <footer>
          <span>{left ? (en ? "The big day is coming" : "باقي على فرحتنا") : (en ? "The celebration has begun" : "فرحتنا بدأت ♡")}</span>
          {left ? (
            <div>{units.map(([value, label]) => <strong key={`${label}${value}`} className="tick">{String(value).padStart(2, "0")}<small>{label}</small></strong>)}</div>
          ) : null}
        </footer>
      ) : null}
      {still ? null : (
        <button
          type="button"
          className="curtain-scroll"
          aria-label={en ? "Scroll down" : "انزل لتحت"}
          onClick={(event) => event.currentTarget.parentElement?.nextElementSibling?.scrollIntoView({ behavior: "smooth" })}
        >
          <span>{en ? "Scroll down" : "اسحب لتحت"}</span>
          <i aria-hidden="true">⌄</i>
        </button>
      )}
    </section>
  )
}

/** معاينة مزدوجة: شكل الدعوة من الداخل هو الأساسي، والانترو ظاهر كلقطة صغيرة. */
export function CurtainThumb({ draft }: { draft: InviteDraft }) {
  const theme = curtainThemes[draft.templateId]
  if (!theme) return null
  const intro = theme.intro

  return (
    <div className="curtain-showcase-thumb" dir="rtl">
      <img className="curtain-showcase-inside" src={theme.poster} alt="شكل الدعوة من الداخل" />
      <div className="curtain-showcase-shade" aria-hidden="true" />
      <span className="curtain-showcase-label">الدعوة من الداخل</span>
      <div className="curtain-showcase-intro">
        {intro ? (
          <img src={intro.poster} alt="" />
        ) : (
          <div className="curtain-showcase-fabric">
            <div className="curtain-half curtain-right" />
            <div className="curtain-half curtain-left" />
            <div className="curtain-valance"><i /><i /><i /></div>
            <img src="/curtain/burgundy-roses-left.webp" alt="" />
          </div>
        )}
        <span>الانترو</span>
      </div>
    </div>
  )
}
