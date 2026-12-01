import { useCallback, useEffect, useState } from "react"
import { adminSite, moderateReview, type AdminReview, type FunnelRow, type Step } from "../lib/siteApi"

const LABELS: [Step, string][] = [["visit", "دخلوا الموقع"], ["preview", "شافوا تصميم"], ["editor", "بدأوا يكتبوا بياناتهم"], ["checkout", "وصلوا للدفع"], ["order", "طلبوا"]]

export function AdminExtras({ adminKey }: { adminKey: string }) {
  const [data, setData] = useState<{ funnel: FunnelRow[]; reviews: AdminReview[] } | null>(null)
  const [failed, setFailed] = useState(false)
  const [days, setDays] = useState(7)

  const load = useCallback(async () => {
    const r = await adminSite(adminKey)
    setData(r)
    setFailed(!r)
  }, [adminKey])
  useEffect(() => { void load() }, [load])

  async function act(id: number, action: "approve" | "hide" | "delete") {
    if (action === "delete" && !window.confirm("تمسح الرأي ده نهائياً؟")) return
    if (await moderateReview(adminKey, id, action)) await load()
    else setFailed(true)
  }

  if (failed) return <p className="mt-6 rounded-2xl bg-[#fff9ed] p-4 text-sm leading-7 text-[#795a2d]">العدّاد والآراء مش متاحين. اتأكد إنك شغّلت ملف <span dir="ltr" className="font-mono">20261201_reviews_funnel.sql</span> في Supabase.</p>
  if (!data) return null
  const since = new Date(Date.now() - (days - 1) * 86400_000).toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" })
  const total = (step: Step) => data.funnel.filter((r) => r.step === step && r.day >= since).reduce((sum, r) => sum + r.hits, 0)
  const max = Math.max(1, ...LABELS.map(([step]) => total(step)))

  return (
    <>
      <section className="mt-6 rounded-2xl border border-[#f0dce1] bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold text-[#4a2d33]">خطوات العملاء</h2>
          <div className="flex gap-2">{[1, 7, 30].map((d) => <button key={d} type="button" onClick={() => setDays(d)} className={`rounded-full px-3 py-1.5 text-xs font-bold ${days === d ? "bg-[#a64257] text-white" : "border border-[#e8c8cf] text-[#a64257]"}`}>{d === 1 ? "النهارده" : `${d} يوم`}</button>)}</div>
        </div>
        <ul className="mt-3 grid gap-2">
          {LABELS.map(([step, label]) => (
            <li key={step} className="text-sm text-[#4a2d33]">
              <div className="flex justify-between"><span>{label}</span><strong>{total(step).toLocaleString("ar-EG")}</strong></div>
              <div className="mt-1 h-2 rounded-full bg-[#fbf0f2]"><div className="h-2 rounded-full bg-[#a64257]" style={{ width: `${(total(step) / max) * 100}%` }} /></div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-4 rounded-2xl border border-[#f0dce1] bg-white p-4">
        <h2 className="font-bold text-[#4a2d33]">آراء العملاء</h2>
        {data.reviews.length === 0 ? <p className="mt-2 text-sm text-[#806b70]">لسه مفيش آراء.</p> : (
          <ul className="mt-2 divide-y divide-[#f3e6e9]">
            {data.reviews.map((r) => (
              <li key={r.id} className="py-3 text-sm">
                <p className="font-bold text-[#4a2d33]">{r.name} · {"★".repeat(r.rating)} {r.approved ? <span className="text-xs text-[#38764a]">(ظاهر)</span> : <span className="text-xs text-[#a66a22]">(مستني موافقتك)</span>}</p>
                <p className="mt-1 break-words leading-7 text-[#624f54]">{r.body}</p>
                <div className="mt-2 flex gap-2">
                  <button type="button" onClick={() => void act(r.id, r.approved ? "hide" : "approve")} className="rounded-full bg-[#a64257] px-4 py-1.5 text-xs font-bold text-white">{r.approved ? "إخفاء" : "إظهار في الموقع"}</button>
                  <button type="button" onClick={() => void act(r.id, "delete")} className="rounded-full border border-[#e8c8cf] px-4 py-1.5 text-xs font-bold text-[#a64257]">مسح</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
