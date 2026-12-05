import { useEffect, useLayoutEffect, useRef, useState } from "react"
import type { InviteDraft } from "../types"
import { ChateauCard } from "./ChateauCard"
import { CurtainThumb, curtainThemes } from "./Curtain"
import { EstateCard } from "./EstateCard"
import { Invitation } from "./Invitation"
import { palaceIntro } from "./PalaceInvite"

const BASE_W = 360
const BASE_H = 640

function CardCountdown({ draft }: { draft: InviteDraft }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  const target = new Date(`${draft.date}T${draft.time || "00:00"}:00`).getTime()
  if (!draft.date || Number.isNaN(target)) return null
  const left = Math.max(0, target - now)
  if (left === 0) return <div className="invite-thumb-countdown invite-thumb-countdown-ended">فرحتنا بدأت ♡</div>
  const units = [
    [Math.floor(left / 86400000), "ي"],
    [Math.floor((left % 86400000) / 3600000), "س"],
    [Math.floor((left % 3600000) / 60000), "د"],
    [Math.floor((left % 60000) / 1000), "ث"],
  ] as const
  return (
    <div className="invite-thumb-countdown" dir="rtl" aria-label="الوقت المتبقي للمناسبة">
      <span>باقي على الفرحة</span>
      <div>
        {units.map(([value, label]) => (
          <strong key={label}>
            {value}
            <small>{label}</small>
          </strong>
        ))}
      </div>
    </div>
  )
}

export function InviteThumb({ draft }: { draft: InviteDraft }) {
  const previewDraft: InviteDraft = { ...draft, groom: "محمد", bride: "سلمى", hosts: "يتشرفان بدعوتكم" }
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.45)

  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const update = () => setScale(el.clientWidth / BASE_W)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  if (draft.templateId === "magnolia-ivory") {
    return (
      <div ref={box} className="invite-thumb">
        <div className="invite-thumb-inner" style={{ width: BASE_W, height: BASE_H, transform: `scale(${scale})` }}>
          <div className="curtain-showcase-thumb magnolia-showcase-thumb" dir="rtl">
            <div className="magnolia-showcase-inside" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
              <Invitation draft={previewDraft} />
            </div>
            <div className="curtain-showcase-shade" aria-hidden="true" />
            <span className="curtain-showcase-label">الدعوة من الداخل</span>
            <div className="curtain-showcase-intro magnolia-showcase-intro">
              <div className="magnolia-envelope-mini" aria-label="ظرف الماجنوليا من الخارج" style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", background: "linear-gradient(145deg,#faf6ee,#e3dace)" }}>
                <img loading="lazy" decoding="async" className="magnolia-envelope-liner" src="/envelopes/magnolia-ivory/liner.jpg" alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
                <img loading="lazy" decoding="async" className="magnolia-envelope-pocket" src="/envelopes/magnolia-ivory/pocket.webp" alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
                <img loading="lazy" decoding="async" className="magnolia-envelope-flap" src="/envelopes/magnolia-ivory/flap.webp" alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
                <img loading="lazy" decoding="async" className="magnolia-envelope-seal" src="/envelopes/magnolia-ivory/seal.webp" alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain" }} />
              </div>
              <span>الانترو والظرف</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (draft.templateId === "royal-blue" || draft.templateId === "emerald-fern") {
    return (
      <div ref={box} className="invite-thumb">
        <div className="invite-thumb-inner" style={{ width: BASE_W, height: BASE_H, transform: `scale(${scale})` }}>
          <Invitation draft={previewDraft} />
        </div>
      </div>
    )
  }

  if (draft.templateId === "golden-palace") {
    return (
      <div ref={box} className="invite-thumb">
        <div className="invite-thumb-inner" style={{ width: BASE_W, height: BASE_H, transform: `scale(${scale})` }}>
          <div className="curtain-showcase-thumb palace-showcase-thumb" dir="rtl">
            <img loading="lazy" decoding="async" className="curtain-showcase-inside" src="/curtain/palace-hall.webp" alt="شكل القصر من الداخل" />
            <div className="curtain-showcase-shade" aria-hidden="true" />
            <span className="curtain-showcase-label">الدعوة من الداخل</span>
            <div className="curtain-showcase-intro">
              <img loading="lazy" decoding="async" src={palaceIntro.poster} alt="انترو القصر الذهبي" />
              <span>الانترو</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (curtainThemes[draft.templateId]) {
    return (
      <div ref={box} className="invite-thumb">
        <div className="invite-thumb-inner" style={{ width: BASE_W, height: BASE_H, transform: `scale(${scale})` }}>
          <CurtainThumb draft={previewDraft} />
        </div>
      </div>
    )
  }

  if (draft.templateId === "chateau") {
    return (
      <div ref={box} className="invite-thumb">
        <div className="invite-thumb-inner" style={{ width: BASE_W, height: BASE_H, transform: `scale(${scale})` }}>
          <div className="chx-site chateau-thumb" dir="rtl" lang="ar">
            <ChateauCard draft={previewDraft} />
          </div>
        </div>
      </div>
    )
  }

  if (draft.templateId === "estate") {
    // نفس كارت الدعوة اللي جوه
    return (
      <div ref={box} className="invite-thumb">
        {/* بنرسمه بمقاس الموبايل وبعدين نصغّره، فيطلع نسخة طبق الأصل */}
        <div className="invite-thumb-inner" style={{ width: BASE_W, height: BASE_H, transform: `scale(${scale})` }}>
          <div className="vaux-site vaux-estate-royal estate-thumb" dir="rtl" lang="ar">
            <EstateCard draft={previewDraft} />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div ref={box} className="invite-thumb">
      <div className="invite-thumb-inner" style={{ width: BASE_W, height: BASE_H, transform: `scale(${scale})` }}>
        <Invitation draft={draft} />
      </div>
      <CardCountdown draft={previewDraft} />
    </div>
  )
}
