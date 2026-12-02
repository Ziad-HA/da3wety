import { useEffect, useState } from "react"

type Partner={id:string;full_name:string;business_type:string;phone:string;payout_details:string;status:string;promo_code:string|null;created_at:string}
type Commission={id:string;partner_id:string;order_id:string;commission_amount:number;status:string;earned_at:string}
type Payout={id:string;partner_id:string;amount:number;reference:string;created_at:string}
type Data={partners:Partner[];commissions:Commission[];payouts:Payout[]}

export function AdminPartners({adminKey}:{adminKey:string}) {
  const [data,setData]=useState<Data|null>(null)
  const [references,setReferences]=useState<Record<string,string>>({})
  const [busy,setBusy]=useState("")
  const [error,setError]=useState("")
  async function load(){
    if(!adminKey)return
    const r=await fetch("/api/admin",{headers:{"x-admin-key":adminKey}})
    const d=await r.json().catch(()=>({}))
    if(r.ok)setData(d);else setError("تعذر تحميل بيانات الشركاء.")
  }
  useEffect(()=>{void load()},[adminKey])
  async function act(action:string,partnerId:string){
    setBusy(partnerId);setError("")
    try{
      const response=await fetch("/api/admin",{method:"POST",headers:{"Content-Type":"application/json","x-admin-key":adminKey},body:JSON.stringify({action,partnerId})})
      const result=await response.json().catch(()=>({}))
      if(!response.ok)throw new Error(result.error??"request_failed")
      await load()
    }catch(e){setError(e instanceof Error?e.message:"تعذر تنفيذ العملية.")}finally{setBusy("")}
  }
  async function payout(partnerId:string){
    const commissions=data?.commissions.filter(c=>c.partner_id===partnerId&&c.status==="earned")??[]
    const reference=(references[partnerId]??"").trim()
    if(!commissions.length||reference.length<2){setError("اكتب مرجع التحويل وتأكد من وجود عمولات مستحقة.");return}
    if(!window.confirm("تأكيد صرف "+commissions.reduce((n,c)=>n+c.commission_amount,0)+" جنيه مقابل "+commissions.length+" عمولة؟"))return
    setBusy(partnerId);setError("")
    try{
      const response=await fetch("/api/admin",{method:"POST",headers:{"Content-Type":"application/json","x-admin-key":adminKey},body:JSON.stringify({action:"payout_partner",partnerId,commissionIds:commissions.map(c=>c.id),reference})})
      const result=await response.json().catch(()=>({}))
      if(!response.ok)throw new Error(result.error??"payout_failed")
      setReferences(v=>({...v,[partnerId]:""}));await load()
    }catch(e){setError(e instanceof Error?e.message:"تعذر تسجيل الصرف.")}finally{setBusy("")}
  }
  if(!adminKey)return null
  const partners=data?.partners??[]
  const commissions=data?.commissions??[]
  const payouts=data?.payouts??[]
  const totalEarned=commissions.filter(c=>c.status==="earned").reduce((n,c)=>n+c.commission_amount,0)
  const totalPaid=commissions.filter(c=>c.status==="paid").reduce((n,c)=>n+c.commission_amount,0)
  return <section className="mt-8 rounded-3xl border border-[#ead2d6] bg-white p-4 sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold text-[#b36a78]">DA3WETY PARTNERS</p><h2 className="mt-1 text-xl font-extrabold text-[#4a2d33]">إدارة الشركاء والعمولات</h2></div><button type="button" onClick={()=>void load()} className="rounded-full border border-[#ead2d6] px-4 py-2 text-xs font-bold text-[#a64257]">تحديث البيانات</button></div>
    {error?<p role="alert" className="mt-3 text-sm text-red-700">{error}</p>:null}
    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4"><div className="rounded-2xl bg-[#fbf7f3] p-3"><p className="text-xs text-[#806b70]">إجمالي الشركاء</p><strong className="text-xl">{partners.length}</strong></div><div className="rounded-2xl bg-[#fbf7f3] p-3"><p className="text-xs text-[#806b70]">طلبات معلقة</p><strong className="text-xl">{partners.filter(p=>p.status==="pending").length}</strong></div><div className="rounded-2xl bg-[#fbf7f3] p-3"><p className="text-xs text-[#806b70]">عمولات مستحقة</p><strong className="text-xl">{totalEarned} ج</strong></div><div className="rounded-2xl bg-[#fbf7f3] p-3"><p className="text-xs text-[#806b70]">تم صرفها</p><strong className="text-xl">{totalPaid} ج</strong></div></div>
    <div className="mt-5 grid gap-3">{partners.map(p=>{
      const earned=commissions.filter(c=>c.partner_id===p.id&&c.status==="earned")
      const pending= p.status==="pending"
      return <article key={p.id} className="rounded-2xl border border-[#f0dce1] p-4">
        <div className="flex flex-wrap items-start justify-between gap-2"><div><h3 className="font-bold text-[#4a2d33]">{p.full_name}</h3><p className="mt-1 text-xs text-[#806b70]">{p.business_type} · {p.phone}</p><p className="mt-1 text-xs text-[#806b70]">استلام العمولة: {p.payout_details}</p></div><span className="rounded-full bg-[#fbf7f3] px-3 py-1 text-xs font-bold">{p.status==="approved"?"معتمد":p.status==="rejected"?"مرفوض":p.status==="suspended"?"موقوف":"قيد المراجعة"}</span></div>
        {p.promo_code?<p className="mt-2 font-mono text-sm font-bold text-[#a64257]">{p.promo_code}</p>:null}
        {pending?<div className="mt-3 flex gap-2"><button disabled={busy===p.id} onClick={()=>void act("approve_partner",p.id)} className="rounded-full bg-[#08745d] px-4 py-2 text-xs font-bold text-white disabled:opacity-50">موافقة وإصدار كود</button><button disabled={busy===p.id} onClick={()=>void act("reject_partner",p.id)} className="rounded-full border border-red-200 px-4 py-2 text-xs font-bold text-red-700 disabled:opacity-50">رفض</button></div>:null}
        {p.status==="approved"?<div className="mt-3 rounded-xl bg-[#fbf7f3] p-3"><p className="text-xs text-[#806b70]">العمولات المستحقة: <strong className="text-[#4a2d33]">{earned.reduce((n,c)=>n+c.commission_amount,0)} جنيه</strong> ({earned.length} طلب)</p>{earned.length?<div className="mt-2 flex flex-col gap-2 sm:flex-row"><input value={references[p.id]??""} onChange={e=>setReferences(v=>({...v,[p.id]:e.target.value}))} placeholder="مرجع التحويل / رقم العملية" className="min-h-10 flex-1 rounded-lg border border-[#ead2d6] px-3 text-xs"/><button disabled={busy===p.id} onClick={()=>void payout(p.id)} className="rounded-full bg-[#a64257] px-4 py-2 text-xs font-bold text-white disabled:opacity-50">تسجيل صرف العمولة</button></div>:null}</div>:null}
        <div className="mt-3 grid gap-1">{commissions.filter(c=>c.partner_id===p.id).slice(0,8).map(c=><div key={c.id} className="flex flex-wrap justify-between gap-2 rounded-lg border border-[#f0dce1] px-3 py-2 text-[11px]"><span className="font-mono">{c.order_id}</span><span>{c.status==="paid"?"تم الصرف":c.status==="reversed"?"معكوسة":"مستحقة"}</span><strong>{c.commission_amount} جنيه</strong></div>)}</div>
      </article>
    })}{!partners.length?<p className="py-5 text-center text-sm text-[#806b70]">لا توجد طلبات شراكة حتى الآن.</p>:null}</div>
    <div className="mt-5"><h3 className="font-bold text-[#4a2d33]">سجل عمليات الصرف</h3><div className="mt-2 grid gap-2">{payouts.map(p=><div key={p.id} className="flex flex-wrap justify-between gap-2 rounded-xl bg-[#fbf7f3] p-3 text-xs"><span>{p.reference}</span><strong>{p.amount} جنيه</strong><span className="text-[#806b70]">{new Date(p.created_at).toLocaleDateString("ar-EG")}</span></div>)}{!payouts.length?<p className="text-xs text-[#806b70]">لا توجد عمليات صرف مسجلة.</p>:null}</div></div>
  </section>
}
