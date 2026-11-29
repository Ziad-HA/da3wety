import { useEffect } from "react"
import { Link, useParams } from "react-router-dom"
import { StoryActions } from "../components/StoryActions"
import { Invitation } from "../components/Invitation"
import { getPackage } from "../config"
import { useInvite } from "../lib/useInvite"
import { clearDraft, readActivePackage, readLast, readOwnerToken, selectPackage } from "../lib/storage"
import { useLanguage } from "../lib/language"

export function Done() {
  const { isEnglish } = useLanguage()
  const { code = "" } = useParams()
  const state = useInvite(code)
  const draft = state.status === "ready" ? state.draft : null
  const token = readOwnerToken()
  const order = readLast()
  const active = readActivePackage()
  const bundle = active ? getPackage(active.packageId) : null
  const remaining = bundle && active ? Math.max(0, bundle.quantity - active.used) : 0

  useEffect(() => {
    document.title = draft ? (isEnglish ? `Invitation ${draft.groom} & ${draft.bride}` : `دعوة ${draft.groom} و${draft.bride}`) : (isEnglish ? "Invitation" : "الدعوة")
  }, [draft, isEnglish])

  if (state.status === "loading") {
    return <main id="main" dir={isEnglish ? "ltr" : "rtl"} className="mx-auto max-w-lg px-4 py-20 text-center"><p role="status" className="font-display text-2xl text-[#a64257]">{isEnglish ? "Preparing your invitation…" : "بنجهّز دعوتك…"}</p></main>
  }
  if (state.status === "expired") {
    return (
      <main id="main" className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="font-display text-4xl text-[#4a2d33]">{isEnglish ? "Invitation expired" : "انتهت صلاحية الدعوة"}</h1>
        <p className="mt-3 leading-8 text-[#806b70]">{isEnglish ? "This invitation link has expired. Contact the host if you need an updated copy." : "مدة تشغيل اللينك ده خلصت. تواصل مع صاحب الدعوة لو محتاج نسخة محدثة."}</p>
      </main>
    )
  }
  if (state.status === "pending") {
    return (
      <main id="main" className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="font-display text-4xl text-[#4a2d33]">{isEnglish ? "Awaiting payment confirmation" : "الدعوة مستنية تأكيد الدفع"}</h1>
        <p className="mt-3 leading-8 text-[#806b70]">{isEnglish ? "Your invitation will be activated after payment is confirmed. You can track it from your dashboard." : "هتتفعّل أول ما يتأكد الدفع، وتقدر تتابع من لوحة طلبك."}</p>
        {token ? <Link to={`/dashboard/${token}`} className="btn-gold mt-6 inline-flex">{isEnglish ? "Open dashboard" : "افتح لوحة الطلب"}</Link> : null}
      </main>
    )
  }
  if (!draft) {
    return (
      <main id="main" className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="font-display text-4xl text-[#4a2d33]">{isEnglish ? "This link is not valid" : "اللينك ده مش صالح"}</h1>
        <Link to="/templates" className="btn-gold mt-6 inline-flex">{isEnglish ? "Choose a new invitation" : "اختار دعوة جديدة"}</Link>
      </main>
    )
  }

  return (
    <main id="main" dir={isEnglish ? "ltr" : "rtl"} className="mx-auto max-w-5xl px-4 py-10 md:py-16">
      <div className="mx-auto mb-9 max-w-2xl text-center">
        <span className="inline-flex rounded-full bg-[#edf7ef] px-4 py-2 text-sm font-bold text-[#38764a]">{isEnglish ? "Your invitation is ready to share" : "الدعوة جاهزة للمشاركة"}</span>
        <h1 className="mt-4 font-display text-4xl text-[#4a2d33] md:text-5xl">{isEnglish ? "Your celebration is ready to share" : "فرحتكم تكمل بوجودهم"}</h1>
        <p className="mt-3 leading-8 text-[#806b70]">{isEnglish ? "Download the invitation image for your WhatsApp Status, or copy the link and send it to your guests." : "حمّل صورة الدعوة لستوري واتساب، أو انسخ اللينك وابعته للضيوف."}</p>
      </div>
      <div className="grid items-start gap-8 md:grid-cols-[minmax(0,340px)_1fr]">
        <div className="mx-auto w-full max-w-[340px] overflow-hidden rounded-[28px] bg-white p-2 shadow-[0_14px_40px_rgba(74,45,51,0.10)] ring-1 ring-[#f0dce1]">
          <Invitation draft={draft} en={isEnglish} />
        </div>
        <section className="rounded-[28px] border border-[#f0dce1] bg-white p-6 md:p-8">
          <p className="text-sm font-bold text-[#a64257]">{isEnglish ? "Congratulations" : "مبروك"}</p>
          <h2 className="mt-2 font-display text-3xl text-[#4a2d33]">{draft.groom} و{draft.bride}</h2>
          <p className="mt-2 leading-7 text-[#806b70]">{isEnglish ? "Your invitation is ready. Choose how you’d like to share it." : "دعوتكم بقت جاهزة. اختار طريقة المشاركة اللي تريحك."}</p>
          {token && state.status === "ready" && state.inviteId ? (
            <Link to={`/dashboard/${token}`} className="mt-4 inline-flex min-h-11 items-center rounded-full bg-[#fff4f5] px-4 text-sm font-bold text-[#a64257]">{isEnglish ? "Order dashboard & guest replies →" : "لوحة الطلب وردود الضيوف ←"}</Link>
          ) : null}
          {order && order.code === code ? <p className="mt-4 text-xs text-[#9a8187]">{isEnglish ? "Order number:" : "رقم الطلب:"} {order.id}</p> : null}
          <div className="mt-6 max-w-sm">
            <StoryActions draft={draft} code={code} />
          </div>

          {bundle && active ? (
            <div className="mt-7 rounded-2xl border border-[#f0dce1] bg-[#fbf7f3] p-4">
              <div className="flex items-center justify-between gap-3">
                <strong className="text-[#4a2d33]">{bundle.name}</strong>
                <span className="text-sm font-bold text-[#08745d]">{active.used} / {bundle.quantity}</span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#eadde0]">
                <div className="h-full rounded-full bg-[#08745d]" style={{ width: `${Math.min(100, (active.used / bundle.quantity) * 100)}%` }} />
              </div>
              <p className="mt-3 text-sm text-[#806b70]">
                {remaining > 0 ? isEnglish ? `${remaining} invitations remaining in your package.` : `متبقي لك ${remaining} دعوة في الباقة.` : (isEnglish ? "You’ve used all invitations in this package." : "استخدمت كل دعوات الباقة.")}
              </p>
              {remaining > 0 ? (
                <Link to="/templates" onClick={clearDraft} className="btn-gold mt-4 w-full">{isEnglish ? "Create the next invitation" : "أنشئ الدعوة التالية"}</Link>
              ) : null}
            </div>
          ) : null}

          {remaining === 0 ? (
            <div className="mt-7 border-t border-[#f3e6e9] pt-5">
              <Link to="/templates" onClick={() => { clearDraft(); selectPackage("single") }} className="text-sm font-bold text-[#a64257] hover:underline">ابدأ طلب جديد ←</Link>
            </div>
          ) : null}
        </section>
      </div>
    </main>
  )
}
