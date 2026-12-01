import { useState } from "react"
import { setSoundMuted, soundMuted } from "../lib/chime"

/** عنوان شاشة الفتح لباقي القوالب. */
export function InvitedKicker() {
  return <p className="invite-kicker-lite" aria-hidden="true">You are invited</p>
}

/** زرار كتم صوت الفتح. */
export function SoundToggle() {
  const [muted, setMuted] = useState(soundMuted)
  return (
    <button type="button" className="open-sound-toggle" aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"} aria-pressed={muted}
      onClick={(event) => { event.stopPropagation(); setSoundMuted(!muted); setMuted(!muted) }}>
      {muted ? "🔇" : "🔊"}
    </button>
  )
}

/** ورد بيتفتت من الختم لحظة الضغط. */
export function SealBurst() {
  return (
    <span className="seal-burst" aria-hidden="true">
      {Array.from({ length: 14 }, (_, i) => <i key={i} style={{ ["--a" as string]: `${i * (360 / 14)}deg`, ["--r" as string]: `${90 + (i % 3) * 36}px` }} />)}
    </span>
  )
}
