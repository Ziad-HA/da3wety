import { useState } from "react"
import type { InviteDraft } from "../types"

/**
 * مكان صورة العروسين (صورة واحدة): بيظهر بس لو فيه صورة مرفوعة.
 * في معاينة القالب بيظهر مكان فاضي عشان العميل يعرف إن ينفع يضيف صورة.
 */
export function PhotoMoments({ draft, preview = false, en = false }: { draft: InviteDraft; preview?: boolean; en?: boolean }) {
  const [broken, setBroken] = useState("")
  // photoTwo احتياطي للدعوات القديمة اللي رفعت الصورة التانية بس
  const src = draft.photoOne || draft.photoTwo
  const photo = src !== broken ? src : ""
  if (!photo && !preview) return null

  return (
    <section className="photo-moments">
      <h2>{en ? "Our photo" : "صورتنا"}</h2>
      <div className="photo-moments-frame">
        {photo
          ? <img src={photo} alt={en ? "Couple photo" : "صورة العروسين"} loading="lazy" onError={() => setBroken(photo)} />
          : <div className="photo-moments-empty"><span aria-hidden="true">♡</span>{en ? "Your photo" : "مكان صورتكم"}</div>}
      </div>
      {!photo ? <p className="photo-moments-note">{en ? "Optional. This section is hidden if you add no photo." : "اختياري: لو ما ضفتوش صورة، المكان ده مش هيظهر في الدعوة."}</p> : null}
    </section>
  )
}
