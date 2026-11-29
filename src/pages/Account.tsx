import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import type { Session } from "@supabase/supabase-js"
import { claimAccountOrder, fetchAccount, updateAccountInviteDate, type AccountOrder } from "../lib/api"
import { readOwnerToken, writeOwnerToken } from "../lib/storage"
import { supabase } from "../lib/supabase"
import { useLanguage } from "../lib/language"

function extractToken(input: string): string {
  const match = input.match(/dashboard\/([A-Za-z0-9_-]{16,})/)
  if (match) return match[1]
  const token = input.trim()
  return /^[A-Za-z0-9_-]{16,}$/.test(token) ? token : ""
}

function orderStatus(status: AccountOrder["status"]) {
  if (status === "paid") return { label: "مفعّل", className: "bg-[#edf7ef] text-[#28734d]" }
  if (status === "pending") return { label: "بانتظار مراجعة الدفع", className: "bg-[#fff5df] text-[#8a6425]" }
  if (status === "rejected") return { label: "محتاج مراجعة", className: "bg-red-50 text-red-700" }
  return { label: "انتهت الصلاحية", className: "bg-[#f4eeee] text-[#806b70]" }
}

export function Account() {
  const { isEnglish } = useLanguage()
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [orders, setOrders] = useState<AccountOrder[]>([])
  const [value, setValue] = useState("")
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [busy, setBusy] = useState("")
  const [dates, setDates] = useState<Record<string, string>>({})

  useEffect(() => {
    document.title = isEnglish ? "My invitations — Da3wety" : "حسابي ودعواتي — دعوتي"
  }, [isEnglish])

  async function refresh(accessToken: string) {
    setLoading(true)
    const result = await fetchAccount(accessToken)
    if (result.ok) {
      setOrders(result.data.orders ?? [])
      setError("")
    } else {
      setError(result.status === 401 ? "انتهت جلسة الدخول. سجّل دخولك تاني." : "مقدرناش نحمّل طلباتك دلوقتي. جرّب تاني.")
    }
    setLoading(false)
  }

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }
    let live = true
    const acceptSession = async (next: Session | null) => {
      if (!live) return
      setSession(next)
      if (!next) {
        setOrders([])
        setLoading(false)
        return
      }
      const previousToken = readOwnerToken()
      if (previousToken) {
        // Link an order created before account sign-in, if this browser still has its private order token.
        await claimAccountOrder(next.access_token, previousToken)
      }
      if (live) await refresh(next.access_token)
    }
    void supabase.auth.getSession().then(({ data }) => acceptSession(data.session))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      void acceptSession(nextSession)
    })
    return () => {
      live = false
      subscription.unsubscribe()
    }
  }, [])

  async function claim(event: React.FormEvent) {
    event.preventDefault()
    if (!session) return
    const token = extractToken(value)
    if (!token) {
      setError("الصق لينك لوحة الطلب كامل أو التوكن الموجود في آخر اللينك.")
      return
    }
    setBusy("claim")
    setError("")
    setNotice("")
    const result = await claimAccountOrder(session.access_token, token)
    setBusy("")
    if (!result.ok) {
      setError(result.status === 409 ? "الطلب ده مربوط بحساب تاني بالفعل." : result.status === 404 ? "ملقيناش طلب بالتوكن ده. راجع اللينك وحاول تاني." : "تعذر ربط الطلب. حاول تاني.")
      return
    }
    setValue("")
    setNotice("اتضاف الطلب لحسابك بنجاح.")
    await refresh(session.access_token)
  }

  async function saveDate(inviteId: string) {
    if (!session) return
    const date = dates[inviteId]
    if (!date) return
    setBusy(inviteId)
    setError("")
    setNotice("")
    const result = await updateAccountInviteDate(session.access_token, inviteId, date)
    setBusy("")
    if (!result.ok) {
      setError(result.status === 400 ? "التاريخ غير صحيح أو أبعد من 3 شهور." : "مقدرناش نحفظ التاريخ. حاول تاني.")
      return
    }
    setNotice("تم تحديث تاريخ المناسبة.")
    await refresh(session.access_token)
  }

  async function copyInvite(id: string) {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/i/${id}`)
      setNotice("تم نسخ لينك الدعوة.")
    } catch {
      setError("تعذر النسخ تلقائيًا. افتح الدعوة وانسخ اللينك من المتصفح.")
    }
  }

  if (!supabase) {
    return <main id="main" className="mx-auto grid min-h-[65vh] max-w-lg place-items-center px-4 py-12"><section className="w-full rounded-[28px] border border-[#f0dce1] bg-white p-7 text-center"><h1 className="font-display text-3xl text-[#4a2d33]">حسابك في دعوتي</h1><p className="mt-3 text-sm leading-7 text-[#806b70]">تسجيل الدخول مش متاح مؤقتًا. حاول بعد شوية.</p></section></main>
  }

  if (!session) {
    return (
      <main id="main" dir={isEnglish ? "ltr" : "rtl"} className="grid min-h-[70vh] place-items-center px-4 py-10">
        <section className="w-full max-w-md rounded-[30px] border border-[#f0dce1] bg-white p-7 text-center shadow-[0_20px_70px_rgba(74,45,51,.08)] sm:p-9">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-[#fff0f2] text-3xl text-[#b83250]">♡</div>
          <p className="mt-5 text-[10px] font-extrabold tracking-[.25em] text-[#b46b7a]">DA3WETY · MY ACCOUNT</p>
          <h1 className="mt-3 font-display text-3xl text-[#482a32]">{isEnglish ? "Your invitations, together" : "كل دعواتك في مكان واحد"}</h1>
          <p className="mt-3 text-sm leading-7 text-[#88747a]">{isEnglish ? "Sign in to see your orders, invitations, payment status and event details." : "سجّل دخولك علشان تشوف كل طلباتك ودعواتك وحالة الدفع وتعدّل تاريخ مناسبتك."}</p>
          <Link to="/auth" className="btn-gold mt-6 w-full">{isEnglish ? "Sign in / Create account" : "تسجيل الدخول أو إنشاء حساب"}</Link>
          <p className="mt-4 text-xs leading-6 text-[#9a8187]">لو عندك طلب قديم، احتفظ بلينك لوحة الطلب عشان تربطه بحسابك بعد الدخول.</p>
        </section>
      </main>
    )
  }

  const inviteCount = orders.reduce((total, order) => total + order.invites.length, 0)
  const pendingCount = orders.filter((order) => order.status === "pending" || order.status === "rejected").length
  const activeCount = orders.filter((order) => order.status === "paid").length

  return (
    <main id="main" dir={isEnglish ? "ltr" : "rtl"} className="mx-auto max-w-5xl px-3 py-8 sm:px-4 md:py-12">
      <header className="rounded-[28px] border border-[#f0dce1] bg-[linear-gradient(135deg,#fff8f8,#fffdf8)] p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-extrabold tracking-[.25em] text-[#b46b7a]">DA3WETY · YOUR ACCOUNT</p>
            <h1 className="mt-2 font-display text-3xl text-[#482a32] sm:text-4xl">{isEnglish ? "My invitations" : "حسابي ودعواتي"}</h1>
            <p dir="ltr" className="mt-2 break-all text-xs text-[#9a8187]">{session.user.email}</p>
          </div>
          <button type="button" onClick={() => void supabase.auth.signOut()} className="rounded-full border border-[#e8c8cf] bg-white px-4 py-2 text-xs font-bold text-[#a64257]">{isEnglish ? "Sign out" : "تسجيل الخروج"}</button>
        </div>
        <div className="mt-5 grid grid-cols-3 gap-2">
          <div className="rounded-2xl bg-white/85 p-3 text-center"><strong className="block text-2xl text-[#4a2d33]">{orders.length}</strong><span className="text-[11px] text-[#806b70]">الطلبات</span></div>
          <div className="rounded-2xl bg-white/85 p-3 text-center"><strong className="block text-2xl text-[#4a2d33]">{inviteCount}</strong><span className="text-[11px] text-[#806b70]">الدعوات</span></div>
          <div className="rounded-2xl bg-white/85 p-3 text-center"><strong className="block text-2xl text-[#4a2d33]">{pendingCount}</strong><span className="text-[11px] text-[#806b70]">تحتاج متابعة</span></div>
        </div>
      </header>

      {error ? <p role="alert" className="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{error}</p> : null}
      {notice ? <p role="status" className="mt-4 rounded-xl border border-[#d9eadf] bg-[#f2faf5] px-4 py-3 text-sm font-bold text-[#28734d]">{notice}</p> : null}

      <section className="mt-5 rounded-[24px] border border-[#f0dce1] bg-white p-4 sm:p-5">
        <h2 className="font-bold text-[#4a2d33]">عندك طلب قديم؟ اربطه بحسابك</h2>
        <p className="mt-1 text-xs leading-6 text-[#806b70]">الصق لينك لوحة الطلب اللي وصلك بعد الشراء، وهيظهر مع باقي طلباتك هنا.</p>
        <form onSubmit={claim} className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input dir="ltr" value={value} onChange={(event) => setValue(event.target.value)} placeholder="https://da3wety.vercel.app/dashboard/..." className="min-h-11 min-w-0 flex-1 rounded-xl border border-[#ead9dd] bg-[#fffdfd] px-3 text-sm" />
          <button disabled={busy === "claim"} className="min-h-11 rounded-xl bg-[#a64257] px-5 text-sm font-bold text-white disabled:opacity-50">{busy === "claim" ? "جاري الربط…" : "ربط الطلب"}</button>
        </form>
      </section>

      <div className="mt-7 flex items-center justify-between gap-3">
        <h2 className="font-display text-2xl text-[#4a2d33]">طلباتك ودعواتك</h2>
        <Link to="/templates" className="text-xs font-bold text-[#a64257] underline underline-offset-4">اختار تصميم جديد</Link>
      </div>

      {loading ? <p role="status" className="py-12 text-center text-sm font-bold text-[#a64257]">بنحمّل دعواتك…</p> : null}
      {!loading && orders.length === 0 ? (
        <section className="mt-4 rounded-[24px] border border-dashed border-[#e8c8cf] bg-white p-8 text-center">
          <span className="text-4xl text-[#b83b50]">♡</span>
          <h3 className="mt-3 font-display text-2xl text-[#4a2d33]">لسه مفيش طلبات مرتبطة بحسابك</h3>
          <p className="mt-2 text-sm leading-7 text-[#806b70]">ابدأ باختيار تصميم، أو اربط طلبك القديم من اللينك اللي وصلك بعد الشراء.</p>
          <Link to="/templates" className="btn-gold mt-5 inline-flex">تصفح الدعوات</Link>
        </section>
      ) : null}

      <div className="mt-4 grid gap-4">
        {orders.map((order) => {
          const status = orderStatus(order.status)
          return (
            <section key={order.id} className="overflow-hidden rounded-[26px] border border-[#f0dce1] bg-white shadow-[0_10px_35px_rgba(74,45,51,.04)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f5e9ec] bg-[#fffafb] p-4 sm:px-5">
                <div><p className="text-[10px] font-bold tracking-wider text-[#b46b7a]">ORDER · {order.packageId.toUpperCase()}</p><h3 className="mt-1 font-mono text-sm font-bold text-[#4a2d33]">{order.id}</h3><p className="mt-1 text-[11px] text-[#9a8187]">{new Date(order.createdAt).toLocaleDateString("ar-EG")} · {order.amount} جنيه</p></div>
                <span className={`rounded-full px-3 py-2 text-[11px] font-bold ${status.className}`}>{status.label}</span>
              </div>
              {order.status === "pending" ? <div className="border-b border-[#f5e9ec] bg-[#fff9ed] px-4 py-3 text-xs leading-6 text-[#795a2d]">طلبك وصلنا. ابعت إيصال التحويل ورقم الطلب على واتساب، والتفعيل هيتم بعد المراجعة.</div> : null}
              {order.status === "rejected" ? <div className="border-b border-[#f5e9ec] bg-red-50 px-4 py-3 text-xs leading-6 text-red-700">فيه مشكلة في تأكيد الطلب. تواصل معانا على واتساب واذكر رقم الطلب.</div> : null}
              {order.status === "paid" && order.expiresAt ? <p className="px-4 pt-3 text-[11px] text-[#527566]">الباقة صالحة لحد {new Date(order.expiresAt).toLocaleDateString("ar-EG")}</p> : null}
              <div className="grid gap-3 p-4 sm:p-5">
                {order.invites.map((invite) => {
                  const currentDate = dates[invite.id] ?? invite.draft.date
                  return (
                    <article key={invite.id} className="rounded-2xl border border-[#f0dce1] bg-[#fffdfd] p-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div><h4 className="font-display text-xl text-[#4a2d33]">{invite.draft.groom} و{invite.draft.bride}</h4><p className="mt-1 text-xs text-[#806b70]">ميعاد المناسبة: {invite.draft.date || "لسه متحددش"}</p></div>
                        <span className="rounded-full bg-[#fbf4f5] px-3 py-1 text-[10px] font-bold text-[#a64257]">{order.status === "paid" ? "دعوة مفعّلة" : order.status === "pending" ? "محتاجة تفعيل" : status.label}</span>
                      </div>
                      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                        <div className="rounded-xl bg-[#fbf7f3] py-2"><strong className="block text-lg text-[#4a2d33]">{invite.summary.replies}</strong><span className="text-[10px] text-[#806b70]">ردود الضيوف</span></div>
                        <div className="rounded-xl bg-[#fbf7f3] py-2"><strong className="block text-lg text-[#4a2d33]">{invite.summary.attending}</strong><span className="text-[10px] text-[#806b70]">حضور مؤكد</span></div>
                        <div className="rounded-xl bg-[#fbf7f3] py-2"><strong className="block text-lg text-[#4a2d33]">{invite.summary.guests}</strong><span className="text-[10px] text-[#806b70]">إجمالي الأفراد</span></div>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {order.status === "paid" ? <><Link to={`/i/${invite.id}`} target="_blank" className="min-h-10 rounded-full bg-[#a64257] px-4 py-2 text-xs font-bold text-white">فتح الدعوة</Link><button type="button" onClick={() => void copyInvite(invite.id)} className="min-h-10 rounded-full border border-[#e8c8cf] px-4 py-2 text-xs font-bold text-[#a64257]">نسخ لينك الدعوة</button><Link to={`/dashboard/${order.ownerToken}`} onClick={() => writeOwnerToken(order.ownerToken)} className="min-h-10 rounded-full border border-[#e8c8cf] px-4 py-2 text-xs font-bold text-[#a64257]">إدارة ردود الضيوف</Link></> : null}
                      </div>
                      {order.status !== "rejected" ? (
                        <div className="mt-4 rounded-xl bg-[#fff8f8] p-3">
                          <label className="block text-xs font-bold text-[#4a2d33]">تعديل تاريخ المناسبة فقط</label>
                          <div className="mt-2 flex flex-col gap-2 sm:flex-row"><input type="date" value={currentDate} onChange={(event) => setDates((previous) => ({ ...previous, [invite.id]: event.target.value }))} className="min-h-10 min-w-0 flex-1 rounded-lg border border-[#ead9dd] bg-white px-3 text-sm" /><button type="button" onClick={() => void saveDate(invite.id)} disabled={busy === invite.id || !currentDate || currentDate === invite.draft.date} className="min-h-10 rounded-lg bg-[#fbebee] px-4 text-xs font-bold text-[#a64257] disabled:opacity-40">{busy === invite.id ? "جاري الحفظ…" : "حفظ التاريخ"}</button></div>
                          <p className="mt-2 text-[10px] leading-5 text-[#9a8187]">تقدر تغيّر التاريخ لو اتأجلت المناسبة. أسماء العروسين وباقي بيانات الدعوة مش بتتغير من هنا.</p>
                        </div>
                      ) : null}
                    </article>
                  )
                })}
                {order.invites.length === 0 ? <p className="py-5 text-center text-xs text-[#9a8187]">مفيش دعوات مضافة للطلب ده.</p> : null}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#f5e9ec] pt-3 text-xs text-[#806b70]"><span>المتبقي في الباقة: <strong className="text-[#4a2d33]">{order.remaining}</strong> دعوة</span>{order.status === "paid" && order.remaining > 0 ? <Link to="/templates" onClick={() => writeOwnerToken(order.ownerToken)} className="font-bold text-[#28734d] underline underline-offset-4">أضف دعوة من الباقة</Link> : null}</div>
              </div>
            </section>
          )
        })}
      </div>
      <p className="mt-7 text-center text-[11px] leading-6 text-[#9a8187]">عدد الباقات المفعّلة: {activeCount} · لو محتاج مساعدة، تواصل معانا من زر واتساب.</p>
    </main>
  )
}
