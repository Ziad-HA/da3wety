import { useEffect } from "react"
import { Link } from "react-router-dom"
import { partnerPackages, site } from "../config"
import { useLanguage } from "../lib/language"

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


      <section className="bg-[#fffaf9] px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <p className="text-xs font-bold text-[#b36a78]">{isEnglish ? "PARTNER-ONLY RATES" : "أسعار خاصة بالشركاء"}</p>
            <h2 className="mt-2 font-display text-2xl text-[#4a2d33] sm:text-4xl">{isEnglish ? "Packages for Da3wety partners" : "باقات المتقدمة والاحترافية للشركاء"}</h2>
            <p className="mx-auto mt-3 max-w-2xl text-xs leading-7 text-[#806b70] sm:text-sm">{isEnglish ? "These rates are reserved for approved partners. Contact us to confirm your partnership and activate a package." : "الأسعار دي مخصصة للشركاء بعد الاتفاق وتأكيد الشراكة. تواصل معانا لتفعيل الباقة."}</p>
          </div>
          <div className="mx-auto mt-7 grid max-w-3xl gap-4 sm:grid-cols-2">
            {partnerPackages.map((item) => {
              const partnerMessage = isEnglish
                ? `Hello, I’m a Da3wety partner and would like to activate the ${item.name} — ${item.quantity} invitations for ${item.price} EGP.`
                : `السلام عليكم، أنا شريك مع دعوتي وعايز أفعّل ${item.name} — عدد ${item.quantity} دعوة بسعر ${item.price} جنيه.`
              return (
                <article key={item.id} className="flex flex-col rounded-3xl border border-[#ead2d6] bg-white p-5 shadow-[0_8px_24px_rgba(115,65,77,.05)] sm:p-7">
                  <span className="w-fit rounded-full bg-[#fff0f2] px-3 py-1.5 text-[11px] font-bold text-[#a64257]">{isEnglish ? "Approved partners only" : "للشركاء المعتمدين فقط"}</span>
                  <h3 className="mt-4 text-lg font-extrabold text-[#4a2d33]">{isEnglish ? (item.id === "partner-plus" ? "Advanced package" : "Professional package") : item.name}</h3>
                  <p className="mt-2 text-xs leading-6 text-[#806b70]">{isEnglish ? (item.id === "partner-plus" ? "9 independent invitations." : "50 independent invitations.") : item.description}</p>
                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="font-display text-3xl font-bold text-[#a64257]">{item.price}</span>
                    <span className="text-xs font-bold text-[#806b70]">{isEnglish ? "EGP" : "ج.م"}</span>
                  </div>
                  <p className="mt-1 text-xs font-bold text-[#4a2d33]">{item.quantity} {isEnglish ? "invitations" : "دعوة مستقلة"}</p>
                  <div className="mt-4 flex-1 border-t border-[#f0dce1] pt-3">
                    {item.features.map((feature) => <p key={feature} className="mt-2 flex gap-2 text-xs leading-6 text-[#665258]"><span className="text-[#b83b50]">✓</span><span>{isEnglish ? (item.id === "partner-plus" ? "Create and customize 9 invitations independently" : "Create and customize 50 invitations independently") : feature}</span></p>)}
                  </div>
                  <a href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(partnerMessage)}`} target="_blank" rel="noreferrer" className="btn-gold mt-5 min-h-11 justify-center px-5">{isEnglish ? "Activate through WhatsApp →" : "اطلب تفعيل الباقة ←"}</a>
                </article>
              )
            })}
          </div>
        </div>
      </section>
\n      <section className="bg-[#fff7f7] px-4 py-12 sm:py-16">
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
