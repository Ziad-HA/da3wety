import { Suspense, useEffect, useState } from "react"
import { Link, NavLink, Outlet, useLocation } from "react-router-dom"
import { site } from "../config"
import { WhatsAppIcon } from "./Icons"
import { faqs } from "../data"
import { useLanguage } from "../lib/language"

// Header invitation CTA intentionally removed; navigation stays focused on the main pages.
const links = (en: boolean) => [
  { href: "/templates", label: en ? "Invitations" : "الدعوات" },
  { href: "/how", label: en ? "How it works" : "طريقة الاستخدام" },
  { href: "/faq", label: en ? "FAQs" : "الأسئلة الشائعة" },
  { href: "/partners", label: en ? "Partners" : "شراكات" },
]

export function SiteChrome() {
  const { pathname } = useLocation()
  const { isEnglish } = useLanguage()
  // Falling petals on every site route, excluding public invitation and preview pages.
  const showAtmosphere = !/^\/(i|preview)(\/|$)/.test(pathname)

  // Site-wide staged reveals. Public invitation pages live outside SiteChrome.
  useEffect(() => {
    if (pathname.startsWith("/i/") || pathname.startsWith("/preview/")) return
    const root = document.querySelector(".site-romance")
    if (!root || !("IntersectionObserver" in window)) return

    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        ;(entry.target as HTMLElement).classList.add("motion-visible")
        revealObserver.unobserve(entry.target)
      })
    }, { threshold: 0.06, rootMargin: "0px 0px -6% 0px" })

    const observe = (element: HTMLElement, delay: number) => {
      if (element.dataset.motionItem) return
      element.dataset.motionItem = "true"
      element.style.setProperty("--motion-delay", delay + "ms")
      revealObserver.observe(element)
    }

    const prepare = () => {
      root.querySelectorAll<HTMLElement>("main").forEach((main) => {
        main.dataset.motionPage = "true"
        main.querySelectorAll<HTMLElement>("section").forEach((section) => {
          if (!section.dataset.motionSection) {
            section.dataset.motionSection = "true"
            revealObserver.observe(section)
          }
          const content = Array.from(section.children).filter((child): child is HTMLElement =>
            child instanceof HTMLElement && child.getAttribute("aria-hidden") !== "true"
          )
          content.forEach((child, index) => {
            observe(child, 720 + Math.min(index * 150, 300))
            child.querySelectorAll<HTMLElement>(":scope > h1, :scope > h2, :scope > h3, :scope > p, :scope > a, :scope > button, :scope > img, :scope > ul, :scope > div").forEach((item, itemIndex) => {
              observe(item, 900 + Math.min(index * 150 + itemIndex * 130, 560))
            })
          })
        })
        Array.from(main.children).forEach((child, index) => {
          if (!(child instanceof HTMLElement) || child.tagName === "SECTION") return
          observe(child, 250 + index * 120)
        })
      })

      const footer = root.querySelector<HTMLElement>("footer")
      if (footer && !footer.dataset.motionSection) {
        footer.dataset.motionSection = "true"
        revealObserver.observe(footer)
        Array.from(footer.querySelectorAll<HTMLElement>(":scope > div > div > div")).forEach((item, index) => observe(item, 650 + index * 130))
      }
    }

    prepare()
    const mutationObserver = new MutationObserver(prepare)
    mutationObserver.observe(root, { childList: true, subtree: true })
    return () => { mutationObserver.disconnect(); revealObserver.disconnect() }
  }, [pathname])

  return (
    <div className="site-romance" dir={isEnglish ? "ltr" : "rtl"}>
      {showAtmosphere ? <RomanticAtmosphere /> : null}
      <a className="skip" href="#main">{isEnglish ? "Skip to content" : "تخطي إلى المحتوى"}</a>
      <Header />
      <Suspense fallback={<main className="min-h-[70dvh]" aria-busy="true" />}>
        <Outlet />
      </Suspense>
      <Footer />
      <HelpButton />
      <BottomNavigation />
    </div>
  )
}


function RomanticAtmosphere() {
  return (
    <div className="da3-atmosphere" aria-hidden="true">
      <span className="da3-floating-petal">❀</span>
      <span className="da3-floating-petal">✿</span>
      <span className="da3-floating-petal">✽</span>
      <span className="da3-floating-petal">❀</span>
      <span className="da3-floating-petal">✿</span>
      <span className="da3-floating-petal">✾</span>
      <span className="da3-floating-petal">❀</span>
      <span className="da3-floating-petal">✽</span>
      <span className="da3-floating-petal">✿</span>
      <span className="da3-floating-petal">❀</span>
      <span className="da3-floating-petal">✾</span>
      <span className="da3-floating-petal">✽</span>
    </div>
  )
}

function Header() {
  const [open, setOpen] = useState(false)
  const { isEnglish, toggleLanguage } = useLanguage()
  const { pathname } = useLocation()
  useEffect(() => setOpen(false), [pathname])

  return (
    <header className="da3-site-header sticky top-0 z-40 border-b border-[#f0dce1]/80 bg-[#fffdfa]/95 shadow-[0_4px_22px_rgba(74,45,51,0.035)] backdrop-blur-xl">
      <div className="mx-auto flex h-[70px] max-w-6xl items-center justify-between gap-3 px-4 sm:h-[76px]">
        <Link to="/" className="group flex shrink-0 items-center" aria-label="دعوتي، الصفحة الرئيسية">
          <img src="/brand-logo/da3wety-lockup-horizontal.png" alt="دعوتي DA3WETY" className="h-[48px] w-[144px] object-contain transition duration-300 group-hover:scale-[1.03] sm:h-[54px] sm:w-[162px]" />
        </Link>
        <nav className="hidden items-center gap-1 rounded-full border border-[#f0dce1] bg-white/80 p-1 md:flex" aria-label={isEnglish ? "Main navigation" : "التنقل"}>
          {links(isEnglish).map((link) =>
            link.href.startsWith("/#") ? (
              <a key={link.href} href={link.href} className="rounded-full px-4 py-2 text-sm font-semibold text-[#806b70] transition hover:bg-[#fff0f2] hover:text-[#a64257]">
                {link.label}
              </a>
            ) : (
              <NavLink
                key={link.href}
                to={link.href}
                className={({ isActive }) =>
                  `rounded-full px-4 py-2 text-sm font-semibold transition ${isActive ? "bg-[#fff0f2] text-[#a64257]" : "text-[#806b70] hover:bg-[#fff8f8]"}`
                }
              >
                {link.label}
              </NavLink>
            ),
          )}
        </nav>
        <div className="flex items-center gap-2">
          <NavLink
            to="/account"
            className={({ isActive }) => `inline-flex h-11 items-center gap-2 rounded-full border-2 border-[#9f263f] bg-[#b83250] px-4 text-sm font-black text-white shadow-[0_4px_14px_rgba(184,50,80,0.3)] transition hover:border-[#862039] hover:bg-[#982943] ${isActive ? "ring-2 ring-[#f2c4ce] ring-offset-1" : ""}`}
          >
            <BottomIcon type="account" />
            <span className="whitespace-nowrap">{isEnglish ? "My account" : "حسابي"}</span>
          </NavLink>
          <button type="button" onClick={toggleLanguage} className="inline-flex h-9 items-center rounded-full border border-[#f0dce1] bg-white px-3 text-xs font-extrabold text-[#a64257]" aria-label={isEnglish ? "Switch to Arabic" : "Switch to English"}>{isEnglish ? "عربي" : "EN"}</button>
          <a href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(isEnglish ? "Hello, I need help with Da3wety" : "السلام عليكم، محتاج مساعدة من دعوتي")}`} target="_blank" rel="noreferrer" className="hidden h-10 items-center gap-2 rounded-full border border-[#d8eadf] bg-[#f2faf5] px-4 text-sm font-bold text-[#247747] transition hover:-translate-y-0.5 hover:bg-[#e9f7ee] lg:inline-flex">
            <WhatsAppIcon className="h-4 w-4" /> {isEnglish ? "WhatsApp" : "واتساب"}
          </a>
          <button
            type="button"
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#f0dce1] bg-white px-3 text-xs font-bold text-[#65434b] shadow-sm transition hover:border-[#d9aab5] hover:bg-[#fff8f8] md:hidden"
            aria-expanded={open}
            aria-label={open ? (isEnglish ? "Close menu" : "إغلاق القائمة") : (isEnglish ? "Open menu" : "فتح القائمة")}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? (isEnglish ? "Close ✕" : "إغلاق ✕") : "☰"}
          </button>
        </div>
      </div>
      {open ? (
        <nav className="grid gap-1 border-t border-[#f0dce1] bg-[#fffdfa] px-4 py-3 shadow-[0_14px_24px_rgba(74,45,51,0.06)] md:hidden" aria-label="قائمة الموبايل">
          {links(isEnglish).map((link) =>
            link.href.startsWith("/#") ? (
              <a key={link.href} href={link.href} className="rounded-xl px-3 py-3 font-semibold text-[#65434b] transition hover:bg-[#fff5f6] hover:text-[#a64257]" onClick={() => setOpen(false)}>
                {link.label}
              </a>
            ) : (
              <Link key={link.href} to={link.href} className="rounded-xl px-3 py-3 font-semibold text-[#65434b] hover:bg-[#fff5f6]">
                {link.label}
              </Link>
            ),
          )}
          <a href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(isEnglish ? "Hello, I need help with Da3wety" : "السلام عليكم، محتاج مساعدة من دعوتي")}`} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[#eaf7ee] px-4 py-3 font-bold text-[#247747]">
            <WhatsAppIcon className="h-5 w-5" /> {isEnglish ? "Contact on WhatsApp" : "تواصل واتساب"}
          </a>
        </nav>
      ) : null}
    </header>
  )
}

function Footer() {
  const { isEnglish } = useLanguage()
  return (
    <footer className="relative overflow-hidden border-t border-[#efd9df] bg-[linear-gradient(180deg,#fff8f8_0%,#fffdfb_100%)]">
      <div className="pointer-events-none absolute -left-24 -top-28 h-72 w-72 rounded-full bg-[#f8e4e8]/60 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-64 w-64 rounded-full bg-[#f4e8d5]/45 blur-3xl" />

      <div className="relative mx-auto max-w-6xl px-4 pb-5 pt-7 sm:pb-7 sm:pt-16">
        <div className="grid grid-cols-2 gap-2.5 border-b border-[#efdde1] pb-4 sm:grid-cols-2 sm:gap-9 sm:pb-10 lg:grid-cols-[1.35fr_0.8fr_1.25fr_0.8fr] lg:gap-8">
          <div>
            <Link to="/" className="inline-flex items-center" aria-label="دعوتي، الصفحة الرئيسية">
              <img src="/brand-logo/da3wety-lockup-horizontal.png" alt="دعوتي DA3WETY" className="h-12 w-36 object-contain sm:h-16 sm:w-48" />
            </Link>
            <p className="mt-2 max-w-xs text-[11px] leading-5 text-[#806b70] sm:mt-4 sm:text-sm sm:leading-7">
              {isEnglish ? "Every celebration deserves a beautiful invitation. Create yours online and share your special moment with everyone you love." : "كل فرحة وليها دعوة حلوة. صمّم دعوتك أونلاين بسهولة وشارك لحظتك مع كل اللي بتحبهم."}
            </p>
          </div>

          <div className="grid content-start gap-1.5 rounded-2xl border border-[#f2e2e5] bg-white/65 p-3 text-[11px] sm:gap-3 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 sm:text-sm">
            <p className="mb-1 flex items-center gap-1.5 font-bold text-[11px] text-[#4a2d33] sm:mb-1 sm:text-sm"><span className="h-1.5 w-1.5 rounded-full bg-[#c66d7d]" />{isEnglish ? "Quick links" : "روابط سريعة"}</p>
            <Link className="text-[11px] leading-4 text-[#806b70] transition hover:translate-x-[-2px] hover:text-[#a64257] sm:text-sm sm:leading-normal" to="/templates">كل الدعوات</Link>
            <Link className="text-[11px] leading-4 text-[#806b70] transition hover:translate-x-[-2px] hover:text-[#a64257] sm:text-sm sm:leading-normal" to="/how">طريقة الاستخدام</Link>
            <Link className="text-[#806b70] transition hover:translate-x-[-2px] hover:text-[#a64257]" to="/faq">الأسئلة الشائعة</Link>
            <Link className="text-[#806b70] transition hover:translate-x-[-2px] hover:text-[#a64257]" to="/partners">شراكات دعوتي</Link>
            <Link className="text-[#806b70] transition hover:translate-x-[-2px] hover:text-[#a64257]" to="/privacy">سياسة الخصوصية</Link>
            <Link className="text-[#806b70] transition hover:translate-x-[-2px] hover:text-[#a64257]" to="/terms">شروط الاستخدام</Link>
          </div>

          <div className="grid content-start gap-1.5 rounded-2xl border border-[#f2e2e5] bg-white/65 p-3 text-[11px] sm:gap-3 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 sm:text-sm">
            <p className="mb-1 flex items-center gap-1.5 font-bold text-[11px] text-[#4a2d33] sm:mb-1 sm:text-sm"><span className="h-1.5 w-1.5 rounded-full bg-[#c66d7d]" />{isEnglish ? "Invitations for every occasion" : "دعوات لكل مناسبة"}</p>
            <div className="grid grid-cols-2 gap-x-1.5 gap-y-1 sm:gap-x-4 sm:gap-y-3">
              <Link className="text-[11px] leading-5 text-[#806b70] transition hover:text-[#a64257] sm:text-sm sm:leading-normal" to="/دعوة-زفاف-الإلكترونية">دعوة زفاف إلكترونية</Link>
              <Link className="text-[11px] leading-5 text-[#806b70] transition hover:text-[#a64257] sm:text-sm sm:leading-normal" to="/دعوة-فرح">دعوة فرح</Link>
              <Link className="text-[#806b70] transition hover:text-[#a64257]" to="/دعوة-خطوبة">دعوة خطوبة</Link>
              <Link className="text-[#806b70] transition hover:text-[#a64257]" to="/دعوات-الكترونية">دعوات إلكترونية</Link>
              <Link className="text-[#806b70] transition hover:text-[#a64257]" to="/كروت-افراح">كروت أفراح</Link>
              <Link className="text-[#806b70] transition hover:text-[#a64257]" to="/صيغ-دعوة-زفاف">صيغ دعوة زفاف</Link>
            </div>
          </div>

          <div className="grid content-start gap-1.5 rounded-2xl border border-[#f2e2e5] bg-white/65 p-3 text-sm sm:gap-3 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0">
            <p className="mb-1 flex items-center gap-1.5 text-[11px] font-bold text-[#4a2d33] sm:mb-1 sm:text-sm"><span className="h-1.5 w-1.5 rounded-full bg-[#c66d7d]" />{isEnglish ? "Payment methods" : "طرق الدفع"}</p>
            <p className="text-[11px] leading-4 text-[#806b70] sm:text-sm">{isEnglish ? "Vodafone Cash" : "فودافون كاش"}</p>
            <p className="text-[11px] leading-4 text-[#a18a8f] sm:text-sm">{isEnglish ? "Card payments coming soon" : "الدفع بالبطاقة قريبًا"}</p>
            <p className="mt-0 text-[11px] leading-3.5 text-[#a18a8f] sm:mt-2 sm:text-xs sm:leading-6">تواصل معانا لو محتاج مساعدة في اختيار دعوتك.</p>
            <a href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent("السلام عليكم، عندي استفسار عن دعوتي")}`} target="_blank" rel="noreferrer" dir="ltr" className="mt-0.5 inline-flex min-h-7 w-fit items-center gap-1 rounded-full border border-[#d8eadf] bg-[#f2faf5] px-2 py-1 text-[11px] font-semibold text-[#247747] transition hover:bg-[#e9f7ee] sm:gap-2 sm:px-3 sm:py-2 sm:text-sm">
              <WhatsAppIcon className="h-4 w-4" /> 01276390301
            </a>
            <a href={"mailto:" + site.email} dir="ltr" className="mt-1 inline-flex min-h-7 w-fit items-center gap-1 rounded-full border border-[#f0dce1] bg-white px-2 py-1 text-[11px] font-semibold text-[#806b70] transition hover:border-[#d9aab5] hover:text-[#a64257] sm:gap-2 sm:px-3 sm:py-2 sm:text-sm">
              {site.email}
            </a>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-1.5 pt-3 text-center text-[11px] text-[#9a8187] sm:flex-row sm:gap-3 sm:pt-5 sm:text-xs sm:text-right">
          <p>© {new Date().getFullYear()} DA3WETY — {isEnglish ? "All rights reserved" : "كل الحقوق محفوظة"}</p>
          <p>{isEnglish ? "Made with love for your special moments" : "اتعمل بكل حب عشان لحظاتكم الحلوة"} <span className="text-[#b83b50]">♥</span></p>
        </div>
      </div>
    </footer>
  )
}

function HelpButton() {
  const { pathname } = useLocation()
  if (pathname.startsWith("/editor") || pathname.startsWith("/checkout")) return null
  const href = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent("السلام عليكم، عايز أسأل عن دعوات دعوتي")}`
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label="تواصل معنا عبر واتساب"
      title="تواصل معنا عبر واتساب"
      className="fixed bottom-24 right-4 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full border-[3px] border-white bg-[#20b85a] text-white shadow-[0_6px_24px_rgba(22,163,74,0.35)] transition hover:-translate-y-1 hover:scale-105 active:scale-95 md:bottom-6 md:left-6 md:right-auto md:h-14 md:w-auto md:gap-2 md:rounded-full md:px-4"
    >
      <WhatsAppIcon className="h-6 w-6 md:h-5 md:w-5" />
      <span className="hidden text-sm font-bold md:inline">كلمنا واتساب</span>
    </a>
  )
}


function BottomNavigation() {
  const [supportOpen, setSupportOpen] = useState(false)
  const { isEnglish } = useLanguage()
  const { pathname } = useLocation()
  const hidden = pathname.startsWith("/editor") || pathname.startsWith("/checkout") || pathname.startsWith("/i/")
  useEffect(() => setSupportOpen(false), [pathname])
  if (hidden) return null

  const itemClass = "flex min-w-0 min-h-[52px] flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1 text-[11px] font-bold leading-tight transition active:scale-95"
  const activeClass = "bg-[#fff0f2] text-[#a64257]"
  const idleClass = "text-[#90777d] hover:bg-[#fff8f8]"

  return (
    <>
      <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-[#f0dce1] bg-[#fffdfa]/95 px-2 pb-[max(env(safe-area-inset-bottom),5px)] pt-1.5 shadow-[0_-5px_20px_rgba(74,45,51,0.07)] backdrop-blur-2xl md:hidden" aria-label="التنقل الرئيسي">
        <div className="mx-auto flex max-w-lg items-center gap-1">
          <NavLink to="/" end className={({ isActive }) => `${itemClass} ${isActive ? activeClass : idleClass}`}>
            <BottomIcon type="home" /><span>{isEnglish ? "Home" : "الرئيسية"}</span>
          </NavLink>
          <NavLink to="/templates" className={({ isActive }) => `${itemClass} ${isActive ? activeClass : idleClass}`}>
            <BottomIcon type="invite" /><span>{isEnglish ? "Invites" : "الدعوات"}</span>
          </NavLink>
          <NavLink to="/account" className={({ isActive }) => `${itemClass} ${isActive ? activeClass : idleClass}`}>
            <BottomIcon type="account" /><span>{isEnglish ? "Account" : "حسابي"}</span>
          </NavLink>
          <button type="button" onClick={() => setSupportOpen(true)} className={`${itemClass} ${supportOpen ? activeClass : idleClass}`}>
            <BottomIcon type="help" /><span>{isEnglish ? "Help" : "مساعدة"}</span>
          </button>
        </div>
      </nav>
      {supportOpen ? (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-[#342027]/35 p-0 backdrop-blur-[3px] md:items-center md:p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSupportOpen(false) }}>
          <section role="dialog" aria-modal="true" aria-labelledby="support-title" className="w-full max-w-xl overflow-hidden rounded-t-[28px] border border-[#f0dce1] bg-[#fffdfa] shadow-[0_-15px_60px_rgba(53,33,38,0.18)] md:rounded-[28px]">
            <div className="mx-auto mt-3 h-1.5 w-12 rounded-full bg-[#ead3d9] md:hidden" />
            <div className="flex items-center justify-between border-b border-[#f4e5e8] px-5 py-4 sm:px-6">
              <div><p className="text-xs font-bold tracking-wider text-[#b36a78]">DA3WETY SUPPORT</p><h2 id="support-title" className="mt-1 font-display text-2xl text-[#4a2d33]">محتاج مساعدة؟</h2></div>
              <button type="button" onClick={() => setSupportOpen(false)} aria-label="إغلاق الدعم" className="grid h-10 w-10 place-items-center rounded-full bg-[#fff0f2] text-lg text-[#a64257]">×</button>
            </div>
            <div className="max-h-[52vh] space-y-4 overflow-y-auto px-5 py-4 sm:px-6">
              <p className="text-sm leading-7 text-[#806b70]">جمعنالك إجابات سريعة لأشهر الأسئلة. ولو محتاج مساعدة شخصية ابعتلنا على واتساب.</p>
              <div className="grid gap-2">
                {faqs.slice(0, 5).map((item) => <details key={item.q} className="group rounded-2xl border border-[#f0dce1] bg-white"><summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-bold text-[#4a2d33]"><span>{item.q}</span><span className="text-[#b83b50] transition group-open:rotate-45">＋</span></summary><p className="border-t border-[#f7eaed] px-4 py-3 text-sm leading-7 text-[#806b70]">{item.a}</p></details>)}
              </div>
              <Link to="/faq" onClick={() => setSupportOpen(false)} className="block text-center text-sm font-bold text-[#a64257] underline underline-offset-4">عرض كل الأسئلة الشائعة</Link>
            </div>
            <div className="border-t border-[#f4e5e8] bg-[#fff8f8] p-4 sm:p-5">
              <a href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent("السلام عليكم، محتاج مساعدة من دعوتي")}`} target="_blank" rel="noreferrer" className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#21864c] px-5 text-sm font-bold text-white transition hover:bg-[#176d3d]"><WhatsAppIcon className="h-5 w-5" /> كلمنا على واتساب</a>
            </div>
          </section>
        </div>
      ) : null}
    </>
  )
}

function BottomIcon({ type }: { type: "home" | "invite" | "package" | "help" | "account" }) {
  const common = "h-[19px] w-[19px]"
  if (type === "home") return <svg className={common} viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m3.5 10 8.5-7 8.5 7v9a1.5 1.5 0 0 1-1.5 1.5h-14A1.5 1.5 0 0 1 3.5 19v-9Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/><path d="M9 20.5v-6h6v6" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/></svg>
  if (type === "invite") return <svg className={common} viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4" y="3.5" width="16" height="17" rx="2.5" stroke="currentColor" strokeWidth="1.6"/><path d="M8 8h8M8 12h5M8 16h8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
  if (type === "package") return <svg className={common} viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m12 3 8 4.2v9.6L12 21l-8-4.2V7.2L12 3Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/><path d="m4.5 7.5 7.5 4 7.5-4M12 11.5V21M8 5.2l8 4.1" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/></svg>
  if (type === "help") return <svg className={common} viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6"/><path d="M9.6 9a2.5 2.5 0 1 1 4.3 1.8c-1.1 1-1.9 1.2-1.9 2.7M12 17.2v.1" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>
  return <svg className={common} viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="8" r="3.2" stroke="currentColor" strokeWidth="1.6"/><path d="M5 20c.6-3.2 3.1-5 7-5s6.4 1.8 7 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
}
