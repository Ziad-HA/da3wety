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

export function InviteAdditions({ draft, inviteId, guestName = "", language = "ar", shareUrl = "", preview = false, palette, showRsvp = true, showShare = true, showParents = true }: Props) {
  const [notice, setNotice] = useState("")
  const en = language === "en"
  const url = shareUrl || (typeof window !== "undefined" ? window.location.href : "")
  const title = en ? `Invitation ${draft.groom} & ${draft.bride}` : `دعوة ${draft.groom} و${draft.bride}`
  const encodedUrl = encodeURIComponent(url)
  const encodedTitle = encodeURIComponent(title)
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
      try { await navigator.share({ title, url }); return } catch { /* user cancelled */ }
    }
    const targets: Record<string, string> = {
      whatsapp: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      x: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`,
      other: url,
    }
    if (network === "other") { await copyLink(); return }
    window.open(targets[network], "_blank", "noopener,noreferrer")
  }

  return (
    <div className={`invite-additions invite-additions-${draft.templateId}`} style={style} dir={en ? "ltr" : "rtl"} lang={language}>
      {showParents && (preview || draft.groomFather?.trim() || draft.brideFather?.trim()) ? <section className="invite-additions-parents" aria-label="والدا العروسين">
        <img src={draft.templateId === "estate" || draft.templateId === "estate-classic" ? "/vaux/flower_divider.jpg" : "/chateau/royal-blue-floral.webp"} alt="" aria-hidden="true" />
        <p className="invite-additions-parents-intro">بكل الحب يتشرفان بدعوتكم</p>
        <div className="invite-additions-parent">
          <span>والد العريس الأستاذ</span>
          <strong>{draft.groomFather || "—"}</strong>
        </div>
        <span className="invite-additions-parents-heart" aria-hidden="true">♡</span>
        <div className="invite-additions-parent">
          <span>والد العروسة الأستاذ</span>
          <strong>{draft.brideFather || "—"}</strong>
        </div>
        <img src={draft.templateId === "estate" || draft.templateId === "estate-classic" ? "/vaux/flower_divider.jpg" : "/chateau/royal-blue-floral.webp"} alt="" aria-hidden="true" />
      </section> : null}
      {showRsvp ? <section className="invite-additions-rsvp">
        <span className="invite-additions-ornament" aria-hidden="true">✦ ❦ ✦</span>
        <p className="invite-additions-kicker">{en ? "RSVP" : "تأكيد الحضور"}</p>
        <h2>{en ? "Will you be joining us?" : "يسعدنا معرفة تأكيد حضوركم"}</h2>
        <p className="invite-additions-description">{en ? "Send your response and a message directly to the couple." : "سجّل بياناتك وسيصل تأكيدك مباشرة إلى العروسين."}</p>
        {inviteId ? (
          <RsvpForm inviteId={inviteId} language={language} initialName={guestName} />
        ) : preview ? (
          <form className="invite-additions-preview-form" onSubmit={(event) => event.preventDefault()}>
            <label>الاسم<input disabled placeholder="الاسم بالكامل" /></label>
            <label>رقم الهاتف<input disabled placeholder="01xxxxxxxxx" /></label>
            <div className="invite-additions-choice"><span>سأحضر بإذن الله</span><span>أعتذر عن الحضور</span></div>
            <label>عدد الحضور<input disabled value="1" readOnly /></label>
            <label>رسالة للعروسين<textarea disabled placeholder="اكتب رسالتك هنا..." /></label>
            <button type="button" disabled>إرسال تأكيد الحضور ♡</button>
            <small>نموذج معاينة — يتم تفعيل الإرسال بعد إنشاء الدعوة</small>
          </form>
        ) : (
          <p className="invite-additions-description">سيظهر نموذج تأكيد الحضور عند نشر الدعوة.</p>
        )}
      </section> : null}

      {showShare ? <section className="invite-additions-share">
        <span className="invite-additions-ornament" aria-hidden="true">❦</span>
        <h2>{en ? "Share the invitation" : "شاركوا الدعوة"}</h2>
        <div className="clean-share">
          <button type="button" onClick={() => share("whatsapp")}>{en ? "WhatsApp" : "واتساب"}</button>
          <button type="button" onClick={() => share("other")}>{en ? "Share link" : "مشاركة الرابط"}</button>
        </div>
        {notice ? <p className="invite-additions-status" role="status" aria-live="polite">{notice}</p> : null}\n        {url ? <div className="mt-6 border-t border-[color-mix(in_srgb,var(--add-gold)_28%,transparent)] pt-5 text-center"><p className="text-sm font-bold">{en ? "Scan to open the invitation" : "امسح الكود لفتح الدعوة"}</p><img className="mx-auto mt-3 h-36 w-36 rounded-xl border border-[#eadfd8] bg-white p-2" loading="lazy" alt="رمز QR لفتح الدعوة" src={`https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=8&data=${encodeURIComponent(url)}`} /><p className="mt-2 text-[10px] opacity-70">QR · DA3WETY</p></div> : null}
      </section> : null}


    </div>
  )
}


export function InviteClosingSections({ palette }: { palette?: { paper?: string; ink?: string; gold?: string; soft?: string } }) {
  const style = {
    "--add-paper": palette?.paper || "#fffaf5",
    "--add-ink": palette?.ink || "#633c47",
    "--add-gold": palette?.gold || "#b88b58",
    "--add-soft": palette?.soft || "#927b7f",
  } as CSSProperties
  return (
    <div className="invite-additions invite-closing-only" style={style} dir="rtl" lang="ar">
      <section className="invite-additions-closing" aria-label="في انتظاركم">
        <h2>في انتظاركم</h2>
        <p>وجودكم وسطنا هو أجمل هدية لينا</p>
      </section>
    </div>
  )
}
