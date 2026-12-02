import { track } from "../lib/siteApi"
import { useEffect, useRef, useState } from "react"
import { Link, Navigate, useNavigate } from "react-router-dom"
import { Invitation } from "../components/Invitation"
import { IconBank, IconWallet } from "../components/Icons"
import { DATE_TOO_FAR_MESSAGE, getPackage, isDateTooFar, isWalletMethodAvailable, site, walletsArePlaceholders } from "../config"
import { getTemplate } from "../data"
import { addInvite, createOrder, fetchDashboard, getHealth, type Health } from "../lib/api"
import { money } from "../lib/format"
import { clearDraft, clearPendingOrder, draftReady, makeOrderId, readDraft, readOwnerToken, readSelectedPackage, writeOwnerToken } from "../lib/storage"
import type { PayMethod } from "../types"
import { useLanguage } from "../lib/language"
import { supabase } from "../lib/supabase"

const methods: { id: PayMethod; title: string; titleEn: string; text: string; textEn: string; icon: typeof IconWallet }[] = [
  { id: "vodafone", title: "فودافون كاش", titleEn: "Vodafone Cash", text: "حوّل المبلغ على الرقم الموضح وأكّد التحويل", textEn: "Transfer to the number shown and confirm your transfer.", icon: IconWallet },
  { id: "instapay", title: "إنستاباي", titleEn: "InstaPay", text: "حوّل باستخدام رقم الموبايل على InstaPay", textEn: "Transfer using the mobile number on InstaPay.", icon: IconBank },
]

export function Checkout() {
  const { isEnglish } = useLanguage()
  const navigate = useNavigate()
  const draft = readDraft()
  const [referralCode] = useState(() => { try { const code=localStorage.getItem("da3wety-referral-code") ?? ""; const at=Number(localStorage.getItem("da3wety-referral-code-at") ?? 0); return Date.now()-at < 30*86400000 ? code : "" } catch { return "" } })
  const [paidPkg, setPaidPkg] = useState("")
  const [paidRemaining, setPaidRemaining] = useState(0)
  const bundle = paidPkg ? getPackage(paidPkg) : getPackage(readSelectedPackage())
  const [health, setHealth] = useState<Health | null>(null)
  const [method, setMethod] = useState<PayMethod>("vodafone")
  const [paidToken, setPaidToken] = useState("")
  const [orderId] = useState(() => makeOrderId())
  const [selfConfirmed, setSelfConfirmed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [copied, setCopied] = useState(false)
  // بعد ما الطلب يتسجل بنمسح المسودة، فلازم مانرجعش العميل للتصميمات قبل ما يوصل لصفحة المشاركة
  const donePath = useRef("")

  useEffect(() => { document.title = isEnglish ? "Checkout — Da3wety" : "تأكيد الطلب — دعوتي" }, [isEnglish])
  useEffect(() => {
    let live = true
    getHealth().then((h) => { if (!live) return; setHealth(h) })
    return () => { live = false }
  }, [])
  // أمر مدفوع من لوحة الزبون: نكمل بنفس الباقة بدون دفع تاني.
  useEffect(() => {
    const token = readOwnerToken()
    if (!token) return
    let live = true
    fetchDashboard(token).then((r) => { if (live && r.ok && r.data.order?.status === "paid" && r.data.remaining > 0) { setPaidToken(token); setPaidPkg(r.data.order.packageId); setPaidRemaining(r.data.remaining) } })
    return () => { live = false }
  }, [])
  if (donePath.current) return <Navigate to={donePath.current} replace />
  if (!draft || !draftReady(draft)) return <Navigate to="/templates" replace />
  const template = getTemplate(draft.templateId)!

  const cont = Boolean(paidToken)
  const finalPrice = cont ? bundle.price : bundle.price - (referralCode ? 50 : 0)
  const dbOn = Boolean(health?.db)
  const tooFar = isDateTooFar(draft.date)
  const methodsShown = methods.filter((m) => isWalletMethodAvailable(m.id as "vodafone" | "instapay"))

  async function pay() {
    if (!draft) return
    setError("")
    // دعوة إضافية في باقة مدفوعة (قاعدة البيانات)
    if (paidToken) {
      setBusy(true)
      const r = await addInvite(paidToken, draft)
      setBusy(false)
      if (!r.ok || !r.data.inviteId) { setError(r.status === 409 ? "الباقة خلصت." : "حصلت مشكلة، جرّب تاني."); return }
      donePath.current = `/done/${r.data.inviteId}`
      track("order")
      clearDraft()
      navigate(donePath.current)
      return
    }
    if (dbOn) {
      if (!isWalletMethodAvailable(method as "vodafone" | "instapay")) { setError("وسيلة التحويل دي غير متاحة حاليًا."); return }
      if (!selfConfirmed) { setError("أكد الأول إنك أتممت التحويل بالفعل."); return }
      setBusy(true)
      const session = supabase ? (await supabase.auth.getSession()).data.session : null
      if (referralCode && !session) { setBusy(false); setError("سجّل دخولك عشان تستخدم خصم الشريك ونمنع الإحالات الذاتية."); return }
      const r = await createOrder({ draft, packageId: bundle.id, method, orderId, referralCode }, session?.access_token)
      if (!r.ok || !r.data.ownerToken) { setBusy(false); setError(r.status === 429 ? "محاولات كتير، جرّب بعد شوية." : "مقدرناش نسجل الطلب، جرّب تاني."); return }
      writeOwnerToken(r.data.ownerToken)
      try { localStorage.removeItem("da3wety-referral-code"); localStorage.removeItem("da3wety-referral-code-at") } catch { /* ignore */ }
      clearPendingOrder()
      donePath.current = "/done/" + r.data.inviteId
      track("order")
      clearDraft()
      setBusy(false)
      navigate(donePath.current)
      return
    }
    setError("تسجيل الطلبات غير متاح مؤقتًا. مفيش أي مبلغ هيتخصم، حاول تاني بعد شوية أو تواصل معانا.")
    return
  }

  const destination = method === "instapay" ? site.instapay : site.vodafoneCash
  const remainingAfterThis = paidToken ? Math.max(0, paidRemaining - 1) : 0

  return (
    <main id="main" dir={isEnglish ? "ltr" : "rtl"} className="mx-auto max-w-5xl px-3 pb-28 pt-6 sm:px-4 sm:py-10 md:py-14">
      <div className="mx-auto mb-6 max-w-2xl text-center sm:mb-8">
        <p className="text-xs font-bold text-[#b83b50]">{isEnglish ? "STEP 2 OF 2" : "الخطوة ٢ من ٢"}</p>
        <h1 className="mt-2 font-display text-4xl text-[#4a2d33] md:text-5xl">{isEnglish ? (cont ? "Add an invitation" : "Confirm your package") : (cont ? "أضف دعوة للباقة" : "تأكيد الباقة")}</h1>
        <p className="mt-3 leading-7 text-[#806b70]">{isEnglish ? (cont ? "This is another invitation included in your already-paid package." : "Review your first invitation and choose your payment method.") : (cont ? "دي دعوة جديدة ضمن الباقة اللي دفعت تمنها بالفعل." : "راجع تفاصيل أول دعوة واختار طريقة الدفع المناسبة.")}</p>
      </div>
      <div className="grid items-start gap-4 sm:gap-6 lg:grid-cols-[300px_1fr]">
        <aside className="order-2 rounded-[26px] border border-[#f0dce1] bg-white p-4 lg:order-1">
          <div className="overflow-hidden rounded-[18px] bg-[#fff8f8]">
            <Invitation draft={draft} en={draft.language === "en"} />
          </div>
          <div className="mt-4 flex items-start justify-between gap-3">
            <div><h2 className="font-bold text-[#4a2d33]">{template.name}</h2><p className="mt-1 text-sm text-[#806b70]">{draft.groom} و{draft.bride}</p></div>
            <p className="font-bold text-[#a64257]">{money(finalPrice)}</p>
          </div>
          <Link to={`/editor/${draft.templateId}`} className="mt-4 inline-block text-sm font-bold text-[#a64257] hover:underline">{isEnglish ? "Edit details" : "تعديل التفاصيل"}</Link>
        </aside>

        <section className="order-1 rounded-[26px] border border-[#f0dce1] bg-white p-4 sm:p-5 md:order-2 md:p-7">
          <div className="rounded-2xl bg-[#fbf7f3] p-4">
            <p className="text-sm text-[#806b70]">{isEnglish ? "Package" : "الباقة"}</p>
            <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
              <strong className="text-lg text-[#4a2d33]">{bundle.name}</strong>
              <strong className="text-xl text-[#08745d]">{money(finalPrice)}</strong>
            </div>
            <p className="mt-2 text-sm text-[#806b70]">
              {cont ? (isEnglish ? `You have ${paidRemaining} invitation(s) remaining in your paid package.` : `متاح لك ${paidRemaining} دعوة من الباقة المدفوعة.`) : referralCode ? (isEnglish ? "Partner referral discount applied: 50 EGP off." : "تم تطبيق خصم الشريك بقيمة 50 جنيه.") : (isEnglish ? `This package includes ${bundle.quantity} different invitations.` : `الباقة بتسمح بإنشاء ${bundle.quantity} دعوة مختلفة.`)}
            </p>
          </div>

          {tooFar ? <p className="mt-4 rounded-xl bg-[#fff9ed] px-4 py-3 text-sm font-bold leading-7 text-[#795a2d]" role="alert">{DATE_TOO_FAR_MESSAGE} متحوّلش أي مبلغ دلوقتي.</p> : null}

          {cont ? (
            <div className="mt-5 rounded-2xl border border-[#cce4d8] bg-[#f2faf5] p-5">
              <h2 className="font-bold text-[#176447]">{isEnglish ? "Your package has already been paid for" : "الدفع اتسجل للباقة بالفعل"}</h2>
              <p className="mt-2 text-sm leading-7 text-[#527566]">{isEnglish ? `No additional payment is needed. Confirm to add this invitation; ${remainingAfterThis} invitations will remain.` : `مش هتدفع تاني. اضغط تأكيد لإضافة الدعوة دي، وهيبقى متاح لك بعدها ${remainingAfterThis} دعوة.`}</p>
              <p className="mt-3 text-xs text-[#527566]">رقم الطلب: {orderId}</p>
            </div>
          ) : (
            <>
              <h2 className="mt-6 text-lg font-bold text-[#4a2d33]">{isEnglish ? "Payment method" : "طريقة الدفع"}</h2>
              <p className="mt-1 text-sm text-[#806b70]">{isEnglish ? "Choose the payment method that works for you." : "اختار وسيلة الدفع اللي تناسبك."}</p>
              <div className="mt-5 grid gap-3" role="radiogroup" aria-label={isEnglish ? "Payment method" : "طريقة الدفع"}>
                {methodsShown.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={method === item.id}
                    onClick={() => { setMethod(item.id); setError("") }}
                    className={`flex min-h-[72px] cursor-pointer items-center gap-4 rounded-2xl border px-4 py-3 text-right transition ${method === item.id ? "border-[#b83b50] bg-[#fff7f8]" : "border-[#f0dce1] bg-white hover:bg-[#fffafa]"}`}
                  >
                    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${method === item.id ? "bg-[#f9e5e9] text-[#a64257]" : "bg-[#faf5f5] text-[#806b70]"}`}>
                      <item.icon className="h-5 w-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold text-[#4a2d33]">{isEnglish ? item.titleEn : item.title}</span>
                      <span className="mt-0.5 block text-sm text-[#806b70]">{isEnglish ? item.textEn : item.text}</span>
                    </span>
                    <span className={`h-4 w-4 rounded-full border ${method === item.id ? "border-[5px] border-[#b83b50]" : "border-[#d9c7cb]"}`} />
                  </button>
                ))}
              </div>

                {!dbOn ? <p className="mt-5 rounded-2xl bg-[#fff9ed] p-4 text-sm leading-7 text-[#795a2d]">تسجيل الطلبات غير متاح مؤقتًا. مش هيتخصم منك أي مبلغ لحد ما الخدمة ترجع.</p> : walletsArePlaceholders ? <p className="mt-5 rounded-2xl bg-[#fffafa] p-4 text-sm leading-7 text-[#806b70]">وسائل التحويل اليدوي غير مفعّلة حاليًا حتى يتم تأكيد بياناتها. جرّب لاحقًا أو تواصل معانا.</p> : <div className="mt-5 rounded-2xl bg-[#fffafa] p-4 ring-1 ring-[#f0dce1]">
                  <p className="text-sm text-[#806b70]">{isEnglish ? `Transfer ${money(finalPrice)} to` : `حوّل ${money(bundle.price)} إلى`} {destination}</p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2"><p className="text-xl font-bold text-[#4a2d33]" dir="ltr">{destination}</p><button type="button" onClick={async () => { try { await navigator.clipboard.writeText(destination); setCopied(true); window.setTimeout(() => setCopied(false), 1800); } catch { setError("مش قادرين ننسخ الرقم تلقائيًا؛ اضغط مطولًا على الرقم وانسخه."); } }} className="min-h-9 rounded-full border border-[#e8c8cf] bg-white px-3 text-xs font-bold text-[#a64257]">{copied ? "تم النسخ ✓" : "نسخ الرقم"}</button></div>
                  <p className="mt-4 text-xs text-[#806b70]">{isEnglish ? "Order number — include it in the transfer note" : "رقم الطلب — اكتبه في ملاحظة التحويل"}</p>
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-2"><p className="break-all font-mono text-sm text-[#a64257]">{orderId}</p><button type="button" onClick={async () => { try { await navigator.clipboard.writeText(orderId); setCopied(true); window.setTimeout(() => setCopied(false), 1800); } catch { setError("انسخ رقم الطلب يدويًا بالضغط المطول عليه."); } }} className="text-[11px] font-bold text-[#a64257] underline underline-offset-4">{copied ? "تم النسخ ✓" : "نسخ"}</button></div>
                  <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-[#ead5d9] bg-white p-3 text-sm leading-6 text-[#62464d]">
                    <input type="checkbox" checked={selfConfirmed} onChange={(event) => setSelfConfirmed(event.target.checked)} className="mt-1 h-4 w-4 accent-[#a64257]" />
                    <span>{isEnglish ? "I confirm that I have transferred the amount to the number shown. I understand the invitation will activate immediately based on my confirmation, without automatic payment verification." : "أؤكد أنني حوّلت المبلغ بالفعل إلى الرقم الموضح، وأفهم أن التفعيل يتم فورًا بناءً على إقراري دون تحقق آلي من وصول التحويل."}</span>
                  </label>
                </div>}
              {walletsArePlaceholders ? <p className="mt-4 text-xs leading-6 text-[#9a6a45]">بيانات المحافظ الحالية تجريبية. حدّثها من src/config.ts قبل استقبال الطلبات.</p> : null}
              {!walletsArePlaceholders && dbOn ? <p className="mt-4 rounded-xl bg-[#fff9ed] p-3 text-xs leading-6 text-[#795a2d]">تنبيه: الدعوة هتتفعل فور تأكيدك، لكن الموقع مش بيتحقق من وصول التحويل حاليًا. برجاء التأكد من التحويل قبل الضغط.</p> : null}
            </>
          )}

          {error ? <div className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-800" role="alert"><p>{error}</p>{referralCode && error.includes("سجّل دخولك") ? <Link to="/auth" className="mt-2 inline-block underline underline-offset-4">تسجيل الدخول</Link> : null}</div> : null}
          <div className="fixed inset-x-0 bottom-0 z-30 mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#f3e6e9] bg-white/95 px-4 py-3 pb-[max(env(safe-area-inset-bottom),12px)] pt-3 backdrop-blur sm:static sm:bg-transparent sm:px-0 sm:pb-0 sm:pt-5">
            <div><p className="text-xs text-[#806b70]">{cont ? "المطلوب الآن" : "إجمالي الباقة"}</p><p className="text-xl font-bold text-[#4a2d33]">{cont ? "بدون دفع إضافي" : money(bundle.price)}</p></div>
            <button type="button" className="btn-gold min-w-44" onClick={pay} disabled={busy || tooFar || (!cont && (!dbOn || !isWalletMethodAvailable(method as "vodafone" | "instapay") || !selfConfirmed))}>
              {busy ? "بنجهّز الدعوة..." : cont ? "أضف الدعوة للباقة" : !dbOn ? "الطلبات غير متاحة مؤقتًا" : walletsArePlaceholders ? "الدفع غير متاح حاليًا" : "أؤكد التحويل وتفعيل الدعوة"}
            </button>
          </div>
        </section>
      </div>
    </main>
  )
}
