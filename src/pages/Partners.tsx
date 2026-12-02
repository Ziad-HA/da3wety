import { useEffect, useState, type FormEvent } from "react"
import { Link } from "react-router-dom"
import { site } from "../config"
import { useLanguage } from "../lib/language"\nimport { supabase } from "../lib/supabase"

const partnerTypes = [
  ["01", "مصورين الأفراح", "ضيفوا خدمة الدعوة الرقمية لرحلة العميل من جلسة التصوير لحد يوم الفرح."],
  ["02", "قاعات الأفراح", "قدّموا للعروسين طريقة سهلة لمشاركة تفاصيل القاعة والميعاد مع الضيوف."],
  ["03", "Wedding Planners", "خلّوا تجربة تنظيم المناسبة متكاملة، من التخطيط لحد إرسال الدعوات."],
  ["04", "منظمي المناسبات", "رشّحوا دعوات مخصصة للفرح والخطوبة."],
]

const steps = [
  ["تواصل معانا", "ابعتلنا نوع شغلك وطريقة تعاونك المقترحة."],
  ["نتفق على التفاصيل", "نحدد طريقة الترشيح وآلية تتبع العملاء والمكافآت قبل بدء التعاون."],
  ["ابدأ الترشيح", "شارك نماذج دعوتي مع العملاء المهتمين، وإحنا نساعدهم في اختيار الدعوة المناسبة."],
]

export function Partners() {
  const { isEnglish } = useLanguage()
  useEffect(() => { document.title = isEnglish ? "Da3wety Partners" : "شراكات دعوتي — للمصورين وقاعات الأفراح" }, [isEnglish])
  const message = isEnglish ? "Hello, I’m interested in partnering with Da3wety. My business is: " : "السلام عليكم، أنا مهتم أكون شريك مع دعوتي. مجال شغلي: "
  return (
    <main id="main" dir={isEnglish ? "ltr" : "rtl"} className="min-h-screen">
      <section className="relative isolate overflow-hidden border-b border-[#f0dce1] bg-[radial-gradient(ellipse_at_12%_8%,#f8e5e9_0%,transparent_42%),radial-gradient(ellipse_at_88%_80%,#f5eadb_0%,transparent_38%),linear-gradient(135deg,#fffaf9_0%,#fff4f5_55%,#fffdfa_100%)] px-4 py-14 text-center sm:py-20">
        <span className="inline-flex rounded-full border border-[#ead2d6] bg-white/80 px-4 py-2 text-xs font-bold text-[#a64257]">DA3WETY PARTNERS</span>
        <h1 className="mx-auto mt-5 max-w-4xl font-display text-3xl leading-[1.5] text-[#4a2d33] sm:text-5xl md:text-6xl">{isEnglish ? <>Let every celebration begin<br/><span className="text-[#b64b60]">with an invitation to match.</span></> : <>خلّي كل فرحة تبدأ<br/><span className="text-[#b64b60]">بدعوة تليق بيها</span></>}</h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-8 text-[#806b70] sm:text-base">{isEnglish ? "We partner with wedding photographers, venues and planners. Recommend Da3wety to your clients and offer them a simple, elegant digital invitation experience." : "بنفتح باب التعاون مع المصورين وقاعات الأفراح ومنظمي المناسبات. رشّح دعوتي لعملائك، وقدّم لهم تجربة دعوة رقمية سهلة ومميزة."}</p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <a href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" className="btn-gold min-h-12 justify-center px-7">{isEnglish ? "Start a partnership →" : "ابدأ شراكة معانا ←"}</a>
          <Link to="/templates" className="btn-ghost min-h-12 justify-center px-7">{isEnglish ? "View invitation designs" : "شوف نماذج الدعوات"}</Link>
        </div>
        <p className="mt-4 text-[11px] text-[#9a8187]">{isEnglish ? "Partnership details and rewards are agreed before collaboration begins." : "التفاصيل والمكافآت بتتحدد بالاتفاق قبل بدء التعاون."}</p>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <div className="text-center">
          <p className="text-xs font-bold text-[#b36a78]">{isEnglish ? "WHO CAN JOIN?" : "مين يقدر ينضم؟"}</p>
          <h2 className="mt-2 font-display text-2xl text-[#4a2d33] sm:text-4xl">{isEnglish ? "A partnership that fits your business" : "شراكة مناسبة لشغلك"}</h2>
        </div>
        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {partnerTypes.map(([number,title,description], index) => <article key={number} className="rounded-3xl border border-[#f0dce1] bg-white p-5 shadow-[0_8px_24px_rgba(115,65,77,.045)]">
            <span className="font-display text-2xl text-[#c58b97]">{number}</span>
            <h3 className="mt-3 text-base font-extrabold text-[#4a2d33]">{isEnglish ? ["Wedding photographers", "Wedding venues", "Wedding planners", "Event organizers"][index] : title}</h3>
            <p className="mt-2 text-xs leading-7 text-[#806b70]">{isEnglish ? ["Add digital invitations to your clients’ journey, from the photo session to the wedding day.", "Offer couples an easy way to share venue and event details with their guests.", "Make event planning more complete, from planning to sending invitations.", "Recommend custom invitations for weddings and engagements."][index] : description}</p>
          </article>)}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-10">
        <div className="rounded-[28px] border border-[#f0dce1] bg-white p-5 shadow-[0_12px_35px_rgba(115,65,77,.06)] sm:p-8">
          <div className="text-center">
            <p className="text-xs font-bold text-[#b36a78]">DA3WETY PARTNERS</p>
            <h2 className="mt-2 font-display text-2xl text-[#4a2d33] sm:text-3xl">{isEnglish?"Partner registration & dashboard":"تسجيل الشركاء ولوحة المتابعة"}</h2>
            <p className="mt-2 text-sm leading-7 text-[#806b70]">{isEnglish?"Approved partners receive a unique code. Their customers save 50 EGP and partners earn 50 EGP after payment verification.":"بعد الموافقة هيوصلك كود خاص. عميلك هيوفر 50 جنيه، وإنت هتكسب 50 جنيه بعد مراجعة الدفع وتأكيد التفعيل."}</p>
          </div>
          {partner ? (
            <div className="mt-6">
              <div className="rounded-2xl bg-[#fbf7f3] p-4 text-center">
                <strong className="text-[#4a2d33]">{partner.name}</strong>
                <p className="mt-1 text-sm text-[#806b70]">{partner.status==="approved"?(isEnglish?"Approved partner":"شريك معتمد"):partner.status==="rejected"?(isEnglish?"Application declined":"تم رفض الطلب"):(isEnglish?"Application under review":"طلبك قيد المراجعة")}</p>
                {partner.code?<><p className="mt-3 text-xs text-[#806b70]">{isEnglish?"Your promo code":"كود الخصم الخاص بك"}</p><p className="mt-1 font-mono text-2xl font-extrabold tracking-wider text-[#a64257]">{partner.code}</p><button type="button" onClick={()=>void navigator.clipboard.writeText(partner.referralUrl)} className="mt-3 rounded-full bg-[#a64257] px-5 py-2 text-xs font-bold text-white">{isEnglish?"Copy referral link":"نسخ رابط الإحالة"}</button></>:null}
              </div>
              {partner.status==="approved"?<div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">{[[isEnglish?"Clicks":"النقرات",partner.stats?.clicks??0],[isEnglish?"Orders":"الطلبات",partner.stats?.orders??0],[isEnglish?"Conversions":"التحويلات",partner.stats?.conversions??0],[isEnglish?"Earned":"مستحقاتك",`${partner.stats?.earned??0} EGP`]].map(([label,value])=><div key={String(label)} className="rounded-2xl border border-[#f0dce1] p-4 text-center"><p className="text-xs text-[#806b70]">{label}</p><strong className="mt-1 block text-xl text-[#4a2d33]">{value}</strong></div>)}</div>:null}
            </div>
          ) : token ? (
            <form onSubmit={submitApplication} className="mt-6 grid gap-3 sm:grid-cols-2">
              <input required minLength={2} maxLength={100} value={form.fullName} onChange={e=>setForm({...form,fullName:e.target.value})} placeholder={isEnglish?"Full name":"الاسم بالكامل"} className="min-h-12 rounded-xl border border-[#ecd5da] px-4 text-sm"/>
              <input required minLength={2} maxLength={80} value={form.businessType} onChange={e=>setForm({...form,businessType:e.target.value})} placeholder={isEnglish?"Business type (photographer, venue...)":"مجال الشغل (مصور، قاعة...)"} className="min-h-12 rounded-xl border border-[#ecd5da] px-4 text-sm"/>
              <input required value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder={isEnglish?"Phone number":"رقم الموبايل"} className="min-h-12 rounded-xl border border-[#ecd5da] px-4 text-sm"/>
              <input required minLength={4} maxLength={200} value={form.payoutDetails} onChange={e=>setForm({...form,payoutDetails:e.target.value})} placeholder={isEnglish?"Payout details (wallet / InstaPay)":"بيانات استلام العمولة (محفظة / إنستاباي)"} className="min-h-12 rounded-xl border border-[#ecd5da] px-4 text-sm"/>
              <button disabled={saving} className="btn-gold min-h-12 justify-center sm:col-span-2 disabled:opacity-60">{saving?(isEnglish?"Submitting…":"جاري الإرسال…"):(isEnglish?"Submit partnership application":"إرسال طلب الشراكة")}</button>
            </form>
          ) : <div className="mt-6 text-center"><Link to="/auth" className="btn-gold inline-flex min-h-12 items-center justify-center px-7">{isEnglish?"Sign in to apply":"سجّل دخولك للتقديم"}</Link></div>}
          {notice?<p role="status" className="mt-4 text-center text-sm text-[#a64257]">{notice}</p>:null}
        </div>
      </section>

      <section className="bg-[#fff7f7] px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <p className="text-xs font-bold text-[#b36a78]">{isEnglish ? "HOW IT WORKS" : "ببساطة"}</p>
            <h2 className="mt-2 font-display text-2xl text-[#4a2d33] sm:text-4xl">{isEnglish ? "How do we get started?" : "نبدأ التعاون إزاي؟"}</h2>
          </div>
          <div className="mt-7 grid gap-3 md:grid-cols-3">
            {steps.map(([title,description],index) => <article key={title} className="rounded-3xl border border-[#f0dce1] bg-white p-5 text-center">
              <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-[#fff0f2] font-display text-lg text-[#a64257]">{index+1}</span>
              <h3 className="mt-3 font-extrabold text-[#4a2d33]">{isEnglish ? ["Get in touch", "Agree on the details", "Start referring clients"][index] : title}</h3>
              <p className="mt-2 text-xs leading-7 text-[#806b70]">{isEnglish ? ["Tell us about your business and how you’d like to collaborate.", "We’ll agree on referrals, client tracking and rewards before starting.", "Share Da3wety designs with interested clients and we’ll help them choose."][index] : description}</p>
            </article>)}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-12 text-center sm:py-16">
        <p className="text-xs font-bold text-[#b36a78]">{isEnglish ? "READY TO TALK?" : "جاهز نتكلم؟"}</p>
        <h2 className="mt-2 font-display text-2xl text-[#4a2d33] sm:text-4xl">{isEnglish ? "Let’s create a better experience for your clients" : "خلّينا نعمل تجربة أحلى لعملائك"}</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-8 text-[#806b70]">{isEnglish ? "Send us your business type, city and a brief idea of the partnership that works for you." : "ابعتلنا رسالة فيها مجال شغلك، المدينة، وفكرة بسيطة عن طريقة التعاون اللي تناسبك."}</p>
        <a href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" className="btn-gold mt-6 inline-flex min-h-12 justify-center px-8">{isEnglish ? "Contact us on WhatsApp →" : "تواصل واتساب ←"}</a>
      </section>
    </main>
  )
}
