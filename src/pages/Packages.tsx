import { useEffect } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { packages } from "../config"
import { selectPackage } from "../lib/storage"
import { useLanguage } from "../lib/language"

export function Packages() {
  const { isEnglish } = useLanguage()
  const [searchParams] = useSearchParams()
  const requestedReturn = searchParams.get("return")
  const returnTo = requestedReturn?.startsWith("/") && !requestedReturn.startsWith("//") ? requestedReturn : "/templates"

  useEffect(() => { document.title = isEnglish ? "Packages — Da3wety" : "الباقات — دعوتي" }, [isEnglish])

  return (
    <main id="main" dir={isEnglish ? "ltr" : "rtl"} className="da3-packages min-h-[70vh] bg-[#fffafb]">
      <section className="border-b border-[#f0dce1] bg-[radial-gradient(ellipse_at_top,white_0%,#fff5f6_70%)] px-4 py-8 text-center sm:py-14 md:py-20">
        <p className="inline-flex rounded-full border border-[#f0dce1] bg-white px-3 py-1 text-[11px] font-bold text-[#b83b50] sm:text-sm">{isEnglish ? "DA3WETY PACKAGE" : "باقة دعوتي"}</p>
        <h1 className="mt-3 font-display text-[27px] leading-tight text-[#4a2d33] sm:text-4xl md:text-6xl">{isEnglish ? "One invitation, all the details" : "دعوة واحدة.. وكل تفاصيل فرحتك"}</h1>
        <p className="mx-auto mt-3 max-w-xl text-xs leading-6 text-[#806b70] sm:text-base sm:leading-8">{isEnglish ? "A clear, one-time price with no subscription." : "سعر واضح تدفعه مرة واحدة، من غير اشتراك أو مصاريف مخفية."}</p>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-8 sm:py-14">
        {packages.map((item) => (
          <article key={item.id} className="mx-auto max-w-xl overflow-hidden rounded-[28px] border border-[#e8c8cf] bg-white p-5 shadow-[0_18px_55px_rgba(91,48,60,.08)] sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <span className="rounded-full bg-[#fff0f2] px-3 py-1.5 text-xs font-extrabold text-[#a64257]">{isEnglish ? "Single invitation" : "الباقة الأساسية"}</span>
              <span className="text-xs font-bold text-[#a64257]">{isEnglish ? "No subscription" : "بدون اشتراك"}</span>
            </div>
            <h2 className="mt-5 font-display text-2xl font-bold text-[#4a2d33] sm:text-3xl">{isEnglish ? "One fully editable invitation" : item.name}</h2>
            <p className="mt-2 text-sm leading-7 text-[#806b70]">{isEnglish ? "Everything you need for one wedding or engagement invitation." : item.description}</p>
            <div className="mt-5 flex items-baseline gap-2">
              <strong className="font-display text-4xl text-[#a64257]">{item.price}</strong>
              <span className="text-sm font-bold text-[#806b70]">{isEnglish ? "EGP" : "جنيه مصري"}</span>
            </div>
            <p className="mt-1 text-xs text-[#806b70]">{isEnglish ? "One-time payment · Manual activation after receipt review" : "دفع مرة واحدة · التفعيل بعد مراجعة إيصال التحويل"}</p>
            <div className="mt-6 rounded-2xl bg-[#fff8f8] p-4">
              <p className="font-bold text-[#4a2d33]">{isEnglish ? "Included" : "الباقة بتشمل"}</p>
              {item.features.map((feature) => <p key={feature} className="mt-3 flex gap-2 text-sm leading-6 text-[#665258]"><span className="font-bold text-[#b83b50]">✓</span><span>{feature}</span></p>)}
              <div className="mt-4 border-t border-[#f0dce1] pt-3">
                {item.benefits.map((benefit) => <p key={benefit} className="mt-2 text-xs leading-6 text-[#665258]">• {benefit}</p>)}
              </div>
            </div>
            <Link to={returnTo} onClick={() => selectPackage(item.id)} className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#a64257] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#91384b]">{isEnglish ? "Choose this package" : "اختار الباقة وابدأ تصميم دعوتك"}</Link>
          </article>
        ))}
      </section>
    </main>
  )
}
