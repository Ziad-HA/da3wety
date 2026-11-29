import { useCallback, useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import type { Session } from "@supabase/supabase-js"
import { readOwnerToken } from "../lib/storage"
import { useLanguage } from "../lib/language"
import { supabase } from "../lib/supabase"
import { fetchLinkedOrders, fetchSavedDesigns, linkOrderToAccount, type LinkedOrder, type SavedDesign } from "../lib/api"

function extractToken(input: string): string {
  const m = input.match(/dashboard\/([A-Za-z0-9_-]{16,})/)
  if (m) return m[1]
  const t = input.trim()
  return /^[A-Za-z0-9_-]{16,}$/.test(t) ? t : ""
}

export function Account() {
  const navigate = useNavigate()
  const { isEnglish } = useLanguage()
  const saved = readOwnerToken()
  const [value, setValue] = useState("")
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")
  const [session, setSession] = useState<Session | null>(null)
  const [orders, setOrders] = useState<LinkedOrder[]>([])
  const [designs, setDesigns] = useState<SavedDesign[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => { document.title = isEnglish ? "My orders — Da3wety" : "طلبي — دعوتي" }, [isEnglish])

  const refreshOrders = useCallback(async (active: Session) => {
    const [ordersResult, designsResult] = await Promise.all([fetchLinkedOrders(active), fetchSavedDesigns(active)])
    if (ordersResult.ok) setOrders(ordersResult.data.orders ?? [])
    if (designsResult.ok) setDesigns(designsResult.data.designs ?? [])
  }, [])

  useEffect(() => {
    if (!supabase) return
    let alive = true
    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return
      setSession(data.session)
      if (data.session) void refreshOrders(data.session)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next)
      if (next) void refreshOrders(next)
      else { setOrders([]); setDesigns([]) }
    })
    return () => { alive = false; subscription.unsubscribe() }
  }, [refreshOrders])

  async function linkCurrentOrder() {
    if (!session) return
    const token = extractToken(value) || saved
    if (!token) {
      setError(isEnglish ? "Paste your private dashboard link first." : "افتح لوحة الطلب الأول أو الصق لينكها هنا.")
      return
    }
    setLoading(true)
    setError("")
    setMessage("")
    const result = await linkOrderToAccount(session, token)
    if (!result.ok) {
      const errors: Record<string, string> = {
        order_not_found: isEnglish ? "We couldn't find an order for this link." : "مش لاقيين طلب مرتبط باللينك ده.",
        already_linked: isEnglish ? "This order is already linked to another account." : "الطلب ده مربوط بحساب تاني بالفعل.",
        auth_required: isEnglish ? "Please sign in again." : "سجّل دخولك من جديد.",
      }
      setError(errors[result.data.error ?? ""] ?? (isEnglish ? "Couldn't link this order. Try again." : "حصلت مشكلة في ربط الطلب. جرّب تاني."))
    } else {
      setValue("")
      setMessage(isEnglish ? "Your order is now linked to this account." : "اتربط طلبك بحسابك بنجاح.")
      await refreshOrders(session)
    }
    setLoading(false)
  }

  async function signOut() {
    if (!supabase) return
    await supabase.auth.signOut()
    setOrders([])
  }

  function open(event: React.FormEvent) {
    event.preventDefault()
    const token = extractToken(value)
    if (!token) { setError("الصق لينك لوحة الطلب كامل."); return }
    navigate(`/dashboard/${token}`)
  }

  return (
    <main id="main" className="min-h-[70vh] px-4 py-10 sm:py-16">
      <div className="mx-auto max-w-xl rounded-[28px] border border-[#f0dce1] bg-white p-6 text-center shadow-[0_20px_70px_rgba(74,45,51,0.08)] sm:p-9">
        <span className="text-4xl text-[#b83b50]">♡</span>
        <h1 className="mt-3 font-display text-3xl text-[#4a2d33]">{isEnglish ? "My orders & invitations" : "طلبي ودعواتي"}</h1>
        {session ? (
          <>
            <p className="mt-2 text-sm text-[#806b70]">{isEnglish ? "Signed in as" : "مسجّل دخول باسم"}</p>
            <p dir="ltr" className="mt-1 break-all text-sm font-bold text-[#4a2d33]">{session.user.email}</p>
            <button type="button" onClick={signOut} className="mt-2 text-xs font-semibold text-[#a64257] underline">{isEnglish ? "Sign out" : "تسجيل الخروج"}</button>
            <section className="mt-6 rounded-2xl bg-[#fff8f8] p-4 text-right">
              <h2 className="font-bold text-[#4a2d33]">{isEnglish ? "Link an existing order" : "اربط طلبك الحالي بحسابك"}</h2>
              <p className="mt-1 text-xs leading-6 text-[#806b70]">{isEnglish ? "Open your private dashboard link on this device, or paste it below. Only the owner link can authorize linking." : "افتح لينك لوحة طلبك على نفس الجهاز، أو الصقه هنا. لازم يكون معاك لينك المالك الخاص بالطلب عشان نربطه بأمان."}</p>
              <input dir="ltr" value={value} onChange={(e) => { setValue(e.target.value); setError(""); setMessage("") }} placeholder="https://da3wety.vercel.app/dashboard/…" className="mt-3 min-h-11 w-full rounded-xl border border-[#ead9dd] bg-white px-3 text-sm" />
              <button type="button" onClick={() => void linkCurrentOrder()} disabled={loading || (!saved && !value.trim())} className="mt-3 min-h-11 w-full rounded-full bg-[#a64257] px-5 text-sm font-bold text-white disabled:opacity-50">{loading ? (isEnglish ? "Linking…" : "جاري الربط…") : (isEnglish ? "Link order to my account" : "ربط الطلب بحسابي")}</button>
            </section>
            {message ? <p role="status" className="mt-3 rounded-xl bg-green-50 p-3 text-sm font-bold text-green-800">{message}</p> : null}
            {designs.length ? (
              <section className="mt-6 text-right">
                <h2 className="font-bold text-[#4a2d33]">{isEnglish ? "Saved designs" : "تصميماتك المحفوظة"}</h2>
                <p className="mt-1 text-xs leading-6 text-[#806b70]">{isEnglish ? "Your drafts stay linked to your account and can be opened on another device." : "تصميماتك محفوظة على حسابك وتقدر تفتحها وتكملها من أي جهاز بعد تسجيل الدخول."}</p>
                <div className="mt-3 grid gap-2">
                  {designs.map((design) => (
                    <Link key={design.id} to={`/editor/${design.template_id}?design=${design.id}`} className="flex items-center justify-between gap-3 rounded-2xl border border-[#f0dce1] p-4 transition hover:bg-[#fffafb]">
                      <span><strong className="block text-sm text-[#4a2d33]">{design.title}</strong><span className="mt-1 block text-xs text-[#806b70]">{new Date(design.updated_at).toLocaleDateString(isEnglish ? "en" : "ar-EG")} · {design.template_id}</span></span>
                      <span className="shrink-0 text-xs font-bold text-[#a64257]">{isEnglish ? "Continue →" : "كمّل التصميم ←"}</span>
                    </Link>
                  ))}
                </div>
              </section>
            ) : session ? <p className="mt-5 text-xs leading-6 text-[#9a8187]">{isEnglish ? "No saved designs yet. Save one from the invitation editor." : "لسه مفيش تصميمات محفوظة. افتح أي تصميم واضغط «حفظ على حسابي»."}</p> : null}
            {orders.length ? (
              <section className="mt-6 text-right">
                <h2 className="font-bold text-[#4a2d33]">{isEnglish ? "Your linked orders" : "طلباتك المرتبطة بالحساب"}</h2>
                <div className="mt-3 grid gap-2">
                  {orders.map((order) => (
                    <Link key={order.id} to={`/dashboard/${order.owner_token}`} className="flex items-center justify-between gap-3 rounded-2xl border border-[#f0dce1] p-4 transition hover:bg-[#fffafb]">
                      <span><strong className="block text-sm text-[#4a2d33]">{isEnglish ? "Order" : "طلب"} · {order.id}</strong><span className="mt-1 block text-xs text-[#806b70]">{new Date(order.created_at).toLocaleDateString(isEnglish ? "en" : "ar-EG")} · {order.amount} {isEnglish ? "EGP" : "جنيه"}</span></span>
                      <span className="shrink-0 text-xs font-bold text-[#a64257]">{isEnglish ? "Open →" : "فتح ←"}</span>
                    </Link>
                  ))}
                </div>
              </section>
            ) : <p className="mt-5 text-xs leading-6 text-[#9a8187]">{isEnglish ? "No linked orders yet. Link an existing order above." : "لسه مفيش طلبات مرتبطة بالحساب. اربط طلبك من الجزء اللي فوق."}</p>}
          </>
        ) : (
          <>
            <p className="mt-2 text-sm leading-7 text-[#806b70]">{isEnglish ? "Sign in to link your orders and keep your invitations together." : "سجّل دخولك واربط طلباتك بحسابك عشان تلاقي كل دعواتك في مكان واحد."}</p>
            <Link to="/auth" className="btn-gold mt-6 inline-flex w-full justify-center">{isEnglish ? "Sign in with Google or Facebook" : "تسجيل الدخول بجوجل أو فيسبوك"}</Link>
            {saved ? <Link to={`/dashboard/${saved}`} className="btn-ghost mt-3 inline-flex w-full justify-center">{isEnglish ? "Open saved dashboard" : "افتح لوحة طلبك المحفوظة"}</Link> : null}
          </>
        )}
        <form onSubmit={open} className="mt-6 border-t border-[#f2e5e8] pt-5 text-right" noValidate>
          <label className="field"><span>{isEnglish ? "Or open a dashboard link" : "أو افتح لوحة طلب باستخدام لينكها"}</span>
            <input dir="ltr" value={value} onChange={(e) => { setValue(e.target.value); setError("") }} placeholder="https://…/dashboard/…" />
          </label>
          <button type="submit" className="btn-ghost mt-3 w-full">{isEnglish ? "Open dashboard" : "فتح لوحة الطلب"}</button>
        </form>
        {error ? <p className="mt-3 text-sm font-bold text-red-800" role="alert">{error}</p> : null}
        <Link to="/templates" className="mt-5 block text-sm font-bold text-[#a64257] underline underline-offset-4">{isEnglish ? "Browse invitations" : "تصفح الدعوات"}</Link>
      </div>
    </main>
  )
}
