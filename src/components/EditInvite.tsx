import { useState, type FormEvent } from "react"
import { maxInviteDate, todayInCairo } from "../config"
import { occasions } from "../data"
import { updateInvite } from "../lib/api"
import type { InviteDraft } from "../types"
import { VenueField } from "./VenueField"

type TextKey = "groom" | "bride" | "groomFather" | "brideFather" | "date" | "time" | "city" | "hosts" | "message" | "opening" | "rsvpPhone"

const ERRORS: Record<string, string> = {
  date_in_past: "التاريخ ده فات.",
  date_too_far: "التاريخ بعيد أوي (أقصى حاجة 3 شهور).",
  event_passed: "المناسبة خلصت، فمبقاش ينفع تعدّل.",
  expired: "الباقة انتهت.",
  slow_down: "عدّلت كتير، استنى شوية وجرّب تاني.",
  bad_request: "راجع البيانات: في حاجة ناقصة.",
}

/** تعديل بيانات دعوة متفعّلة — اللينك بيفضل زي ما هو. */
export function EditInvite({ token, inviteId, initial, onSaved, onClose }: { token: string; inviteId: string; initial: InviteDraft; onSaved: () => void; onClose: () => void }) {
  const [draft, setDraft] = useState(initial)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const update = (patch: Partial<InviteDraft>) => { setDraft((d) => ({ ...d, ...patch })); setMessage(null) }

  async function save(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    const r = await updateInvite(token, inviteId, draft)
    setBusy(false)
    if (!r.ok) { setMessage({ ok: false, text: ERRORS[r.data.error ?? ""] ?? "متحفظش، جرّب تاني." }); return }
    setMessage({ ok: true, text: "اتحفظ ✓ الدعوة اتحدّثت على نفس اللينك." })
    onSaved()
  }

  const field = (key: TextKey, label: string, max: number, extra: { type?: string; required?: boolean; min?: string; max?: string; wide?: boolean } = {}) => (
    <label className={`block text-sm font-bold text-[#4a2d33] ${extra.wide ? "sm:col-span-2" : ""}`}>
      {label}
      <input type={extra.type ?? "text"} required={extra.required} min={extra.min} max={extra.max} maxLength={max} value={draft[key]} onChange={(e) => update({ [key]: e.target.value })} className="mt-1 min-h-11 w-full min-w-0 rounded-xl border border-[#ead9dd] bg-white px-3 text-base font-normal" />
    </label>
  )

  return (
    <form onSubmit={save} className="mt-4 rounded-2xl border border-[#e8c8cf] bg-[#fffafb] p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm font-bold text-[#4a2d33] sm:col-span-2">
          المناسبة
          <select value={draft.occasion} onChange={(e) => update({ occasion: e.target.value })} className="mt-1 min-h-11 w-full rounded-xl border border-[#ead9dd] bg-white px-3 text-base font-normal">
            {occasions.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        {field("groom", "اسم العريس", 40, { required: true })}
        {field("bride", "اسم العروسة", 40, { required: true })}
        {field("groomFather", "والد العريس", 40)}
        {field("brideFather", "والد العروسة", 40)}
        {field("date", "التاريخ", 10, { type: "date", required: true, min: todayInCairo(), max: maxInviteDate() })}
        {field("time", "الساعة", 5, { type: "time" })}
        <div className="sm:col-span-2">
          <p className="mb-1 text-sm font-bold text-[#4a2d33]">القاعة</p>
          <VenueField value={draft.venue} city={draft.city} mapUrl={draft.mapUrl} address={draft.venueAddress} latitude={draft.venueLat} longitude={draft.venueLng} onChange={(venue, venueAddress, venueLat, venueLng, mapUrl) => update({ venue, venueAddress, venueLat, venueLng, mapUrl })} />
        </div>
        {field("city", "المدينة", 40)}
        {field("rsvpPhone", "رقم للتواصل", 20, { type: "tel" })}
        {field("opening", "الآية أو الافتتاحية", 120, { wide: true })}
        {field("hosts", "سطر الدعوة", 80, { wide: true })}
        {field("message", "رسالة الدعوة", 140, { wide: true })}
      </div>
      {message ? <p role="status" className={`mt-3 text-sm font-bold ${message.ok ? "text-[#176447]" : "text-red-700"}`}>{message.text}</p> : null}
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="submit" disabled={busy} className="min-h-11 rounded-full bg-[#a64257] px-6 text-sm font-bold text-white disabled:opacity-50">{busy ? "بنحفظ…" : "حفظ التعديل"}</button>
        <button type="button" onClick={onClose} className="min-h-11 rounded-full border border-[#e8c8cf] px-5 text-sm font-bold text-[#a64257]">إغلاق</button>
      </div>
    </form>
  )
}
