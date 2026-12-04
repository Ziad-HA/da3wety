import { useEffect, useState, type FormEvent } from "react"
import { Link } from "react-router-dom"
import { site } from "../config"
import { useLanguage } from "../lib/language"
import { supabase } from "../lib/supabase"

type PartnerData = {
  name:string; status:string; code:string|null; referralUrl:string|null
  stats?:{clicks:number;orders:number;conversions:number;earned:number;paid:number}
}
const partnerTypes = [
  ["01","مصورين الأفراح","ضيفوا خدمة الدعوة الرقمية لرحلة العميل من جلسة التصوير لحد يوم الفرح."],
  ["02","قاعات الأفراح","قدّموا للعروسين طريقة سهلة لمشاركة تفاصيل القاعة والميعاد مع الضيوف."],
  ["03","Wedding Planners","خلّوا تجربة تنظيم المناسبة متكاملة، من التخطيط لحد إرسال الدعوات."],
  ["04","منظمي المناسبات","رشّحوا دعوات مخصصة للفرح والخطوبة."],
]
const steps = [
  ["تواصل معانا","ابعتلنا نوع شغلك وطريقة تعاونك المقترحة."],
  ["نتفق على التفاصيل","هنراجع طلبك ونفعّل كودك بعد الموافقة."],
  ["ابدأ الترشيح","شارك رابطك الخاص وتابع الزيارات والطلبات والعمولات."],
]

export function Partners() {
  const {isEnglish}=useLanguage()
  const [token,setToken]=useState("")
  const [partner,setPartner]=useState<PartnerData|null>(null)
  const [form,setForm]=useState({fullName:"",businessType:"",phone:"",payoutDetails:""})
  const [saving,setSaving]=useState(false)
  const [notice,setNotice]=useState("")
  const message=isEnglish?"Hello, I’m interested in partnering with Da3wety. My business is: ":"السلام عليكم، أنا مهتم أكون شريك مع دعوتي. مجال شغلي: "

  async function refresh(accessToken:string) {
    const response=await fetch("/api/site?partner=1",{headers:{Authorization:"Bearer "+accessToken}})
    const data=await response.json().catch(()=>({}))
    if(response.ok) setPartner(data.partner?{...data.partner,stats:data.stats}:null)
  }
  useEffect(()=>{
    let live=true
    document.title=isEnglish?"Da3wety Partners":"شراكات دعوتي — للمصورين وقاعات الأفراح"
    void (async()=>{
      const session=supabase?(await supabase.auth.getSession()).data.session:null
      if(!live||!session?.access_token)return
      setToken(session.access_token)
      await refresh(session.access_token)
    })()
    return()=>{live=false}
  },[isEnglish])

  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if(!token){setNotice(isEnglish?"Please sign in first.":"سجّل دخولك الأول عشان تقدم.");return}
    setSaving(true);setNotice("")
    try {
      const response=await fetch("/api/site",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:JSON.stringify({type:"partner_apply",...form})})
      const data=await response.json().catch(()=>({}))
      if(!response.ok) setNotice(data.error==="application_exists"?(isEnglish?"You already have an application.":"عندك طلب شراكة موجود بالفعل."):(isEnglish?"Could not submit your application.":"حصلت مشكلة، حاول تاني."))
      else {setNotice(isEnglish?"Application submitted for review.":"تم إرسال طلبك للمراجعة.");await refresh(token)}
    } catch {setNotice(isEnglish?"Connection error. Try again.":"مشكلة في الاتصال، حاول تاني.")} finally {setSaving(false)}
  }

  async function copyReferral() {
    if(!partner?.referralUrl)return
    try {await navigator.clipboard.writeText(partner.referralUrl);setNotice(isEnglish?"Referral link copied.":"تم نسخ رابط الإحالة.")}
    catch {setNotice(partner.referralUrl)}
  }

  return (
    <main id="main" dir={isEnglish?"ltr":"rtl"} className="min-h-screen">
      <section className="relative isolate overflow-hidden border-b border-[#f0dce1] bg-[radial-gradient(ellipse_at_12%_8%,#f8e5e9_0%,transparent_42%),radial-gradient(ellipse_at_88%_80%,#f5eadb_0%,transparent_38%),linear-gradient(135deg,#fffaf9_0%,#fff4f5_55%,#fffdfa_100%)] px-4 py-14 text-center sm:py-20">
        <span className="inline-flex rounded-full border border-[#ead2d6] bg-white/80 px-4 py-2 text-xs font-bold text-[#a64257]">DA3WETY PARTNERS</span>
        <h1 className="mx-auto mt-5 max-w-4xl font-display text-3xl leading-[1.5] text-[#4a2d33] sm:text-5xl md:text-6xl">{isEnglish?<>Let every celebration begin<br/><span className="text-[#b64b60]">with an invitation to match.</span></>:<>خلّي كل فرحة تبدأ<br/><span className="text-[#b64b60]">بدعوة تليق بيها</span></>}</h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-8 text-[#806b70] sm:text-base">{isEnglish?"Recommend Da3wety to your clients and earn rewards for every verified and activated order.":"رشّح دعوتي لعملائك، واستفيد من نظام مكافآت عن كل طلب يتم التأكد من دفعه وتفعيله."}</p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <a href={"https://wa.me/"+site.whatsapp+"?text="+encodeURIComponent(message)} target="_blank" rel="noreferrer" className="btn-gold min-h-12 justify-center px-7">{isEnglish?"Ask about partnership →":"استفسر عن الشراكة ←"}</a>
          <Link to="/templates" className="btn-ghost min-h-12 justify-center px-7">{isEnglish?"View invitation designs":"شوف نماذج الدعوات"}</Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <div className="text-center"><p className="text-xs font-bold text-[#b36a78]">{isEnglish?"WHO CAN JOIN?":"مين يقدر ينضم؟"}</p><h2 className="mt-2 font-display text-2xl text-[#4a2d33] sm:text-4xl">{isEnglish?"A partnership that fits your business":"شراكة مناسبة لشغلك"}</h2></div>
        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {partnerTypes.map(([number,title,description],index)=><article key={number} className="rounded-3xl border border-[#f0dce1] bg-white p-5 shadow-[0_8px_24px_rgba(115,65,77,.045)]"><span className="font-display text-2xl text-[#c58b97]">{number}</span><h3 className="mt-3 text-base font-extrabold text-[#4a2d33]">{isEnglish?["Wedding photographers","Wedding venues","Wedding planners","Event organizers"][index]:title}</h3><p className="mt-2 text-xs leading-7 text-[#806b70]">{isEnglish?["Add digital invitations to your clients’ journey.","Offer couples an easy way to share venue and event details.","Make event planning more complete.","Recommend custom wedding and engagement invitations."][index]:description}</p></article>)}
        </div>
      </section>

      <section className="bg-[#fff7f7] px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-5xl"><div className="text-center"><p className="text-xs font-bold text-[#b36a78]">{isEnglish?"HOW IT WORKS":"ببساطة"}</p><h2 className="mt-2 font-display text-2xl text-[#4a2d33] sm:text-4xl">{isEnglish?"Three simple steps":"ابدأ في 3 خطوات"}</h2></div>
          <div className="mt-7 grid gap-3 md:grid-cols-3">{steps.map(([title,description],index)=><article key={title} className="rounded-3xl border border-[#f0dce1] bg-white p-5 text-center"><span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-[#fff0f2] font-display text-lg text-[#a64257]">{index+1}</span><h3 className="mt-3 font-extrabold text-[#4a2d33]">{isEnglish?["Apply","Get approved","Refer customers"][index]:title}</h3><p className="mt-2 text-xs leading-7 text-[#806b70]">{isEnglish?["Complete the application form.","We review your details and issue a unique code.","Share your referral link and track results."][index]:description}</p></article>)}</div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12">
        <div className="rounded-[28px] border border-[#f0dce1] bg-white p-5 shadow-[0_12px_35px_rgba(115,65,77,.06)] sm:p-8">
          <div className="text-center"><p className="text-xs font-bold text-[#b36a78]">DA3WETY PARTNERS</p><h2 className="mt-2 font-display text-2xl text-[#4a2d33] sm:text-3xl">{isEnglish?"Partner registration & dashboard":"تسجيل الشركاء ولوحة المتابعة"}</h2><p className="mt-2 text-sm leading-7 text-[#806b70]">{isEnglish?"Customers receive a special offer, and you earn rewards after payment verification and invitation activation.":"عميلك يحصل على عرض خاص، وإنت تستحق مكافأتك بعد مراجعة الدفع وتفعيل الدعوة."}</p><p className="mt-3 text-center text-sm font-extrabold leading-7 text-[#6e1c34]">{isEnglish?"50 EGP reward per paid order, and your customer gets 50 EGP off.":"مكافأتك 50 جنيه عن كل طلب مدفوع، وعميلك بياخد خصم 50 جنيه."}</p></div>
          {partner?(
            <div className="mt-6">
              <div className="rounded-2xl bg-[#fbf7f3] p-4 text-center"><strong className="text-[#4a2d33]">{partner.name}</strong><p className="mt-1 text-sm text-[#806b70]">{partner.status==="approved"?(isEnglish?"Approved partner":"شريك معتمد"):partner.status==="rejected"?(isEnglish?"Application declined":"تم رفض الطلب"):(isEnglish?"Application under review":"طلبك قيد المراجعة")}</p>
                {partner.code?<><p className="mt-3 text-xs text-[#806b70]">{isEnglish?"Your promo code":"كود الخصم الخاص بك"}</p><p className="mt-1 font-mono text-2xl font-extrabold tracking-wider text-[#a64257]">{partner.code}</p><button type="button" onClick={()=>void copyReferral()} className="mt-3 rounded-full bg-[#a64257] px-5 py-2 text-xs font-bold text-white">{isEnglish?"Copy referral link":"نسخ رابط الإحالة"}</button></>:null}
              </div>
              {partner.status==="approved"?<div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">{[[isEnglish?"Clicks":"النقرات",partner.stats?.clicks??0],[isEnglish?"Orders":"الطلبات",partner.stats?.orders??0],[isEnglish?"Conversions":"التحويلات",partner.stats?.conversions??0],[isEnglish?"Earned":"مستحق",partner.stats?.earned??0],[isEnglish?"Paid":"تم صرفه",partner.stats?.paid??0]].map(([label,value])=><div key={String(label)} className="rounded-2xl border border-[#f0dce1] p-4 text-center"><p className="text-xs text-[#806b70]">{label}</p><strong className="mt-1 block text-xl text-[#4a2d33]">{value} EGP</strong></div>)}</div>:null}
            </div>
          ):token?(
            <form onSubmit={submit} className="mt-6 grid gap-3 sm:grid-cols-2">
              <input required minLength={2} maxLength={100} value={form.fullName} onChange={e=>setForm({...form,fullName:e.target.value})} placeholder={isEnglish?"Full name":"الاسم بالكامل"} className="min-h-12 rounded-xl border border-[#ecd5da] px-4 text-sm"/>
              <input required minLength={2} maxLength={80} value={form.businessType} onChange={e=>setForm({...form,businessType:e.target.value})} placeholder={isEnglish?"Business type":"مجال الشغل"} className="min-h-12 rounded-xl border border-[#ecd5da] px-4 text-sm"/>
              <input required value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder={isEnglish?"Phone number":"رقم الموبايل"} className="min-h-12 rounded-xl border border-[#ecd5da] px-4 text-sm"/>
              <input required minLength={4} maxLength={200} value={form.payoutDetails} onChange={e=>setForm({...form,payoutDetails:e.target.value})} placeholder={isEnglish?"Payout details (wallet / InstaPay)":"بيانات استلام العمولة (محفظة / إنستاباي)"} className="min-h-12 rounded-xl border border-[#ecd5da] px-4 text-sm"/>
              <button disabled={saving} className="btn-gold min-h-12 justify-center sm:col-span-2 disabled:opacity-60">{saving?(isEnglish?"Submitting…":"جاري الإرسال…"):(isEnglish?"Submit partnership application":"إرسال طلب الشراكة")}</button>
            </form>
          ):<div className="mt-6 text-center"><Link to="/auth" className="btn-gold inline-flex min-h-12 items-center justify-center px-7">{isEnglish?"Sign in to apply":"سجّل دخولك للتقديم"}</Link></div>}
          {notice?<p role="status" className="mt-4 text-center text-sm text-[#a64257]">{notice}</p>:null}
        </div>
      </section>
    </main>
  )
}
