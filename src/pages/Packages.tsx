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
      <section className="da3-packages-hero border-b border-[#f0dce1] bg-[radial-gradient(ellipse_at_top,white_0%,#fff5f6_70%)] px-4 py-8 text-center sm:py-14 md:py-20">
        <p className="inline-flex rounded-full border border-[#f0dce1] bg-white px-3 py-1 text-[11px] font-bold text-[#b83b50] sm:text-sm">{isEnglish ? "DA3WETY PACKAGES" : "باقات دعوتي"}</p>
        <h1 className="mt-2.5 font-display text-[27px] leading-tight text-[#4a2d33] sm:mt-3 sm:text-4xl md:text-6xl">{isEnglish ? "Choose the right package for your celebration" : "اختار الباقة المناسبة لفرحتك"}</h1>
        <p className="mx-auto mt-2 max-w-xl text-xs leading-6 text-[#806b70] sm:mt-4 sm:text-base sm:leading-8">{isEnglish ? "Everything you need to share your invitation beautifully and easily." : "كل اللي تحتاجه عشان تبعت دعوتك بشكل مميز وسهل."}</p>
      </section>
      <section className="mx-auto max-w-6xl px-3 py-5 sm:px-4 sm:py-12 md:py-16">
        <div className="mx-auto mb-4 max-w-3xl rounded-2xl border border-[#f0dce1] bg-white/90 px-4 py-3 text-center shadow-[0_6px_20px_rgba(91,48,60,.04)] sm:mb-7 sm:rounded-3xl sm:px-6 sm:py-4">
          <p className="text-xs font-extrabold text-[#a64257] sm:text-sm">{isEnglish ? "Simple and clear" : "اختيارك بسيط وواضح"}</p>
          <p className="mt-1 text-[11px] leading-6 text-[#806b70] sm:text-sm">{isEnglish ? "Choose the package that fits the number of invitations you need, then continue designing." : "اختار الباقة اللي تناسب عدد الدعوات اللي محتاجها، وبعدها كمل تصميمك."}</p>
        </div>
        <div className="mx-auto grid max-w-md items-stretch gap-2.5 sm:max-w-none sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {packages.map((item) => {
            const featured = item.id === "plus"
            const benefits = isEnglish ? ["Each invitation has its own details", "Valid until one week after the last event", "Events must be within the next 3 months"] : item.id === "single" ? ["الدعوة صالحة لحد أسبوع بعد الفرح", "الطلب متاح لو الفرح خلال 3 شهور", "تقدر تعدّل بحرية قبل إرسال طلب التفعيل"] : ["كل دعوة مستقلة بتفاصيلها", "الباقة صالحة لحد أسبوع بعد آخر فرح فيها", "كل دعوة لازم فرحها يكون خلال 3 شهور وقت إضافتها"]
            return (
              <article key={item.id} className={"da3-package-card relative flex flex-col overflow-hidden rounded-2xl border bg-white p-3 shadow-[0_5px_18px_rgba(91,48,60,0.045)] sm:rounded-[26px] sm:p-5 " + (featured ? "border-[#d9a3ae] ring-1 ring-[#f4e2e6] sm:shadow-[0_10px_28px_rgba(166,66,87,0.08)]" : "border-[#f0dce1]")}>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#fff0f2] px-2.5 py-1 text-[11px] font-extrabold text-[#a64257] sm:px-3 sm:py-1.5 sm:text-xs">{isEnglish ? (item.id === "plus" ? "Most popular" : item.id === "premium" ? "Best value" : item.id === "basic" ? "Good choice" : "Flexible") : (item.label || "باقة مرنة")}</span>
                  {featured ? <span className="rounded-full bg-[#a64257] px-2.5 py-1 text-[11px] font-bold text-white">{isEnglish ? "Featured" : "الأكثر تميزًا"}</span> : null}
                </div>
                <div className="mt-2 flex items-center justify-between gap-3 sm:mt-4 sm:block">
                  <div className="min-w-0">
                    <h2 className="text-base font-extrabold text-[#4a2d33] sm:text-xl">{isEnglish ? (item.id === "single" ? "Single invitation" : item.id === "basic" ? "Basic package" : item.id === "plus" ? "Advanced package" : "Professional package") : item.name}</h2>
                    <p className="mt-0.5 text-[11px] leading-4 text-[#806b70] sm:mt-2 sm:text-sm sm:leading-6">{isEnglish ? (item.id === "single" ? "One occasion — one fully editable invitation." : item.id === "basic" ? "For multiple occasions or versions." : item.id === "plus" ? "More flexibility for all your occasions." : "For families and multiple celebrations.") : item.description}</p>
                  </div>

                </div>
                <div className="mt-2 flex items-baseline gap-2 sm:mt-3">
                  <span className="font-display text-2xl font-bold text-[#a64257] sm:text-3xl">{item.price} <span className="font-sans text-xs font-bold">{isEnglish ? "EGP" : "ج.م"}</span></span>
                  {item.oldPrice ? <span className="text-xs text-[#a99599] line-through">{item.oldPrice} {isEnglish ? "EGP" : "ج.م"}</span> : null}
                  {"discount" in item ? <span className="rounded-full bg-[#fff0f2] px-2 py-1 text-[11px] font-bold text-[#a64257]">{item.discount}</span> : null}
                </div>
                <p className="mt-1 text-[11px] text-[#806b70]">{isEnglish ? "One-time payment — no subscription" : "دفعة واحدة — بدون اشتراك"}</p>
                <div className="mt-2.5 flex items-center justify-start rounded-xl bg-[#fff7f8] px-3 py-2 sm:mt-4 sm:rounded-2xl sm:p-4">
                  <div>
                    <p className="text-xs font-extrabold text-[#4a2d33] sm:text-base">{item.quantity} {isEnglish ? (item.quantity === 1 ? "invitation" : "different invitations") : (item.quantity === 1 ? "دعوة" : "دعوات مختلفة")}</p>
                    <p className="mt-0.5 text-[11px] text-[#806b70] sm:mt-1 sm:text-xs">{isEnglish ? "Share with unlimited guests" : "تبعتها لعدد لا نهائي من الناس"}</p>
                  </div>

                </div>
                <details className="group mt-2.5 rounded-xl border border-[#f3e4e8] px-3 py-2 sm:hidden">
                  <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-bold text-[#a64257] [&::-webkit-details-marker]:hidden">
                    <span>{isEnglish ? "Package details" : "تفاصيل ومميزات الباقة"}</span><span className="text-base transition-transform group-open:rotate-180">⌄</span>
                  </summary>
                  <div className="mt-2 border-t border-[#f3e4e8] pt-2">
                    <p className="text-[11px] font-bold text-[#4a2d33]">{isEnglish ? "Package features" : "مميزات الباقة"}</p>
                    {(isEnglish ? (item.id === "single" ? ["10+ Arabic and English fonts", "Optional couple photo", "Choose your music", "RSVP, location and countdown"] : item.id === "basic" ? ["Create 4 different invitations", "A separate link and image for each invitation"] : item.id === "plus" ? ["Create 9 different invitations", "Customize each invitation independently"] : ["Create 50 different invitations", "A unique link and image for every invitation"]) : item.features).map((feature) => <p key={feature} className="mt-1 flex gap-2 text-[11px] leading-5 text-[#665258]"><span className="text-[#b83b50]">✓</span><span>{feature}</span></p>)}
                    {benefits.map((benefit) => <p key={benefit} className="mt-1 text-[11px] leading-5 text-[#665258]">• {benefit}</p>)}
                  </div>
                </details>
                <div className="mt-4 hidden flex-1 rounded-2xl border border-[#faedf0] bg-[#fff9fa] p-4 sm:block">
                  <p className="text-sm font-bold text-[#4a2d33]">مميزات الباقة</p>
                  {item.features.map((feature) => <p key={feature} className="mt-2 flex gap-2 text-sm leading-6 text-[#665258]"><span className="text-[#b83b50]">✓</span><span>{feature}</span></p>)}
                  <div className="mt-4 border-t border-[#f0dce1] pt-3">{benefits.map((benefit) => <p key={benefit} className="mt-2 text-sm font-semibold text-[#665258]">• {benefit}</p>)}</div>
                </div>
                <p className="mt-2 text-center text-[11px] leading-4 text-[#806b70] sm:mt-3 sm:text-xs sm:leading-5">{isEnglish ? "Activation after manual payment receipt review" : "التفعيل بعد مراجعة إيصال التحويل يدويًا"}</p>
                <Link to={returnTo} onClick={() => selectPackage(item.id)} className={"mt-2 inline-flex min-h-10 items-center justify-center rounded-full px-4 py-2 text-xs font-bold transition active:scale-[0.98] sm:mt-4 sm:min-h-11 sm:py-3 sm:text-sm " + (featured ? "bg-[#a64257] text-white hover:bg-[#91384b]" : "border border-[#e8c8cf] bg-white text-[#a64257] hover:bg-[#fff0f2]")}>{isEnglish ? "Choose package" : "اختار الباقة"}</Link>
              </article>
            )
          })}
        </div>
      </section>
    </main>
  )
}
