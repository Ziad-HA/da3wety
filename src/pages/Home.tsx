import { BeforeAfter } from "../components/BeforeAfter"
import { useEffect, type CSSProperties } from "react"
import { Link } from "react-router-dom"
import { Invitation } from "../components/Invitation"
import { InviteThumb } from "../components/InviteThumb"
import { Reviews } from "../components/Reviews"
import { packages } from "../config"
import { activeTemplates, draftFor, faqs, getTemplate } from "../data"
import { useLanguage } from "../lib/language"

export function Home() {
  const { isEnglish } = useLanguage()
  const heroDraft = { ...draftFor(getTemplate("magnolia-ivory")!), groom: "محمد", bride: "سلمى", venue: "قصر رويال ماكسيم", date: "2026-12-17" }

  useEffect(() => {
    document.title = isEnglish ? "Da3wety — Digital Wedding Invitations" : "دعوتي — da3wety"
  }, [isEnglish])

  return (
    <main id="main" className="da3-home overflow-hidden bg-[#fffdfa] text-[#38252b]">
      <section className="hero-romance relative isolate overflow-hidden bg-[radial-gradient(ellipse_at_8%_12%,#f7e6e9_0%,transparent_36%),radial-gradient(ellipse_at_92%_75%,#f5eee5_0%,transparent_34%),linear-gradient(135deg,#fffaf8_0%,#fff7f6_52%,#fffdfa_100%)]">
        <div aria-hidden="true" className="hero-romance-decor">
          <img src="/cards/magnolia-rose.png" alt="" className="hero-rose hero-rose-top" />
          <img src="/cards/magnolia-rose.png" alt="" className="hero-rose hero-rose-bottom" />
          {Array.from({ length: 10 }, (_, i) => <span key={i} className="hero-petal" style={{ left: `${(i * 97 + 7) % 100}%`, animationDelay: `${-i * 1.7}s`, animationDuration: `${11 + (i % 4) * 2}s` }} />)}
        </div>
        <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 pb-12 pt-10 sm:gap-12 sm:pb-20 sm:pt-16 md:grid-cols-[1.02fr_.98fr] md:gap-14 md:py-24">
          <div className="order-1 text-center md:text-right">
            <p className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[.12em] text-[#a65a69] sm:text-xs">{isEnglish ? "✦ MADE FOR YOUR LOVE STORY ✦" : "✦ صُنعت في مصر · لقصص الحب ✦"}</p>
            <h1 className="mx-auto mt-4 max-w-2xl font-display text-[2.65rem] leading-[1.28] text-[#422b32] sm:mt-5 sm:text-6xl md:mx-0 md:text-[4.2rem]">
              {isEnglish ? "Beautiful invitations" : "دعوات بجمال حلو"}
              <span className="block text-[#a94e62]">{isEnglish ? "for your love story." : "قد قصة حبكم."}</span>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-8 text-[#806b70] sm:mt-6 sm:text-base sm:leading-9 md:mx-0">
              {isEnglish ? "Send every guest a personal invitation with their name, your venue, WhatsApp sharing and an RSVP button. Bring every detail of your day closer to the people you love." : "ابعت لكل ضيف دعوة خاصة بيه — بيفتحها باسمه، تتشارك على واتساب، فيها مكان الفرح وزر تأكيد الحضور. وخلي تفاصيل يومكم أقرب لكل اللي بتحبوهم."}
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row md:justify-start">
              <Link to="/templates" className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#a94e62] px-8 text-sm font-bold text-white shadow-[0_12px_30px_rgba(169,78,98,.22)] transition hover:-translate-y-0.5 hover:bg-[#913e52]">{isEnglish ? "Browse all invitations" : "شوف الدعوات كلها"} <span className="mr-3">←</span></Link>
              <Link to="/preview/burgundy-velvet" className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#dfc6c9] bg-white/75 px-8 text-sm font-bold text-[#65434b] transition hover:border-[#b87986] hover:bg-white">{isEnglish ? "View an invitation" : "شوف نموذج الدعوة"}</Link>
            </div>
            <p className="mt-4 text-sm font-bold text-[#a94e62]">{isEnglish ? `${packages[0].price} EGP per invitation · one-time payment` : `سعر الدعوة ${packages[0].price} جنيه · بتدفع مرة واحدة`}</p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-[11px] font-semibold text-[#806b70] sm:mt-10 sm:text-xs md:justify-start">
              <span>✓ {isEnglish ? "No app needed" : "من غير أبليكيشن"}</span><span>✓ {isEnglish ? "No guest account needed" : "ضيوفك مش محتاجين حساب"}</span><span>✓ {isEnglish ? "WhatsApp ready" : "متظبطة على الواتساب"}</span><span>✓ {isEnglish ? "Pay in EGP" : "الدفع بالجنيه المصري"}</span>
            </div>
          </div>

          <div className="relative order-2 mx-auto flex min-h-[340px] w-full max-w-[430px] items-center justify-center sm:min-h-[500px] md:order-2 md:min-h-[570px]">
            <div aria-hidden="true" className="absolute h-[270px] w-[270px] rounded-full bg-[radial-gradient(circle,#f1d9de_0%,rgba(241,217,222,.45)_55%,transparent_76%)] sm:h-[430px] sm:w-[430px]" />
            <div className="relative z-10 w-[min(220px,62vw)] rotate-[1deg] rounded-[2rem] border-[7px] border-[#30282a] bg-[#30282a] p-1.5 shadow-[0_35px_80px_rgba(74,45,51,.22)] sm:w-[min(290px,70vw)]">
              <div className="overflow-hidden rounded-[1.45rem] bg-[#fffaf7]">
                <div className="hero-card-screen">
                  <Invitation draft={heroDraft} />
                </div>
              </div>
            </div>
            <div className="absolute -left-1 top-[17%] z-20 rounded-2xl border border-[#f0dce1] bg-white/95 px-3 py-2.5 shadow-[0_12px_35px_rgba(74,45,51,.09)] sm:-left-2 sm:px-4">
              <p className="text-[11px] font-bold text-[#a94e62] sm:text-[11px]">{isEnglish ? "A personal invitation" : "دعوة خاصة لكل ضيف"}</p>
              <p className="mt-1 text-[11px] text-[#9b8589]">{isEnglish ? "With their name" : "باسمه وتفاصيل فرحتكم"}</p>
            </div>
            <div className="absolute -right-1 bottom-[15%] z-20 rounded-2xl border border-[#f0dce1] bg-white/95 px-3 py-2.5 shadow-[0_12px_35px_rgba(74,45,51,.09)] sm:-right-3 sm:px-4">
              <p className="text-[11px] text-[#9b8589]">{isEnglish ? "Guest responses" : "تأكيد الحضور"}</p>
              <p className="mt-0.5 text-sm font-bold text-[#a94e62]">{isEnglish ? "Easy to follow" : "كل الردود في مكان واحد"}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="da3-orbit-section relative isolate overflow-hidden px-4 py-14 sm:py-20" aria-labelledby="da3-orbit-title">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_48%,rgba(244,220,224,.62),transparent_58%)]" />
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-bold tracking-[.16em] text-[#b36a78] sm:text-xs">{isEnglish ? "EXPLORE DA3WETY" : "اكتشف دعوتي"}</p>
            <h2 id="da3-orbit-title" className="mt-3 font-display text-3xl text-[#422b32] sm:text-5xl">{isEnglish ? "Everything for your day, one lovely place." : "كل اللي محتاجه لفرحتكم… في مكان واحد."}</h2>
            <p className="mt-3 text-xs leading-7 text-[#806b70] sm:text-sm">{isEnglish ? "Choose a destination and explore at your own pace." : "لفّ واختار اللي حابب تعرفه عن دعوتك."}</p>
          </div>
          <nav className="da3-orbit mx-auto mt-7" aria-label={isEnglish ? "Explore Da3wety" : "استكشف دعوتي"}>
            <div className="da3-orbit-halo" aria-hidden="true" />
            <div className="da3-orbit-track">
            {[
              { label: isEnglish ? "Templates" : "التصميمات", icon: "✿", to: "/templates", tone: "rose" },              { label: isEnglish ? "How it works" : "طريقة الاستخدام", icon: "⌘", to: "/how", tone: "sage" },
              { label: isEnglish ? "FAQ" : "الأسئلة الشائعة", icon: "?", to: "/faq", tone: "lavender" },
            ].map((item, index) => (
              <div key={item.to} className="da3-orbit-item" style={{ "--orbit-angle": `${index * (360 / 3)}deg` } as CSSProperties}>
                <Link to={item.to} className={`da3-orbit-chip da3-orbit-${item.tone}`}>
                  <span className="da3-orbit-icon" aria-hidden="true">{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              </div>
            ))}
            </div>
            <Link to="/templates" className="da3-orbit-center" aria-label={isEnglish ? "Explore all invitation templates" : "استكشف كل تصميمات الدعوات"}>
              <span className="da3-orbit-center-mark">د</span>
              <span className="da3-orbit-center-name">دعوتي</span>
              <span className="da3-orbit-center-caption">{isEnglish ? "MADE FOR YOU" : "فرحتكم تبدأ هنا"}</span>
            </Link>
          </nav>
        </div>
      </section>

      <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-bold tracking-[.16em] text-[#b36a78] sm:text-xs">{isEnglish ? "HOW IT WORKS" : "إزاي بتشتغل"}</p>
          <h2 className="mt-3 font-display text-3xl text-[#422b32] sm:text-5xl">{isEnglish ? "Three simple steps, from your idea to your big day." : "تلات خطوات بسيطة، من الفكرة لحد ليلة العمر."}</h2>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-5 sm:mt-14 sm:grid-cols-3 sm:gap-6">
          {[
            ["01", "صمم دعوتك", "ارفع صورتكم، اكتب التاريخ والمكان، وضيف كلمتين من القلب. وشوف الدعوة بتتركب قدامك في المعاينة."],
            ["02", "ابعت لكل ضيف لينك خاص", "كل ضيف بيفتح دعوة بترحب بيه باسمه. اتشارك على واتساب بضغطة واحدة — من غير أبليكيشن."],
            ["03", "تابع مين جاي", "شوف اللي فاتح الدعوة واللي رد لحظة بلحظة. وعدد المؤكدين بيزيد كل ما حد يقول حاضر."],
          ].map(([number,title,description], index) => (
            <article key={number} className={`border-t border-[#dfc5c9] px-1 pb-3 pt-4 sm:pt-6 ${index === 2 ? "col-span-2 mx-auto w-full max-w-[calc(50%-0.5rem)] sm:col-span-1 sm:max-w-none" : ""}`}>
              <p className="font-latin text-4xl text-[#bd8792]">{number}</p>
              <h3 className="mt-4 text-base font-extrabold text-[#493139] sm:text-lg">{title}</h3>
              <p className="mt-3 text-xs leading-8 text-[#806b70] sm:text-sm">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-[#faf3f1] py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div><p className="text-[11px] font-bold tracking-[.16em] text-[#b36a78] sm:text-xs">{isEnglish ? "FIND YOUR STYLE" : "اختار اللي يشبهكم"}</p><h2 className="mt-3 font-display text-3xl text-[#422b32] sm:text-5xl">{isEnglish ? "Invitations made for your moments." : "دعوات معمولة للحظاتكم."}</h2></div>
            <Link to="/templates" className="text-xs font-bold text-[#a64257] sm:text-sm">{isEnglish ? "Explore all designs →" : "شوف كل التصميمات ←"}</Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:mt-12 sm:grid-cols-4 sm:gap-6">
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
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Link to={`/preview/${template.id}`} className="inline-flex min-h-10 items-center justify-center rounded-full border border-[#dfc6c9] bg-white px-2 text-[10px] font-extrabold text-[#65434b] transition hover:border-[#b87986] hover:text-[#a64257] sm:text-xs">{isEnglish ? "Watch invitation" : "اتفرج على الدعوة"}</Link>
                  <Link to={`/editor/${template.id}`} className="inline-flex min-h-10 items-center justify-center rounded-full bg-[#a94e62] px-2 text-[10px] font-extrabold text-white transition hover:bg-[#913e52] sm:text-xs">{isEnglish ? "Start editing" : "ابدأ التعديل"}</Link>
                </div>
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
        <div className="mt-10 grid gap-5 sm:mt-14 sm:grid-cols-2 sm:gap-8">
          <article className="rounded-[1.7rem] bg-[#faf3f1] p-6 sm:p-8">
            <div className="mb-7 flex min-h-40 items-center justify-center rounded-2xl border border-[#eadcda] bg-white p-5">
              <div className="w-40 rounded-xl border border-[#e9d8d7] bg-[#fffaf7] p-4 text-center shadow-sm">
                <p className="text-[11px] text-[#a67a7e]">أنت مدعو</p><p className="mt-2 font-display text-2xl text-[#87475a]">صالح & ندى</p><p className="mt-2 text-[11px] text-[#9a7c80]">إلى خالد</p><p className="mt-3 border-t border-[#eadcda] pt-3 text-[11px] text-[#9a7c80]">اضغط لفتح الدعوة</p>
              </div>
            </div>
            <p className="text-[11px] font-bold text-[#b36a78]">1 · دعوة لكل ضيف</p><h3 className="mt-2 text-lg font-extrabold text-[#493139]">متخصصة لكل ضيف.</h3><p className="mt-2 text-xs leading-8 text-[#806b70] sm:text-sm">دعوة خاصة، لكل ضيف لوحده. رحّب بضيوفك بطريقة شخصية وخلي مشاركة الدعوة سهلة من أول رسالة.</p>
          </article>
          <article className="rounded-[1.7rem] bg-[#faf3f1] p-6 sm:p-8">
            <div className="mb-7 flex min-h-40 items-center justify-center rounded-2xl border border-[#eadcda] bg-white p-5">
              <div className="w-full max-w-xs rounded-xl border border-[#eee0df] bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between text-[11px] text-[#9a7c80]"><span>قائمة الضيوف</span><span>متابعة الردود</span></div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-center">{[["120","الإجمالي"],["68","حاضرين"],["43","انتظار"]].map(([v,l])=><div key={l} className="rounded-lg bg-[#faf3f1] p-2"><p className="font-display text-xl text-[#a94e62]">{v}</p><p className="text-[11px] text-[#9a7c80]">{l}</p></div>)}</div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#f2e6e5]"><div className="h-full w-[57%] rounded-full bg-[#b66d7c]" /></div>
                <p className="mt-2 text-[11px] text-[#9a7c80]">مثال توضيحي لشكل متابعة الردود</p>
              </div>
            </div>
            <p className="text-[11px] font-bold text-[#b36a78]">2 · متابعة الردود</p><h3 className="mt-2 text-lg font-extrabold text-[#493139]">تابع الردود لحظة بلحظة.</h3><p className="mt-2 text-xs leading-8 text-[#806b70] sm:text-sm">تابع مين أكد حضوره ومين لسه مستني، واعرف عدد الضيوف اللي هيشاركوك فرحتك.</p>
          </article>
          <article className="rounded-[1.7rem] bg-[#faf3f1] p-6 sm:p-8">
            <div className="mb-7 flex min-h-40 items-center justify-center rounded-2xl border border-[#eadcda] bg-white p-5">
              <div className="w-full max-w-xs rounded-xl border border-[#eee0df] bg-[#fffaf7] p-4 text-center">
                <span className="text-2xl text-[#b36a78]">⌖</span><p className="mt-2 text-xs font-extrabold text-[#493139]">مكان الاحتفال</p><p className="mt-1 text-[11px] text-[#9a7c80]">العنوان والاتجاهات في دعوتك</p><span className="mt-3 inline-flex rounded-full border border-[#e5cfd0] px-4 py-2 text-[11px] font-bold text-[#a94e62]">افتح المكان على الخريطة</span>
              </div>
            </div>
            <p className="text-[11px] font-bold text-[#b36a78]">3 · المكان والاتجاهات</p><h3 className="mt-2 text-lg font-extrabold text-[#493139]">مكان الفرح على بُعد ضغطة.</h3><p className="mt-2 text-xs leading-8 text-[#806b70] sm:text-sm">ضيف مكان الاحتفال في الدعوة، وخلي الوصول ليه أسهل على كل ضيوفك.</p>
          </article>
          <article className="rounded-[1.7rem] bg-[#faf3f1] p-6 sm:p-8">
            <div className="mb-7 flex min-h-40 items-center justify-center rounded-2xl border border-[#eadcda] bg-white p-5">
              <div className="w-full max-w-xs rounded-xl border border-[#eee0df] bg-[#fffaf7] p-4 text-center">
                <span className="text-3xl text-[#b36a78]">♫</span><p className="mt-2 text-xs font-extrabold text-[#493139]">موسيقى خلفية</p><p className="mt-1 text-[11px] text-[#9a7c80]">اختار المقطع اللي يعبّر عنكم</p><div className="mx-auto mt-4 h-1 w-4/5 rounded-full bg-[#eadcda]"><div className="h-full w-1/3 rounded-full bg-[#b66d7c]" /></div><p className="mt-3 text-[11px] text-[#9a7c80]">تشغيل وإيقاف الموسيقى</p>
              </div>
            </div>
            <p className="text-[11px] font-bold text-[#b36a78]">4 · موسيقى خلفية</p><h3 className="mt-2 text-lg font-extrabold text-[#493139]">خلي للمناسبة صوتها.</h3><p className="mt-2 text-xs leading-8 text-[#806b70] sm:text-sm">اختار موسيقى تناسب أجواء فرحكم، وخلي ضيوفك يعيشوا تفاصيل الدعوة بطريقتكم.</p>
          </article>
        </div>
      </section>

      <BeforeAfter />

      <Reviews />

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

      <section className="mx-auto max-w-6xl px-4 pb-10 sm:pb-16">
        <div className="grid gap-5 overflow-hidden rounded-[1.8rem] border border-[#e9d4d5] bg-[linear-gradient(125deg,#fff7f5_0%,#fff 55%,#f8efeb_100%)] p-6 sm:rounded-[2.2rem] sm:p-10 md:grid-cols-[1fr_auto] md:items-center md:gap-10">
          <div><p className="text-[11px] font-bold tracking-[.16em] text-[#b36a78] sm:text-xs">DA3WETY PARTNERS</p><h2 className="mt-3 font-display text-2xl text-[#422b32] sm:text-4xl">بتشتغل في مجال الأفراح؟ خلّينا نكبر سوا.</h2><p className="mt-3 max-w-2xl text-xs leading-8 text-[#806b70] sm:text-sm">لو أنت مصور، Wedding Planner، أو مسؤول في قاعة أفراح، رشّح الدعوات الرقمية لعملائك وخلي تفاصيل فرحتهم أسهل وأجمل.</p><div className="mt-4 flex flex-wrap gap-2 text-[11px] font-bold text-[#806b70] sm:text-xs"><span className="rounded-full border border-[#eadcda] bg-white px-3 py-2">للمصورين</span><span className="rounded-full border border-[#eadcda] bg-white px-3 py-2">لقاعات الأفراح</span><span className="rounded-full border border-[#eadcda] bg-white px-3 py-2">لمنظمي المناسبات</span></div></div>
          <Link to="/partners" className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#a94e62] px-7 text-sm font-bold text-white transition hover:bg-[#913e52]">اعرف تفاصيل الشراكة ←</Link>
        </div>
      </section>
    </main>
  )
}
