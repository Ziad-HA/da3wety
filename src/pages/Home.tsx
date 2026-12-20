import { BeforeAfter } from "../components/BeforeAfter"
import { useEffect, useRef, useState } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useGSAP } from "@gsap/react"
import { Link } from "react-router-dom"
import { CurtainHero } from "../components/Curtain"
import { InviteThumb } from "../components/InviteThumb"
import { IconCheck, IconMusic, IconPin, IconReplies, IconUserCard } from "../components/Icons"
import { Reviews } from "../components/Reviews"
import { packages, site } from "../config"
import { activeTemplates, draftFor, faqs, getTemplate } from "../data"
import { useLanguage } from "../lib/language"

gsap.registerPlugin(useGSAP, ScrollTrigger)

export function Home() {
  const { isEnglish } = useLanguage()
  const heroDraft = { ...draftFor(getTemplate("burgundy-velvet")!), groom: "محمد", bride: "سلمى", venue: "قصر رويال ماكسيم", date: new Date(Date.now() + 45 * 86400000).toISOString().slice(0, 10) }

  const heroRef = useRef<HTMLElement>(null)
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.timeline({ defaults: { ease: "power3.out", duration: 0.8 } })
        .from("[data-hero-copy] > *", { autoAlpha: 0, y: 24, stagger: 0.1 })
        .from("[data-hero-phone]", { autoAlpha: 0, y: 40 }, 0.2)
        .from("[data-hero-chip]", { autoAlpha: 0, scale: 0.9, stagger: 0.15, duration: 0.5 }, "-=0.3")
      const scroll = { trigger: heroRef.current, start: "top top", end: "bottom top", scrub: true }
      gsap.to("[data-hero-visual]", { y: -40, ease: "none", scrollTrigger: scroll })
      gsap.to(".hero-rose", { y: 60, ease: "none", scrollTrigger: { ...scroll } })
    })
  }, { scope: heroRef })

  useEffect(() => {
    document.title = isEnglish ? "Da3wety — Digital Wedding Invitations" : "دعوتي | دعوة فرح إلكترونية ودعوات خطوبة رقمية — Da3wety"
  }, [isEnglish])

  return (
    <>
    <main id="main" className="da3-home overflow-hidden bg-[#fffdfa] text-[#38252b]">
      <section ref={heroRef} data-gsap-hero className="hero-romance relative isolate overflow-hidden bg-[radial-gradient(ellipse_at_8%_12%,#f7e6e9_0%,transparent_36%),radial-gradient(ellipse_at_92%_75%,#f5eee5_0%,transparent_34%),linear-gradient(135deg,#fffaf8_0%,#fff7f6_52%,#fffdfa_100%)]">
        <div aria-hidden="true" className="hero-romance-decor">
          <img src="/cards/magnolia-rose.webp" alt="" className="hero-rose hero-rose-top" />
          <img src="/cards/magnolia-rose.webp" alt="" className="hero-rose hero-rose-bottom" />
          {Array.from({ length: 3 }, (_, i) => <span key={i} className="hero-petal" style={{ left: `${(i * 97 + 7) % 100}%`, animationDelay: `${-i * 1.7}s`, animationDuration: `${11 + (i % 4) * 2}s` }} />)}
        </div>
        <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 pb-10 pt-5 sm:gap-12 sm:pb-20 sm:pt-16 md:grid-cols-[1.02fr_.98fr] md:gap-14 md:py-24">
          <div data-hero-copy className="order-1 text-center md:text-right">
            <p className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[.12em] text-[#a65a69] sm:text-xs">{isEnglish ? "MADE FOR YOUR LOVE STORY" : "صُنعت في مصر · لقصص الحب"}</p>
            <h1 className="mx-auto mt-4 max-w-2xl font-display text-[2.65rem] leading-[1.28] text-[#422b32] sm:mt-5 sm:text-6xl md:mx-0 md:text-[4.2rem]">
              {isEnglish ? "Beautiful invitations" : "دعوات حلوة"}
              <span className="block text-[#a94e62]">{isEnglish ? "for your love story." : "قد قصة حبكم."}</span>
            </h1>
            <p className="mx-auto mt-4 hidden max-w-xl text-sm sm:block leading-8 text-[#806b70] sm:mt-6 sm:text-base sm:leading-9 md:mx-0">
              {isEnglish ? "Send every guest a personal invitation with their name, your venue, WhatsApp sharing and an RSVP button. Bring every detail of your day closer to the people you love." : "ابعت لكل ضيف دعوة خاصة بيه — بيفتحها باسمه، تتشارك على واتساب، فيها مكان الفرح وزر تأكيد الحضور. وخلي تفاصيل يومكم أقرب لكل اللي بتحبوهم."}
            </p>
            <div className="hero-actions mt-5 flex flex-col items-center gap-1 sm:flex-row sm:justify-center sm:gap-5 md:justify-start">
              <Link to="/templates" className="hero-cta inline-flex min-h-12 items-center justify-center gap-3 rounded-full px-10 text-sm font-bold">{isEnglish ? "Create your invitation" : "اعمل دعوتك"} <span aria-hidden="true">{isEnglish ? "→" : "←"}</span></Link>
              <Link to="/preview/burgundy-velvet" className="hero-link inline-flex min-h-11 items-center text-sm font-bold underline underline-offset-8">{isEnglish ? "View a sample first" : "شوف نموذج الأول"}</Link>
            </div>
            <div className="mt-8 hidden flex-wrap items-center justify-center sm:flex gap-x-5 gap-y-3 text-[11px] font-semibold text-[#806b70] sm:mt-10 sm:text-xs md:justify-start">
              <span className="inline-flex items-center gap-1.5"><IconCheck className="h-3.5 w-3.5" />{isEnglish ? "No app needed" : "من غير أبليكيشن"}</span><span className="inline-flex items-center gap-1.5"><IconCheck className="h-3.5 w-3.5" />{isEnglish ? "No guest account needed" : "ضيوفك مش محتاجين حساب"}</span><span className="inline-flex items-center gap-1.5"><IconCheck className="h-3.5 w-3.5" />{isEnglish ? "WhatsApp ready" : "متظبطة على الواتساب"}</span><span className="inline-flex items-center gap-1.5"><IconCheck className="h-3.5 w-3.5" />{isEnglish ? "Pay in EGP" : "الدفع بالجنيه المصري"}</span>
            </div>
          </div>

          <div data-hero-visual className="relative order-2 mx-auto flex min-h-[340px] w-full max-w-[430px] items-center justify-center sm:min-h-[500px] md:order-2 md:min-h-[570px]">
            <div aria-hidden="true" className="absolute h-[270px] w-[270px] rounded-full bg-[radial-gradient(circle,#f1d9de_0%,rgba(241,217,222,.45)_55%,transparent_76%)] sm:h-[430px] sm:w-[430px]" />
            <div data-hero-phone className="relative z-10 w-[min(220px,62vw)] rotate-[1deg] rounded-[2rem] border-[7px] border-[#30282a] bg-[#30282a] p-1.5 shadow-[0_35px_80px_rgba(74,45,51,.22)] sm:w-[min(290px,70vw)]">
              <div className="overflow-hidden rounded-[1.45rem] bg-[#fffaf7]">
                <div className="hero-card-screen hero-top">
                  <CurtainHero draft={heroDraft} still />
                </div>
              </div>
            </div>
            <div data-hero-chip className="absolute -left-1 top-[36%] z-20 hidden sm:block md:hidden lg:block lg:-left-16 rounded-2xl border border-[#f0dce1] bg-white/95 px-3 py-2.5 shadow-[0_12px_35px_rgba(74,45,51,.09)] sm:px-4">
              <p className="text-[11px] font-bold text-[#a94e62] sm:text-[11px]">{isEnglish ? "A personal invitation" : "دعوة خاصة لكل ضيف"}</p>
              <p className="mt-1 text-[11px] text-[#9b8589]">{isEnglish ? "With their name" : "باسمه وتفاصيل فرحتكم"}</p>
            </div>
            <div data-hero-chip className="absolute -right-1 bottom-[28%] z-20 hidden sm:block md:hidden lg:block lg:-right-16 rounded-2xl border border-[#f0dce1] bg-white/95 px-3 py-2.5 shadow-[0_12px_35px_rgba(74,45,51,.09)] sm:px-4">
              <p className="text-[11px] text-[#9b8589]">{isEnglish ? "Guest responses" : "تأكيد الحضور"}</p>
              <p className="mt-0.5 text-sm font-bold text-[#a94e62]">{isEnglish ? "Easy to follow" : "كل الردود في مكان واحد"}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="hero-price-strip">
            <div className="hero-price">
              <strong>{packages[0].price}</strong>
              <b>{isEnglish ? "EGP" : "جنيه"}</b>
              <small>{isEnglish ? "per invitation · one-time" : "للدعوة · مرة واحدة"}</small>
            </div>
      </div>

      <section aria-label={isEnglish ? "Why Da3wety" : "ليه دعوتي"} className="border-b border-[#f0dce1] bg-white/70 px-4 py-4">
        <ul className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-6 gap-y-2 text-center text-[11px] font-bold text-[#806b70] sm:text-xs">
          <li className="inline-flex items-center gap-1.5"><IconCheck className="h-3.5 w-3.5 text-[#a64257]" />{isEnglish ? "Pay with Vodafone Cash or InstaPay" : "الدفع بفودافون كاش أو إنستاباي"}</li>
          <li className="inline-flex items-center gap-1.5"><IconCheck className="h-3.5 w-3.5 text-[#a64257]" />{isEnglish ? "No app needed, and guests need no account" : "من غير أبليكيشن، وضيوفك مش محتاجين حساب"}</li>
          <li className="inline-flex items-center gap-1.5"><IconCheck className="h-3.5 w-3.5 text-[#a64257]" />{isEnglish ? "RSVP from inside the invitation" : "تأكيد الحضور من جوه الدعوة"}</li>
          <li><a href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(isEnglish ? "Hello, I need help with Da3wety" : "السلام عليكم، محتاج مساعدة من دعوتي")}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-extrabold text-[#247747] underline-offset-4 hover:underline">{isEnglish ? "WhatsApp support" : "مساعدة على واتساب"} <span dir="ltr">01276390301</span></a></li>
        </ul>
      </section>

      <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-bold tracking-[.16em] text-[#b36a78] sm:text-xs">{isEnglish ? "HOW IT WORKS" : "إزاي بتشتغل"}</p>
          <h2 className="mt-3 font-display text-3xl text-[#422b32] sm:text-5xl">{isEnglish ? "Three simple steps, from your idea to your big day." : "تلات خطوات بسيطة، من الفكرة لحد ليلة العمر."}</h2>
        </div>
        <ol className="steps-line mt-8 grid sm:mt-14 sm:grid-cols-3 sm:gap-6">
          {[
            ["01", "صمم دعوتك", "ارفع صورتكم، اكتب التاريخ والمكان، وضيف كلمتين من القلب. وشوف الدعوة بتتركب قدامك في المعاينة."],
            ["02", "ابعت لكل ضيف لينك خاص", "كل ضيف بيفتح دعوة بترحب بيه باسمه. تتشارك على واتساب بضغطة واحدة — من غير أبليكيشن."],
            ["03", "تابع مين جاي", "شوف اللي فاتح الدعوة واللي رد لحظة بلحظة. وعدد المؤكدين بيزيد كل ما حد يقول حاضر."],
          ].map(([number,title,description]) => (
            <li key={number} className="step-item">
              <span className="step-num" aria-hidden="true">{Number(number)}</span>
              <div>
                <h3 className="text-base font-extrabold text-[#493139] sm:text-lg">{title}</h3>
                <p className="mt-1 text-[13px] leading-7 text-[#806b70] sm:mt-3 sm:text-sm sm:leading-8">{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-[#faf3f1] py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div><p className="text-[11px] font-bold tracking-[.16em] text-[#b36a78] sm:text-xs">{isEnglish ? "FIND YOUR STYLE" : "اختار اللي يشبهكم"}</p><h2 className="mt-3 font-display text-3xl text-[#422b32] sm:text-5xl">{isEnglish ? "Invitations made for your moments." : "دعوات معمولة للحظاتكم."}</h2></div>
            <Link to="/templates" className="text-xs font-bold text-[#a64257] sm:text-sm">{isEnglish ? "Explore all designs →" : "شوف كل التصميمات ←"}</Link>
          </div>
          <p className="mt-3 text-xs text-[#806b70]">{isEnglish ? "Tap a design to preview it." : "دوس على أي تصميم عشان تتفرج عليه."}</p>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:mt-10 sm:grid-cols-4 sm:gap-6">
            {activeTemplates.slice(0,4).map((template) => (
              <article key={template.id} className="group min-w-0">
                <Link to={`/preview/${template.id}`} aria-label={isEnglish ? `Watch ${template.name} invitation` : `اتفرج على دعوة ${template.name}`} className="block">
                  <div className="overflow-hidden rounded-[1.4rem] border border-[#eadcda] bg-white p-2 shadow-[0_12px_35px_rgba(74,45,51,.045)] transition duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_18px_40px_rgba(74,45,51,.1)] sm:rounded-[1.8rem] sm:p-3">
                    {template.id === "magnolia-ivory" ? (
                    <div className="gallery-design-frame">
                      <div className="invite-frame"><InviteThumb draft={draftFor(template)} /></div>
                    </div>
                  ) : (
                    <div className="overflow-hidden rounded-xl"><InviteThumb draft={draftFor(template)} /></div>
                  )}
                  </div>
                </Link>
                <h3 className="mt-3 truncate text-xs font-extrabold text-[#493139] sm:text-sm">{template.name}</h3>
                <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-[#8b777b] sm:text-xs">{template.blurb}</p>
                <Link to={`/editor/${template.id}`} className="mt-3 flex min-h-11 items-center justify-center rounded-full bg-[#a94e62] px-3 text-xs font-extrabold text-white transition hover:bg-[#913e52]">{isEnglish ? "Start editing" : "ابدأ التعديل"}</Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-bold tracking-[.16em] text-[#b36a78] sm:text-xs">{isEnglish ? "FEATURES" : "المميزات"}</p>
          <h2 className="mt-3 font-display text-3xl text-[#422b32] sm:text-5xl">{isEnglish ? "Made the way your celebration deserves." : "مصنوعة بالطريقة اللي فرحكم يستاهلها."}</h2>
        </div>
        <ul className="mt-8 grid gap-3 sm:mt-12 sm:grid-cols-2 sm:gap-5">
          {[
            { Icon: IconUserCard, title: "دعوة لكل ضيف باسمه", text: "رحّب بضيوفك بطريقة شخصية وشارك الدعوة من أول رسالة." },
            { Icon: IconReplies, title: "تابع الردود لحظة بلحظة", text: "اعرف مين أكد حضوره ومين لسه مستني." },
            { Icon: IconPin, title: "المكان على بُعد ضغطة", text: "الضيف يفتح اللوكيشن على الخريطة من جوه الدعوة." },
            { Icon: IconMusic, title: "موسيقى خلفية", text: "اختار المقطع اللي يناسب أجواء فرحكم." },
          ].map(({ Icon, title, text }) => (
            <li key={title} className="flex items-start gap-4 rounded-2xl border border-[#eadcda] bg-white/80 p-4 sm:p-6">
              <span className="feature-icon"><Icon className="h-6 w-6" /></span>
              <div><h3 className="text-sm font-extrabold text-[#493139] sm:text-base">{title}</h3><p className="mt-1 text-[13px] leading-7 text-[#806b70] sm:text-sm">{text}</p></div>
            </li>
          ))}
        </ul>
      </section>

      <BeforeAfter />

      <section className="mx-auto max-w-4xl px-4 py-16 sm:py-24">
        <div className="text-center"><p className="text-[11px] font-bold tracking-[.16em] text-[#b36a78] sm:text-xs">محتاج تعرف أكتر؟</p><h2 className="mt-3 font-display text-3xl text-[#422b32] sm:text-5xl">أسئلة بتتكرر.</h2><p className="mt-3 text-xs leading-7 text-[#806b70] sm:text-sm">إجابات سريعة عن تصميم الدعوات والتعديل والدفع والمشاركة.</p></div>
        <div className="mt-8 grid gap-3 sm:mt-10">
          {faqs.slice(0,6).map((item) => (
            <details key={item.q} className="group border-b border-[#eadcda] py-2">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 text-right text-xs font-bold text-[#493139] [&::-webkit-details-marker]:hidden sm:text-sm"><span>{item.q}</span><span className="text-lg text-[#b36a78] transition group-open:rotate-45">＋</span></summary>
              <p className="pb-4 pt-1 text-[11px] leading-7 text-[#806b70] sm:text-sm sm:leading-8">{item.a}</p>
            </details>
          ))}
        </div>
        <div className="mt-7 text-center"><Link to="/faq" className="text-xs font-bold text-[#a64257] underline underline-offset-4">كل الأسئلة الشائعة ←</Link></div>
      </section>

      <Reviews />

      <section className="px-4 pb-12 text-center sm:pb-16">
        <h2 className="font-display text-3xl text-[#422b32] sm:text-4xl">{isEnglish ? "Ready to invite them?" : "جاهزين تعزموا حبايبكم؟"}</h2>
        <Link to="/templates" className="mt-4 inline-flex min-h-12 items-center justify-center rounded-full bg-[#7a1f38] px-10 text-sm font-bold text-white">{isEnglish ? "Create your invitation" : "اعمل دعوتك"}</Link>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-10 sm:pb-16">
        <div className="grid gap-5 overflow-hidden rounded-[1.8rem] border border-[#e9d4d5] bg-[linear-gradient(125deg,#fff7f5_0%,#fff 55%,#f8efeb_100%)] p-6 sm:rounded-[2.2rem] sm:p-10 md:grid-cols-[1fr_auto] md:items-center md:gap-10">
          <div><p className="text-[11px] font-bold tracking-[.16em] text-[#b36a78] sm:text-xs">DA3WETY PARTNERS</p><h2 className="mt-3 font-display text-2xl text-[#422b32] sm:text-4xl">بتشتغل في مجال الأفراح؟ خلّينا نكبر سوا.</h2><p className="mt-3 max-w-2xl text-xs leading-8 text-[#806b70] sm:text-sm">لو أنت مصور، Wedding Planner، أو مسؤول في قاعة أفراح، رشّح الدعوات الرقمية لعملائك وخلي تفاصيل فرحتهم أسهل وأجمل.</p><div className="mt-4 flex flex-wrap gap-2 text-[11px] font-bold text-[#806b70] sm:text-xs"><span className="rounded-full border border-[#eadcda] bg-white px-3 py-2">للمصورين</span><span className="rounded-full border border-[#eadcda] bg-white px-3 py-2">لقاعات الأفراح</span><span className="rounded-full border border-[#eadcda] bg-white px-3 py-2">لمنظمي المناسبات</span></div></div>
          <Link to="/partners" className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#a94e62] px-7 text-sm font-bold text-white transition hover:bg-[#913e52]">اعرف تفاصيل الشراكة ←</Link>
        </div>
      </section>
    </main>
    <StickyCta isEnglish={isEnglish} />
    </>
  )
}

/** زرار ثابت في الموبايل: يظهر بعد ما الزائر يعدّي الهيرو ويختفي عند الفوتر. */
function StickyCta({ isEnglish }: { isEnglish: boolean }) {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const update = () => {
      const hero = document.querySelector(".hero-romance")
      const footer = document.querySelector(".site-romance > footer")
      setShow(!!hero && hero.getBoundingClientRect().bottom < 80 && !(footer && footer.getBoundingClientRect().top < window.innerHeight))
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [])
  if (!show) return null
  return (
    <Link to="/templates" className="sticky-cta md:hidden">
      {isEnglish ? "Create your invitation" : "اعمل دعوتك"} · {packages[0].price} {isEnglish ? "EGP" : "جنيه"}
    </Link>
  )
}
