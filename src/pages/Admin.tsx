import { useEffect, useMemo, useState } from "react"
import { AdminExtras } from "../components/AdminExtras"
import { AdminPartners } from "../components/AdminPartners"
import { adminAct, adminList, type AdminOrder } from "../lib/api"

const KEY = "da3wetna-admin-key"
type Filter = "all" | "review" | "verified" | "rejected" | "expired"

function isUnverified(order: AdminOrder) {
  return order.status === "pending" || (order.status === "paid" && order.refNo === "customer-confirmed")
}
function isVerified(order: AdminOrder) {
  return order.status === "paid" && order.refNo !== "customer-confirmed"
}
function statusLabel(order: AdminOrder) {
  if (order.status === "rejected") return "ملغي"
  if (order.status === "expired") return "منتهي"
  if (order.status === "pending") return "بانتظار المراجعة"
  if (order.refNo === "customer-confirmed") return "مفعّل بإقرار العميل — غير متحقق"
  return "تم تأكيد وصول التحويل"
}
function formatDate(value: string | null) {
  return value ? new Date(value).toLocaleString("ar-EG", { dateStyle: "medium", timeStyle: "short" }) : "—"
}

export function Admin() {
  const [key, setKey] = useState(() => { try { return sessionStorage.getItem(KEY) ?? "" } catch { return "" } })
  const [orders, setOrders] = useState<AdminOrder[] | null>(null)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState("")
  const [copied, setCopied] = useState("")
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<Filter>("all")
  const [loading, setLoading] = useState(false)

  async function copyLink(id: string, token: string) {
    const link = `${window.location.origin}/dashboard/${token}`
    try { await navigator.clipboard.writeText(link); setCopied(id) }
    catch { window.prompt("انسخ لينك لوحة العميل", link) }
  }

  async function load(k = key) {
    if (!k.trim()) { setError("اكتب مفتاح الإدارة الأول."); return }
    setLoading(true)
    setError("")
    const r = await adminList(k.trim())
    setLoading(false)
    if (!r.ok) { setOrders(null); setError(r.status === 401 ? "المفتاح غلط." : r.status === 429 ? "طلبات كتير، استنى شوية وجرب تاني." : "السيرفر مش متاح أو الإدارة مش متفعلة."); return }
    try { sessionStorage.setItem(KEY, k.trim()) } catch { /* ignore */ }
    setOrders(r.data.orders ?? [])
  }

  useEffect(() => {
    document.title = "إدارة الطلبات — دعوتي"
    if (key) void load(key)
    // Initial load only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function act(id: string, action: "approve" | "verify" | "reject" | "revoke_invite" | "restore_invite" | "delete_invite", inviteId?: string) {
    const orderAmount = orders?.find((order) => order.id === id)?.amount ?? 300
    const message = action === "delete_invite"
      ? "مسح نهائي للدعوة؟ هيتحذف رابطها وكل ردود الحضور المرتبطة بيها، ومش هتظهر تاني في لوحة الإدارة."
      : action === "revoke_invite"
        ? "متأكد إنك عايز تلغي الدعوة دي تحديدًا؟ رابطها هيتوقف فورًا، والطلب نفسه هيفضل كما هو."
        : action === "restore_invite"
          ? "إعادة تفعيل الدعوة وإتاحة رابطها مرة تانية؟"
          : action === "reject"
            ? "متأكد إن التحويل موصلش وعايز تلغي الطلب وتعطّل الدعوة فورًا؟"
            : action === "verify"
              ? `أكدت وصول الـ ${orderAmount} جنيه فعلًا؟ بعد التأكيد هيتسجل الطلب كمدفوع ومراجع.`
              : `هل راجعت التحويل واتأكدت إن الـ ${orderAmount} جنيه وصلوا فعلًا؟`
    if (!window.confirm(message)) return
    setBusy(inviteId ? `invite-${inviteId}` : id)
    setError("")
    const r = await adminAct(key, id, action, inviteId)
    setBusy("")
    if (!r.ok) { setError(r.status === 409 ? "الطلب اتغير بالفعل أو لم يعد قابلًا لهذا الإجراء. حدّث القائمة." : "فشلت العملية. جرّب تحديث القائمة."); return }
    await load()
  }

  // Dashboard metrics reflect orders that still have at least one invitation.
  // Deleting an invitation keeps the financial order history, but removes it from
  // the live invitation/order counters.
  const stats = useMemo(() => {
    const list = (orders ?? []).filter((order) => order.invites.length > 0)
    return {
      total: list.length,
      review: list.filter(isUnverified).length,
      verified: list.filter(isVerified).length,
      rejected: list.filter((o) => o.status === "rejected").length,
      revenue: list.filter(isVerified).reduce((sum, o) => sum + Number(o.amount || 0), 0),
    }
  }, [orders])

  const visible = useMemo(() => {
    const list = orders ?? []
    const term = query.trim().toLocaleLowerCase("ar")
    return list.filter((o) => o.invites.length > 0).filter((o) => {
      const matchesFilter = filter === "all" ||
        (filter === "review" && isUnverified(o)) ||
        (filter === "verified" && isVerified(o)) ||
        (filter === "rejected" && o.status === "rejected") ||
        (filter === "expired" && (o.status === "expired" || (o.status === "paid" && o.expiresAt && Date.parse(o.expiresAt) <= Date.now())))
      if (!matchesFilter) return false
      if (!term) return true
      const draftText = o.invites.map((i) => [i.draft.groom, i.draft.bride, i.draft.venue, i.draft.city, i.draft.templateId].join(" ")).join(" ")
      return [o.id, o.method, o.packageId, draftText].join(" ").toLocaleLowerCase("ar").includes(term)
    })
  }, [orders, query, filter])

  const tabs: { id: Filter; label: string; count?: number }[] = [
    { id: "all", label: "الكل", count: stats.total },
    { id: "review", label: "تحتاج مراجعة", count: stats.review },
    { id: "verified", label: "مدفوع مؤكد", count: stats.verified },
    { id: "rejected", label: "ملغي", count: stats.rejected },
    { id: "expired", label: "منتهي" },
  ]

  return (
    <main id="main" className="mx-auto max-w-5xl px-3 py-7 sm:px-4 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-widest text-[#a64257]">DA3WETY CONTROL</p>
          <h1 className="mt-1 font-display text-3xl text-[#4a2d33] sm:text-4xl">إدارة الطلبات</h1>
          <p className="mt-2 text-sm text-[#806b70]">راجع التحويلات، تابع الدعوات، وسجّل حالة كل طلب.</p>
        </div>
        <button type="button" disabled={!orders || loading} onClick={() => void load()} className="min-h-11 rounded-full border border-[#e8c8cf] bg-white px-5 text-sm font-bold text-[#a64257] disabled:opacity-50">{loading ? "بيحدّث..." : "تحديث الطلبات ↻"}</button>
      </div>

      <form className="mt-5 flex gap-2" onSubmit={(e) => { e.preventDefault(); void load() }}>
        <input className="min-h-12 min-w-0 flex-1 rounded-2xl border border-[#ecd5da] bg-white px-4" type="password" dir="ltr" autoComplete="current-password" placeholder="ADMIN_KEY" value={key} onChange={(e) => setKey(e.target.value)} />
        <button className="btn-gold !w-auto min-w-20 shrink-0" type="submit" disabled={loading}>{loading ? "..." : "دخول"}</button>
      </form>
      {error ? <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-800" role="alert">{error}</p> : null}

      {orders ? (
        <>
          <section className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
            <div className="rounded-2xl border border-[#f0dce1] bg-white p-4"><p className="text-xs text-[#806b70]">كل الطلبات</p><p className="mt-1 text-2xl font-bold text-[#4a2d33]">{stats.total}</p></div>
            <div className="rounded-2xl border border-[#f0dce1] bg-white p-4"><p className="text-xs text-[#806b70]">تحتاج مراجعة</p><p className="mt-1 text-2xl font-bold text-[#a66a22]">{stats.review}</p></div>
            <div className="rounded-2xl border border-[#f0dce1] bg-white p-4"><p className="text-xs text-[#806b70]">مدفوع مؤكد</p><p className="mt-1 text-2xl font-bold text-[#08745d]">{stats.verified}</p></div>
            <div className="rounded-2xl border border-[#f0dce1] bg-white p-4"><p className="text-xs text-[#806b70]">إيرادات مؤكدة</p><p className="mt-1 text-2xl font-bold text-[#4a2d33]">{stats.revenue.toLocaleString("ar-EG")} ج</p></div>
          </section>

          {stats.review > 0 ? <div className="mt-5 rounded-2xl border border-[#f0d9ad] bg-[#fff9ed] p-4 text-sm leading-7 text-[#795a2d]"><strong>فيه {stats.review} طلب محتاج مراجعة.</strong> الطلب اللي اتفعّل بإقرار العميل يفضل غير مؤكد لحد ما تراجع حسابك وتتأكد إن المبلغ وصل فعلًا.</div> : null}

          <AdminExtras adminKey={key.trim()} />
          <AdminPartners adminKey={key.trim()} />

          <div className="mt-6">
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ابحث برقم الطلب أو أسماء العروسين أو القاعة..." className="min-h-12 w-full rounded-2xl border border-[#ecd5da] bg-white px-4 text-sm outline-none focus:border-[#b83b50]" />
            <div className="mt-3 flex gap-2 overflow-x-auto pb-2">
              {tabs.map((tab) => <button key={tab.id} type="button" onClick={() => setFilter(tab.id)} className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${filter === tab.id ? "bg-[#a64257] text-white" : "border border-[#ecd5da] bg-white text-[#806b70]"}`}>{tab.label}{tab.count !== undefined ? ` · ${tab.count}` : ""}</button>)}
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between text-xs text-[#806b70]"><span>عرض {visible.length} من {orders.length} طلب</span><span>آخر تحديث: {new Date().toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" })}</span></div>

          <ul className="mt-3 grid gap-3">
            {visible.map((o) => {
              const unverified = isUnverified(o)
              const verified = isVerified(o)
              const expired = o.status === "expired" || (o.status === "paid" && Boolean(o.expiresAt) && Date.parse(o.expiresAt!) <= Date.now())
              return (
                <li key={o.id} className="rounded-2xl border border-[#f0dce1] bg-white p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="break-all font-mono text-xs text-[#a64257]">{o.id}</p>
                      <p className="mt-2 text-base font-bold text-[#4a2d33]">{o.invites.map((i) => `${i.draft.groom} و${i.draft.bride}`).join("، ") || "دعوة بدون بيانات"}</p>
                      <p className="mt-1 text-xs text-[#806b70]">{o.invites.map((i) => [i.draft.occasion, i.draft.date, i.draft.time, i.draft.venue, i.draft.city].filter(Boolean).join(" · ")).join(" | ")}</p>
                    </div>
                    <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${o.status === "rejected" ? "bg-red-50 text-red-800" : expired ? "bg-gray-100 text-gray-600" : unverified ? "bg-[#fff4de] text-[#795a2d]" : "bg-[#edf7ef] text-[#38764a]"}`}>{statusLabel(o)}</span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 rounded-xl bg-[#fbf7f3] p-3 text-xs text-[#624f54] sm:grid-cols-4">
                    <p><span className="block text-[#9a858a]">قيمة الطلب</span><strong className="mt-1 block text-sm">{Number(o.amount).toLocaleString("ar-EG")} جنيه</strong></p>
                    <p><span className="block text-[#9a858a]">طريقة التحويل</span><strong className="mt-1 block text-sm">{o.method === "instapay" ? "إنستاباي" : o.method === "vodafone" ? "فودافون كاش" : o.method}</strong></p>
                    <p><span className="block text-[#9a858a]">تاريخ الطلب</span><strong className="mt-1 block">{formatDate(o.createdAt)}</strong></p>
                    <p><span className="block text-[#9a858a]">انتهاء الصلاحية</span><strong className="mt-1 block">{formatDate(o.expiresAt)}</strong></p>
                  </div>

                  {o.refNo === "customer-confirmed" ? <p className="mt-3 rounded-xl bg-[#fff9ed] px-3 py-2 text-xs leading-6 text-[#795a2d]">العميل أكد إنه حوّل، لكن ده مش إثبات لوصول الفلوس. راجع محفظتك قبل اعتماد الطلب.</p> : null}
                  {o.partnerId ? <p className="mt-2 rounded-xl bg-[#f6f0f8] px-3 py-2 text-xs text-[#684777]">إحالة شريك: <strong>{o.referralCode}</strong> · خصم العميل: {o.discountAmount ?? 50} جنيه · عمولة الشريك: 50 جنيه عند التحقق من الدفع.</p> : null}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={() => void copyLink(o.id, o.ownerToken)} className="min-h-9 rounded-full border border-[#e8c8cf] px-4 text-xs font-bold text-[#a64257]">{copied === o.id ? "تم نسخ لينك لوحة العميل ✓" : "نسخ لينك لوحة العميل"}</button>
                    {o.invites.map((invite) => <div key={invite.id} className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full px-2 py-1 text-[11px] font-bold ${invite.revokedAt ? "bg-red-50 text-red-800" : "bg-[#edf7ef] text-[#38764a]"}`}>{invite.revokedAt ? "الدعوة ملغاة" : "الدعوة نشطة"}</span>
                      {!invite.revokedAt ? <button type="button" onClick={() => { void navigator.clipboard.writeText(`${window.location.origin}/i/${invite.id}`).then(() => setCopied(`invite-${invite.id}`)).catch(() => window.prompt("انسخ لينك الدعوة", `${window.location.origin}/i/${invite.id}`)) }} className="min-h-9 rounded-full border border-[#e8c8cf] px-4 text-xs font-bold text-[#a64257]">{copied === `invite-${invite.id}` ? "تم نسخ لينك الدعوة ✓" : "نسخ لينك الدعوة"}</button> : null}
                      <button type="button" disabled={busy === `invite-${invite.id}`} onClick={() => void act(o.id, invite.revokedAt ? "restore_invite" : "revoke_invite", invite.id)} className={`min-h-9 rounded-full px-4 text-xs font-bold disabled:opacity-50 ${invite.revokedAt ? "border border-[#08745d] text-[#08745d]" : "border border-red-200 text-red-800"}`}>{busy === `invite-${invite.id}` ? "..." : invite.revokedAt ? "إعادة تفعيل الدعوة" : "إلغاء هذه الدعوة"}</button>
                      <button type="button" disabled={busy === `invite-${invite.id}`} onClick={() => void act(o.id, "delete_invite", invite.id)} className="min-h-9 rounded-full border border-red-300 bg-red-50 px-4 text-xs font-bold text-red-800 disabled:opacity-50">{busy === `invite-${invite.id}` ? "..." : "مسح الدعوة نهائيًا"}</button>
                    </div>)}
                    {o.status === "pending" ? <button type="button" disabled={busy === o.id} onClick={() => void act(o.id, "approve")} className="min-h-9 rounded-full bg-[#08745d] px-4 text-xs font-bold text-white disabled:opacity-50">{busy === o.id ? "..." : "تأكيد وصول التحويل وتفعيل"}</button> : null}
                    {o.status === "paid" && o.refNo === "customer-confirmed" ? <button type="button" disabled={busy === o.id} onClick={() => void act(o.id, "verify")} className="min-h-9 rounded-full bg-[#08745d] px-4 text-xs font-bold text-white disabled:opacity-50">{busy === o.id ? "..." : `تأكيد استلام الـ ${o.amount} جنيه`}</button> : null}
                    {unverified ? <button type="button" disabled={busy === o.id} onClick={() => void act(o.id, "reject")} className="min-h-9 rounded-full border border-red-200 px-4 text-xs font-bold text-red-800 disabled:opacity-50">{busy === o.id ? "..." : "إلغاء الطلب وتعطيل الدعوة"}</button> : null}
                  </div>
                  {verified ? <p className="mt-3 text-xs text-[#38764a]">تم تسجيل مراجعة الدفع{ o.paidAt ? ` بتاريخ ${formatDate(o.paidAt)}` : ""}.</p> : null}
                </li>
              )
            })}
            {!visible.length ? <li className="rounded-2xl border border-dashed border-[#e8c8cf] p-8 text-center text-sm text-[#806b70]">مفيش طلبات مطابقة للبحث أو الفلتر ده.</li> : null}
          </ul>
        </>
      ) : null}
    </main>
  )
}
