import { shareText } from "../lib/shareText"
import { useState, type CSSProperties } from "react"
import { RsvpForm } from "./RsvpForm"
import type { InviteDraft } from "../types"

type Props = {
  draft: InviteDraft
  inviteId?: string | null
  guestName?: string
  language?: "ar" | "en"
  shareUrl?: string
  preview?: boolean
  palette?: { paper?: string; ink?: string; gold?: string; soft?: string }
  showRsvp?: boolean
  showShare?: boolean
  showParents?: boolean
}

export function InviteParents({ draft, language = "ar", preview = false, palette }: { draft: InviteDraft; language?: "ar" | "en"; preview?: boolean; palette?: { paper?: string; ink?: string; gold?: string; soft?: string } }) {
  const en = language === "en"
  const style = {
    "--add-paper": palette?.paper || "#fffaf5",
    "--add-ink": palette?.ink || "#633c47",
    "--add-gold": palette?.gold || "#b88b58",
    "--add-soft": palette?.soft || "#927b7f",
  } as CSSProperties
  return (
    <div className={`invite-additions invite-additions-${draft.templateId}`} style={style} dir={en ? "ltr" : "rtl"} lang={language}>
            {(draft.groomFather?.trim() || draft.brideFather?.trim() || preview) && (preview || draft.groomFather?.trim() || draft.brideFather?.trim()) ? <section className="invite-additions-parents" aria-label={en ? "Couple’s parents" : "والدا العروسين"}>
              <img src={draft.templateId === "estate" || draft.templateId === "estate-classic" ? "/vaux/flower_divider.jpg" : "/chateau/royal-blue-floral.webp"} alt="" aria-hidden="true" />
              <p className="invite-additions-parents-intro">{en ? "Together with their families" : "بكل الحب يتشرفان بدعوتكم"}</p>
              <div className="invite-additions-parent">
                <span>{en ? "Groom’s father" : "والد العريس الأستاذ"}</span>
                <strong>{draft.groomFather || "—"}</strong>
              </div>
              <span className="invite-additions-parents-heart" aria-hidden="true">♡</span>
              <div className="invite-additions-parent">
                <span>{en ? "Bride’s father" : "والد العروسة الأستاذ"}</span>
                <strong>{draft.brideFather || "—"}</strong>
              </div>
              <img src={draft.templateId === "estate" || draft.templateId === "estate-classic" ? "/vaux/flower_divider.jpg" : "/chateau/royal-blue-floral.webp"} alt="" aria-hidden="true" />
            </section> : null}
    </div>
  )
}

export function InviteAdditions({ draft, inviteId, guestName = "", language = "ar", shareUrl = "", preview = false, palette, showRsvp = true, showShare = true, showParents = true }: Props) {
  const [notice, setNotice] = useState("")
  const [previewAttending, setPreviewAttending] = useState(true)
  const en = language === "en"
  const url = shareUrl || (typeof window !== "undefined" ? window.location.href : "")
  const qrUrl = (() => { try { const parsed = new URL(url, window.location.origin); parsed.searchParams.delete("to"); return parsed.toString() } catch { return url } })()
  const title = en ? `Invitation ${draft.groom} & ${draft.bride}` : `دعوة ${draft.groom} و${draft.bride}`
  const encodedUrl = encodeURIComponent(url)
  const encodedTitle = encodeURIComponent(shareText(draft, en))
  const style = {
    "--add-paper": palette?.paper || "#fffaf5",
    "--add-ink": palette?.ink || "#633c47",
    "--add-gold": palette?.gold || "#b88b58",
    "--add-soft": palette?.soft || "#927b7f",
  } as CSSProperties

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setNotice(en ? "Invitation link copied." : "تم نسخ رابط الدعوة بنجاح.")
    } catch {
      setNotice(en ? "Could not copy automatically. Copy the link from your browser." : "تعذر النسخ تلقائيًا. انسخ رابط الدعوة من شريط المتصفح.")
    }
  }

  const share = async (network: string) => {
    if (network === "instagram" || network === "tiktok") {
      await copyLink()
      return
    }
    if (network === "other" && navigator.share) {
      try { await navigator.share({ title, text: shareText(draft, en), url }); return } catch { /* user cancelled */ }
    }
    const targets: Record<string, string> = {
      whatsapp: `https://wa.me/?text=${encodedTitle}%0A${encodedUrl}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      x: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`,
      other: url,
    }
    if (network === "other") { await copyLink(); return }
    window.open(targets[network], "_blank", "noopener,noreferrer")
  }

  return (
    <div className={`invite-additions invite-additions-${draft.templateId}`} style={style} dir={en ? "ltr" : "rtl"} lang={language}>
      {showParents ? <InviteParents draft={draft} language={language} preview={preview} palette={palette} /> : null}
      {showRsvp ? <section className="invite-additions-rsvp">
        <span className="invite-additions-ornament" aria-hidden="true">✦ ❦ ✦</span>
        <p className="invite-additions-kicker">{en ? "RSVP" : "تأكيد الحضور"}</p>
        <h2>{en ? "Will you be joining us?" : "يسعدنا معرفة تأكيد حضوركم"}</h2>
        <p className="invite-additions-description">{en ? "Send your response and a message directly to the couple." : "سجّل بياناتك وسيصل تأكيدك مباشرة إلى العروسين."}</p>
        {inviteId ? (
          <RsvpForm inviteId={inviteId} language={language} initialName={guestName} />
        ) : preview ? (
          <form className="invite-additions-preview-form" onSubmit={(event) => event.preventDefault()}>
            <label>{en ? "Name" : "الاسم"}<input disabled placeholder={en ? "Full name" : "الاسم بالكامل"} /></label>
            <label>{en ? "Phone number" : "رقم الهاتف"}<input disabled placeholder={en ? "+201xxxxxxxxx" : "01xxxxxxxxx"} /></label>
            <div className="invite-additions-choice" role="radiogroup" aria-label={en ? "Attendance response" : "تأكيد الحضور"}>{[{ value: true, label: en ? "I’ll attend" : "سأحضر بإذن الله" }, { value: false, label: en ? "I can’t attend" : "أعتذر عن الحضور" }].map((option) => <button key={String(option.value)} type="button" role="radio" aria-checked={previewAttending === option.value} onClick={() => setPreviewAttending(option.value)} className={previewAttending === option.value ? "is-selected" : ""}>{option.label}</button>)}</div>
            <label>{en ? "Number of guests" : "عدد الحضور"}<input disabled value="1" readOnly /></label>
            <label>{en ? "A message for the couple" : "رسالة للعروسين"}<textarea disabled placeholder={en ? "Write your message..." : "اكتب رسالتك هنا..."} /></label>
            <button type="button" disabled>{en ? "Send RSVP ♡" : "إرسال تأكيد الحضور ♡"}</button>
            <small>{en ? "Preview only — responses are enabled after publishing." : "نموذج معاينة — يتم تفعيل الإرسال بعد إنشاء الدعوة"}</small>
          </form>
        ) : (
          <p className="invite-additions-description">{en ? "The RSVP form will appear after the invitation is published." : "سيظهر نموذج تأكيد الحضور عند نشر الدعوة."}</p>
        )}
      </section> : null}

      {showShare ? <section className="invite-additions-share">
        <span className="invite-additions-ornament" aria-hidden="true">❦</span>
        <h2>{en ? "Share the invitation" : "شاركوا الدعوة"}</h2>
        <div className="clean-share">
          <button type="button" onClick={() => share("whatsapp")}>{en ? "WhatsApp" : "واتساب"}</button>
          <button type="button" onClick={() => share("other")}>{en ? "Share link" : "مشاركة الرابط"}</button>
        </div>
        {notice ? <p className="invite-additions-status" role="status" aria-live="polite">{notice}</p> : null}
        {url ? <div className="mt-6 border-t border-[color-mix(in_srgb,var(--add-gold)_28%,transparent)] pt-5 text-center"><p className="text-sm font-bold">{en ? "Scan to open the invitation" : "امسح الكود لفتح الدعوة"}</p><img className="mx-auto mt-3 h-36 w-36 rounded-xl border border-[#eadfd8] bg-white p-2" loading="lazy" alt="رمز QR لفتح الدعوة" src={`https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=8&data=${encodeURIComponent(qrUrl)}`} /><p className="mt-2 text-[10px] opacity-70">QR · DA3WETY</p></div> : null}
      </section> : null}


    </div>
  )
}


export function InviteClosingSections({ palette, language = "ar" }: { palette?: { paper?: string; ink?: string; gold?: string; soft?: string }; language?: "ar" | "en" }) {
  const en = language === "en"
  const style = {
    "--add-paper": palette?.paper || "#fffaf5",
    "--add-ink": palette?.ink || "#633c47",
    "--add-gold": palette?.gold || "#b88b58",
    "--add-soft": palette?.soft || "#927b7f",
  } as CSSProperties
  return (
    <div className="invite-additions invite-closing-only" style={style} dir={en ? "ltr" : "rtl"} lang={language}>
      <section className="invite-additions-closing" aria-label="في انتظاركم">
        <h2>{en ? "We can’t wait to see you" : "في انتظاركم"}</h2>
        <p>{en ? "Having you with us is the best gift." : "وجودكم وسطنا هو أجمل هدية لينا"}</p>
      </section>
    </div>
  )
}
