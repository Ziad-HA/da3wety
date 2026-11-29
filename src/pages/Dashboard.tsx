import { useCallback, useEffect, useState } from "react"
import { Link, useLocation, useParams, useSearchParams } from "react-router-dom"
import { getPackage, site } from "../config"
import { PaymentReceiptUpload } from "../components/PaymentReceiptUpload"
import { fetchDashboard, updateInviteDate, type Dashboard as Data, type DashboardInvite } from "../lib/api"
import { clearDraft, writeOwnerToken } from "../lib/storage"
import { invitePath } from "../lib/codec"
import { useLanguage } from "../lib/language"

function csv(invite: DashboardInvite) {
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`
  const rows = [["الاسم", "رقم الهاتف", "الحضور", "العدد", "ملاحظة"], ...invite.rsvps.map((r) => [r.name, r.phone ?? "", r.attending ? "حاضر" : "معتذر", String(r.attending ? r.guests : 0), r.note ?? ""])]
  const blob = new Blob(["﻿" + rows.map((r) => r.map(esc).join(",")).join("\n")], { type: "text/csv;charset=utf-8" })
  const a = document.createElement("a")
  a.href = URL.createObjectURL(blob)
  a.download = `ردود-${invite.draft.groom}-${invite.draft.bride}.csv`
  a.click()
  URL.revokeObjectURL(a.href)
}

export function Dashboard() {
  const { isEnglish } = useLanguage()
  const { token = "" } = useParams()
  const location = useLocation()
  const isGuestPage = location.pathname.startsWith("/guests/")
  const [params] = useSearchParams()
  const [data, setData] = useState<Data | null>(null)
  const [state, setState] = useState<"loading" | "error" | "ready">("loading")
  const [copied, setCopied] = useState("")
  const [guestSearch, setGuestSearch] = useState("")
  const [guestFilter, setGuestFilter] = useState<"all" | "attending" | "declined">("all")
  const [dateDrafts, setDateDrafts] = useState<Record<string,string>>({})
  const [dateBusy, setDateBusy] = useState("")
  const [dateMessage, setDateMessage] = useState("")
  const [guestNames, setGuestNames] = useState<Record<string, string>>(() => { try { return JSON.parse(localStorage.getItem(`da3wety-guest-names-${token}`) || "{}") as Record<string, string> } catch { return {} } })

  const load = useCallback(async () => {
    const r = await fetchDashboard(token)
    if (r.ok && r.data.order) { setData(r.data); setState("ready"); return r.data.order.status }
    setState((s) => (s === "ready" ? s : "error"))
    return null
  }, [token])

  useEffect(() => { document.title = isEnglish ? (isGuestPage ? "Guest management — Da3wety" : "My order — Da3wety") : (isGuestPage ? "إدارة المعازيم — دعوتي" : "لوحة طلبي — دعوتي"); writeOwnerToken(token) }, [token, isGuestPage, isEnglish])
  useEffect(() => { try { localStorage.setItem(`da3wety-guest-names-${token}`, JSON.stringify(guestNames)) } catch { /* ignore */ } }, [token, guestNames])
  useEffect(() => {
    let stop = false
    let tries = 0
    const tick = async () => {
      const status = await load()
      if (stop) return
      if (status === "paid") { window.setTimeout(tick, 15000); return }
      if ((status === "pending" || params.get("paid") === "1") && status !== "rejected" && tries++ < 60) window.setTimeout(tick, 5000)
    }
    void tick()
    return () => { stop = true }
  }, [load, params])

  async function saveDate(id: string, currentDate: string) {
    const date=dateDrafts[id]??currentDate
    setDateBusy(id);setDateMessage("")
    const result=await updateInviteDate(token,id,date)
    setDateBusy("")
    if(!result.ok){setDateMessage(result.status===410?"انتهت صلاحية الطلب أو لم يعد قابلًا للتعديل.":"تعذر تعديل التاريخ. تأكد من اختيار تاريخ صحيح.");return}
    setDateMessage("تم تحديث تاريخ المناسبة، وأسماء العروسين لم تتغير.")
    await load()
  }

  async function copy(id: string) {
    try { await navigator.clipboard.writeText(`${window.location.origin}${invitePath(id)}`); setCopied(id); window.setTimeout(() => setCopied(""), 1800) } catch { /* ignore */ }
  }

  async function copyGuestLink(id: string) {
    const name = (guestNames[id] ?? "").trim().slice(0, 60)
    if (!name) return
    const url = `${window.location.origin}${invitePath(id)}?to=${encodeURIComponent(name)}`
    try { await navigator.clipboard.writeText(url); setCopied(`guest-${id}`); window.setTimeout(() => setCopied(""), 1800) } catch { setCopied("") }
  }

  if (state === "loading") return <main id="main" className="mx-auto max-w-lg px-4 py-20 text-center"><p role="status" className="font-display text-2xl text-[#a64257]">بنفتح لوحة طلبك…</p></main>
  if (state === "error" || !data) {
    return (
      <main id="main" className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="font-display text-4xl text-[#4a2d33]">اللينك ده مش صالح</h1>
        <p className="mt-3 text-[#806b70]">تأكد إنك فاتح اللينك كامل، أو كلّمنا على واتساب.</p>
        <Link to="/account" className="btn-gold mt-6 inline-flex">افتح طلبي</Link>
      </main>
    )
  }

  const { order, invites, remaining } = data
  const pkg = getPackage(order.packageId)
  const paid = order.status === "paid"
  const filterRsvps = (rsvps: DashboardInvite["rsvps"]) => rsvps.filter((r) => {
    const query = guestSearch.trim().toLocaleLowerCase()
    const matchesSearch = !query || r.name.toLocaleLowerCase().includes(query) || (r.phone ?? "").includes(query)
    const matchesStatus = guestFilter === "all" || (guestFilter === "attending" ? r.attending : !r.attending)
    return matchesSearch && matchesStatus
  })

  return (
    <main id="main" dir={isEnglish ? "ltr" : "rtl"} className="mx-auto max-w-4xl px-3 py-8 sm:px-4 md:py-14">
      <header className="text-center">
        <p className="text-xs font-bold text-[#b83b50]">{isEnglish ? (isGuestPage ? "GUEST MANAGEMENT" : "YOUR ORDER") : (isGuestPage ? "إدارة المعازيم" : "لوحة طلبك")}</p>
        <h1 className="mt-2 font-display text-4xl text-[#4a2d33]">{isEnglish ? (isGuestPage ? "Manage your guests" : "Your package") : (isGuestPage ? "تابع ضيوف فرحتك" : pkg.name)}</h1>
        <p className="mt-2 text-xs text-[#9a8187]">رقم الطلب: <span className="font-mono">{order.id}</span></p>
      </header>

      <div className="mt-5 flex flex-wrap justify-center gap-2"><Link to={`/dashboard/${token}`} className="rounded-full border border-[#e8c8cf] px-4 py-2 text-xs font-bold text-[#a64257]">{isEnglish ? "Order dashboard" : "لوحة الطلب"}</Link><Link to={`/guests/${token}`} className="rounded-full bg-[#a64257] px-4 py-2 text-xs font-bold text-white">{isEnglish ? "Guest management" : "إدارة المعازيم"}</Link></div>

      <section className={`mt-6 rounded-[24px] border p-5 ${paid ? "border-[#cce4d8] bg-[#f2faf5]" : order.status === "rejected" ? "border-red-200 bg-red-50" : "border-[#e8c9a4] bg-[#fff9ed]"}`} aria-live="polite">
        {paid ? <><h2 className="font-bold text-[#176447]">الطلب متفعّل ✓</h2><p className="mt-1 text-sm text-[#527566]">دعواتك شغالة وتقدر تبعتها للضيوف.</p>{order.expiresAt ? <p className="mt-2 text-xs text-[#527566]">صالحة لحد {new Date(order.expiresAt).toLocaleDateString("ar-EG")}</p> : null}</> : null}
        {order.status === "expired" ? <><h2 className="font-bold text-[#795a2d]">انتهت صلاحية الباقة</h2><p className="mt-1 text-sm text-[#806b70]">مدة صلاحية الباقة خلصت. تواصل معانا لو محتاج تجدد.</p></> : null}
        {order.status === "pending" ? (
          <>
            <h2 className="font-bold text-[#795a2d]">{order.method === "paymob" ? "بنتأكد من الدفع…" : "مستنيين مراجعة التحويل"}</h2>
            <p className="mt-1 text-sm leading-7 text-[#806b70]">{order.method === "paymob" ? "الصفحة بتتحدّث لوحدها أول ما الدفع يتأكد." : "ابعت إيصال التحويل ورقم الطلب على واتساب وهنفعّل الدعوة بعد المراجعة."}</p>
            <a className="mt-3 inline-flex min-h-11 items-center rounded-full bg-[#a64257] px-5 text-sm font-bold text-white" target="_blank" rel="noreferrer" href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent("طلب دعوتي " + order.id)}`}>كلّمنا على واتساب</a><PaymentReceiptUpload ownerToken={token} />
          </>
        ) : null}
        {order.status === "rejected" ? <><h2 className="font-bold text-red-800">الطلب اترفض</h2><p className="mt-1 text-sm text-red-800">تواصل معانا على واتساب ونحلها.</p></> : null}
      </section>

      {paid ? (
        <section className="mt-5 rounded-[24px] border border-[#d9eadf] bg-white p-5 sm:p-6" aria-labelledby="after-activation-title">
          <p className="text-xs font-extrabold tracking-wide text-[#28734b]">تم التفعيل — نبدأ إزاي؟</p>
          <h2 id="after-activation-title" className="mt-2 font-display text-2xl text-[#4a2d33]">٤ خطوات بسيطة بعد التفعيل</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-[#f7faf7] p-4"><span className="text-sm font-extrabold text-[#28734b]">١. راجع دعوتك</span><p className="mt-1 text-xs leading-6 text-[#806b70]">افتح اللينك واتأكد إن الأسماء والتاريخ والمكان والصورة ظاهرين صح.</p></div>
            <div className="rounded-2xl bg-[#f7faf7] p-4"><span className="text-sm font-extrabold text-[#28734b]">٢. شارك اللينك</span><p className="mt-1 text-xs leading-6 text-[#806b70]">انسخ لينك الدعوة أو شاركه على واتساب مع المعازيم.</p></div>
            <div className="rounded-2xl bg-[#f7faf7] p-4"><span className="text-sm font-extrabold text-[#28734b]">٣. تابع الردود</span><p className="mt-1 text-xs leading-6 text-[#806b70]">من إدارة المعازيم هتشوف تأكيدات الحضور والاعتذارات والرسائل.</p></div>
            <div className="rounded-2xl bg-[#f7faf7] p-4"><span className="text-sm font-extrabold text-[#28734b]">٤. لو الميعاد اتغير</span><p className="mt-1 text-xs leading-6 text-[#806b70]">عدّل التاريخ من لوحة الطلب. أسماء العروسين بتفضل ثابتة بعد التفعيل.</p></div>
          </div>
          <Link to={`/guests/${token}`} className="mt-4 inline-flex min-h-11 items-center justify-center rounded-full bg-[#176447] px-5 text-sm font-bold text-white">افتح إدارة المعازيم</Link>
        </section>
      ) : null}
      <p className="mt-4 rounded-2xl bg-[#fff4f5] p-3 text-center text-xs leading-6 text-[#806b70]">احتفظ بلينك الصفحة دي — هو مفتاح طلبك وبه تتابع ردود الضيوف.</p>

      {paid && isGuestPage ? (
        <section className="mt-6 rounded-[22px] border border-[#f0dce1] bg-white p-4" aria-label={isEnglish ? "Filter guest responses" : "البحث في ردود المعازيم"}>
          <label className="block text-xs font-bold text-[#4a2d33]" htmlFor="guest-search">{isEnglish ? "Search by guest name or phone" : "ابحث باسم الضيف أو رقم تليفونه"}</label>
          <input id="guest-search" value={guestSearch} onChange={(e) => setGuestSearch(e.target.value)} placeholder={isEnglish ? "Search guests…" : "اكتب اسم أو رقم الضيف…"} className="mt-2 min-h-11 w-full rounded-xl border border-[#ead9dd] px-3 text-sm outline-none focus:border-[#b83b50]" />
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={isEnglish ? "Response status" : "حالة الرد"}>
            {([{ value: "all", ar: "الكل", en: "All" }, { value: "attending", ar: "هيحضروا", en: "Attending" }, { value: "declined", ar: "اعتذروا", en: "Declined" }] as const).map((item) => (
              <button key={item.value} type="button" onClick={() => setGuestFilter(item.value)} aria-pressed={guestFilter === item.value} className={`min-h-9 rounded-full border px-4 text-xs font-bold transition ${guestFilter === item.value ? "border-[#a64257] bg-[#a64257] text-white" : "border-[#ead9dd] bg-white text-[#806b70]"}`}>{isEnglish ? item.en : item.ar}</button>
            ))}
          </div>
        </section>
      ) : null}

      <div className="mt-6 grid gap-5">
        {invites.map((inv) => (
          <article key={inv.id} className="rounded-[24px] border border-[#f0dce1] bg-white p-4 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-2xl text-[#4a2d33]">{inv.draft.groom} و{inv.draft.bride}</h3>
                <p className="mt-1 text-xs text-[#9a8187]">{inv.draft.date}</p>
              </div>
              {paid ? (
                <div className="flex flex-wrap gap-2">
                  <Link className="min-h-10 rounded-full border border-[#e8c8cf] px-4 py-2 text-xs font-bold text-[#a64257]" to={invitePath(inv.id)} target="_blank">فتح الدعوة</Link>
                  <a className="min-h-10 rounded-full border border-[#b8ddc5] bg-[#f1faf4] px-4 py-2 text-xs font-bold text-[#176447]" href={`https://wa.me/?text=${encodeURIComponent(`دعوة فرح ${inv.draft.groom} و${inv.draft.bride} ♡ ${window.location.origin}${invitePath(inv.id)}`)}`} target="_blank" rel="noreferrer">{isEnglish ? "Share on WhatsApp" : "مشاركة واتساب"}</a>
                  <button type="button" onClick={() => copy(inv.id)} className="min-h-10 rounded-full bg-[#a64257] px-4 text-xs font-bold text-white">{copied === inv.id ? "تم النسخ ✓" : "نسخ اللينك"}</button>
                  <Link className="min-h-10 rounded-full border border-[#e8c8cf] px-4 py-2 text-xs font-bold text-[#a64257]" to={`/done/${inv.id}`}>ستوري وتحميل</Link>
                </div>
              ) : null}
            </div>
            {paid ? <section className="mt-4 rounded-2xl border border-[#f0dce1] bg-[#fffafb] p-4"><p className="text-sm font-extrabold text-[#4a2d33]">تعديل تاريخ المناسبة</p><p className="mt-1 text-xs leading-6 text-[#806b70]">لو الميعاد اتغير أو اتكتب غلط، عدّله من هنا. أسماء العروسين مش قابلة للتعديل بعد التفعيل.</p><div className="mt-3 flex flex-wrap gap-2"><input type="date" min={new Date().toISOString().slice(0,10)} value={dateDrafts[inv.id]??inv.draft.date} onChange={e=>setDateDrafts(p=>({...p,[inv.id]:e.target.value}))} className="min-h-11 flex-1 rounded-xl border border-[#ead9dd] bg-white px-3 text-sm"/><button type="button" disabled={dateBusy===inv.id||!(dateDrafts[inv.id]??inv.draft.date)} onClick={()=>void saveDate(inv.id,inv.draft.date)} className="min-h-11 rounded-xl bg-[#a64257] px-4 text-xs font-bold text-white disabled:opacity-50">{dateBusy===inv.id?"جاري الحفظ...":"حفظ التاريخ"}</button></div>{dateMessage?<p role="status" className="mt-2 text-xs font-bold text-[#176447]">{dateMessage}</p>:null}</section>:null}
            {paid ? <div className="mt-4 rounded-2xl border border-[#f0dce1] bg-[#fffafb] p-4"><p className="text-sm font-extrabold text-[#4a2d33]">{isEnglish ? "Create a personal guest link" : "إنشاء لينك مخصص لضيف"}</p><p className="mt-1 text-xs leading-6 text-[#806b70]">{isEnglish ? "Enter a guest’s name and copy their personal invitation link. It opens with a greeting and lets them RSVP or send a message." : "اكتب اسم الضيف وانسخ لينك الدعوة باسمه؛ هيفتح له ترحيب باسمه ويقدر يأكد حضوره ويبعت رسالة."}</p><div className="mt-3 flex flex-col gap-2 sm:flex-row"><input aria-label={isEnglish ? "Guest name" : "اسم الضيف"} value={guestNames[inv.id] ?? ""} onChange={(e) => setGuestNames((prev) => ({ ...prev, [inv.id]: e.target.value }))} maxLength={60} placeholder={isEnglish ? "e.g. Ahmed Mohamed" : "مثال: أحمد محمد"} className="min-h-11 min-w-0 flex-1 rounded-xl border border-[#ead9dd] bg-white px-3 text-sm" /><button type="button" onClick={() => void copyGuestLink(inv.id)} disabled={!guestNames[inv.id]?.trim()} className="min-h-11 rounded-xl bg-[#a64257] px-4 text-xs font-bold text-white disabled:opacity-40">{copied === `guest-${inv.id}` ? "تم نسخ اللينك ✓" : "نسخ لينك الضيف"}</button></div></div> : null}
            <div className="mt-4 grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
              {[[isEnglish ? "Opens" : "مرات الفتح", inv.summary.opens], [isEnglish ? "Replies" : "ردود", inv.summary.replies], [isEnglish ? "Attending" : "حاضرين", inv.summary.attending], [isEnglish ? "Guests" : "إجمالي الأفراد", inv.summary.guests]].map(([t, n]) => (
                <div key={t as string} className="rounded-2xl bg-[#fbf7f3] py-3"><strong className="block text-2xl text-[#4a2d33]">{n}</strong><span className="text-xs text-[#806b70]">{t}</span></div>
              ))}
            </div>
            {paid ? <p className="mt-2 text-xs text-[#806b70]">{isEnglish ? `Last opened: ${inv.summary.lastOpenedAt ? new Date(inv.summary.lastOpenedAt).toLocaleString() : "Not opened yet"}` : `آخر فتح: ${inv.summary.lastOpenedAt ? new Date(inv.summary.lastOpenedAt).toLocaleString("ar-EG") : "لسه محدش فتح الدعوة"}`}</p> : null}
            {paid ? <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#fff8f8] p-3"><div><p className="text-xs font-bold text-[#4a2d33]">{isEnglish ? "Invitation QR" : "QR للدعوة"}</p><p className="mt-1 text-[11px] text-[#806b70]">{isEnglish ? "Print or share it so guests can open the invitation quickly." : "اطبعه أو شاركه عشان الضيوف يفتحوا الدعوة بسرعة."}</p></div><img className="h-24 w-24 rounded-lg border border-[#f0dce1] bg-white p-1" alt={isEnglish ? "Invitation QR code" : "QR للدعوة"} loading="lazy" src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=6&data=${encodeURIComponent(`${window.location.origin}${invitePath(inv.id)}`)}`} /></div> : null}
            {inv.rsvps.length ? (
              <>
                <ul className="mt-4 divide-y divide-[#f3e6e9]">
                  {filterRsvps(inv.rsvps).map((r) => (
                    <li key={r.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                      <div className="min-w-0"><strong className="block truncate text-[#4a2d33]">{r.name}</strong><a href={`tel:${r.phone}`} className="block truncate text-xs text-[#a64257]" dir="ltr">{r.phone}</a>{r.note ? <span className="block truncate text-xs text-[#806b70]">{r.note}</span> : null}</div>
                      <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${r.attending ? "bg-[#edf7ef] text-[#38764a]" : "bg-[#fdeeee] text-[#a33]"}`}>{r.attending ? isEnglish ? `Attending · ${r.guests}` : `حاضر · ${r.guests}` : (isEnglish ? "Declined" : "معتذر")}</span>
                    </li>
                  ))}
                </ul>
                <button type="button" onClick={() => csv(inv)} className="mt-3 text-xs font-bold text-[#a64257] underline underline-offset-4">{isEnglish ? "Download responses (CSV)" : "تحميل الردود (Excel)"}</button>
              </>
            ) : <p className="mt-4 text-center text-sm text-[#9a8187]">{inv.rsvps.length && (guestSearch || guestFilter !== "all") ? (isEnglish ? "No matching guests." : "مفيش ضيوف مطابقين للبحث أو الفلتر.") : (isEnglish ? "No responses yet." : "لسه مفيش ردود.")}</p>}
          </article>
        ))}
      </div>

      {paid && remaining > 0 ? (
        <section className="mt-6 rounded-[24px] border border-[#f0dce1] bg-white p-5 text-center">
          <p className="font-bold text-[#4a2d33]">{isEnglish ? `${remaining} invitations remaining in your package` : `متبقي لك ${remaining} دعوة في الباقة`}</p>
          <Link to="/templates" onClick={clearDraft} className="btn-gold mt-4 inline-flex">{isEnglish ? "Create a new invitation" : "أنشئ دعوة جديدة"}</Link>
        </section>
      ) : null}
    </main>
  )
}
