import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { InviteThumb } from "../components/InviteThumb"
import { IconHeart } from "../components/Icons"
import { activeTemplates, draftFor } from "../data"
import { clearDraft } from "../lib/storage"
import type { Occasion } from "../types"
import { useLanguage } from "../lib/language"

const filters = ["الكل", "فرح", "خطوبة"] as const

export function Gallery() {
  const { isEnglish } = useLanguage()
  const [filter, setFilter] = useState<(typeof filters)[number]>("الكل")
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [favorites, setFavorites] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem("da3wetna-favorites") || "[]") as string[] } catch { return [] } })
  const visible = useMemo(() => activeTemplates.filter((item) => (item.category === "فرح" || item.category === "خطوبة") && (filter === "الكل" || item.category === (filter as Occasion)) && (!favoritesOnly || favorites.includes(item.id))), [filter, favoritesOnly, favorites])

  function toggleFavorite(id: string) {
    setFavorites((current) => {
      const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
      localStorage.setItem("da3wetna-favorites", JSON.stringify(next))
      return next
    })
  }

  useEffect(() => {
    document.title = isEnglish ? "Invitation designs — Da3wety" : "تصميمات الدعوات — دعوتي | دعوات أفراح وخطوبة رقمية"
    const setMeta = (selector: string, value: string) => {
      const el = document.querySelector<HTMLMetaElement>(selector)
      const previous = el?.getAttribute("content") ?? null
      if (el) el.setAttribute("content", value)
      return () => { if (el && previous !== null) el.setAttribute("content", previous) }
    }
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    const previousCanonical = canonical?.getAttribute("href") ?? null
    if (canonical) canonical.setAttribute("href", "https://da3wety.vercel.app/templates")
    const restore = [
      setMeta('meta[name="description"]', "اختار دعوتك من تصميمات دعوتي للأفراح والخطوبة: الستارة العنابية، ظرف الماجنوليا، محارة اللؤلؤ، بوابة الجنينة، القصر الذهبي، الزمردة الإسلامية، الوردي الهادي والكحلي الملكي. دعوة فرح إلكترونية بـ300 جنيه مرة واحدة، والدفع بفودافون كاش أو إنستاباي."),
      setMeta('meta[property="og:title"]', "تصميمات الدعوات — دعوتي"),
      setMeta('meta[property="og:description"]', "اختار تصميم دعوة فرحك أو خطوبتك، خصّصه بنفسك، وشاركه مع ضيوفك برابط واحد."),
      setMeta('meta[property="og:url"]', "https://da3wety.vercel.app/templates"),
      setMeta('meta[name="twitter:title"]', "تصميمات الدعوات — دعوتي"),
      setMeta('meta[name="twitter:description"]', "اختار تصميم دعوة فرحك أو خطوبتك، خصّصه بنفسك، وشاركه مع ضيوفك برابط واحد."),
    ]
    return () => {
      restore.forEach((fn) => fn())
      if (canonical && previousCanonical !== null) canonical.setAttribute("href", previousCanonical)
    }
  }, [isEnglish])

  return (
    <main id="main" dir={isEnglish ? "ltr" : "rtl"} className="gallery-page mx-auto min-h-screen max-w-7xl px-3 pb-14 pt-5 sm:px-6 sm:pt-9 lg:px-8">
      <section className="rounded-[22px] px-4 py-4 text-center sm:py-8">
        <h1 className="font-display text-2xl text-[#4a2d33] sm:text-4xl">{isEnglish ? "Choose your invitation" : "اختار دعوتك"}</h1>
        <p className="mt-1 text-xs text-[#806b70] sm:text-sm">{isEnglish ? "300 EGP · one-time payment" : "300 جنيه · مرة واحدة بدون اشتراك"}</p>
      </section>

      <section id="designs" className="pt-3 sm:pt-6">
        <div className="flex flex-wrap justify-center gap-2" aria-label={isEnglish ? "Filter invitations" : "تصفية الدعوات"}>
          {filters.map((item) => (
            <button key={item} type="button" aria-pressed={filter === item} onClick={() => setFilter(item)}
              className={`min-h-11 rounded-full px-4 text-xs font-bold transition sm:text-sm ${filter === item ? "bg-[#4a2d33] text-white shadow-md" : "border border-[#f0dce1] bg-white text-[#806b70]"}`}>
              {item}
            </button>
          ))}
          <button type="button" onClick={() => setFavoritesOnly((value) => !value)} aria-pressed={favoritesOnly} className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-xs font-bold transition ${favoritesOnly ? "border-[#a64257] bg-[#a64257] text-white" : "border-[#f0dce1] bg-white text-[#a64257]"}`}><IconHeart className="h-4 w-4" />{isEnglish ? `Favorites (${favorites.length})` : `المفضلة (${favorites.length})`}</button>
        </div>

        <div className="mb-3 mt-3 flex items-center justify-between px-1">
          <p className="text-xs font-bold text-[#806b70]">{isEnglish ? "Tap a design to preview it" : "دوس على التصميم عشان تتفرج عليه"}</p>
          <span className="text-[11px] text-[#a18a8f]">{visible.length} {isEnglish ? "results" : "نتيجة"}</span>
        </div>

        <div className="grid grid-cols-[repeat(2,minmax(0,1fr))] items-start gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
          {visible.map((template) => (
            <article key={template.id} className="group min-w-0 overflow-hidden rounded-[18px] border border-[#f0dce1] bg-white p-2 shadow-[0_5px_22px_rgba(91,48,60,.045)] transition duration-300 hover:-translate-y-1 hover:border-[#dfb8c2] hover:shadow-[0_16px_34px_rgba(91,48,60,.10)] sm:rounded-[26px] sm:p-3">
              <div className="relative overflow-hidden rounded-[11px] bg-[#fff5f6] sm:rounded-[19px]">
                <Link to={`/preview/${template.id}`} className="block" aria-label={isEnglish ? `Preview ${template.name}` : `اتفرج على دعوة ${template.name}`}>
                <div className="gallery-design-frame"><div className="invite-frame"><InviteThumb draft={draftFor(template)} /></div></div>
                
                {template.isNew ? <span className="absolute right-2 top-2 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-extrabold text-[#a64257] shadow-sm sm:right-3 sm:top-3 sm:text-[11px]">{isEnglish ? "New" : "جديد"}</span> : null}
                </Link>
                <button type="button" onClick={() => toggleFavorite(template.id)} aria-label={favorites.includes(template.id) ? (isEnglish ? "Remove from favorites" : "إزالة من المفضلة") : (isEnglish ? "Add to favorites" : "إضافة للمفضلة")} aria-pressed={favorites.includes(template.id)} className={`absolute left-2 top-2 grid h-9 w-9 place-items-center rounded-full border border-white/80 text-xl shadow-md backdrop-blur transition active:scale-90 sm:left-3 sm:top-3 ${favorites.includes(template.id) ? "bg-[#a64257] text-white" : "bg-white/90 text-[#a64257]"}`}><IconHeart className="h-5 w-5" filled={favorites.includes(template.id)} /></button>
              </div>
              <div className="px-0.5 pb-1 pt-2 sm:px-2 sm:pt-4">
                <h3 className="truncate text-[11px] font-extrabold text-[#4a2d33] sm:text-base">{template.name}</h3>
                <p className="mt-1 text-[11px] font-extrabold text-[#a64257] sm:text-xs">{isEnglish ? "Invitation price: 300 EGP" : "سعر الدعوة: 300 جنيه"}</p>
                <p className="mt-1 line-clamp-2 min-h-8 text-[11px] leading-[1.45] text-[#90777d] sm:min-h-10 sm:text-xs sm:leading-5">{template.blurb}</p>
                <div className="mt-2 flex gap-1.5">
                  <Link to={`/preview/${template.id}`} className="flex min-h-10 flex-1 items-center justify-center rounded-xl border border-[#e8c8cf] bg-white px-1.5 text-[11px] font-extrabold text-[#4a2d33] transition hover:border-[#a64257] hover:text-[#a64257] active:scale-[.98] sm:rounded-full sm:text-sm">{isEnglish ? "Preview" : "معاينة"}</Link>
                  <Link to={`/editor/${template.id}`} onClick={clearDraft} className="flex min-h-10 flex-[1.4] items-center justify-center rounded-xl bg-[#fff0f2] px-1.5 text-[11px] font-extrabold text-[#a64257] transition hover:bg-[#a64257] hover:text-white active:scale-[.98] sm:rounded-full sm:text-sm">{isEnglish ? "Start editing" : "ابدأ التعديل"} <span className="mr-1">←</span></Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        {visible.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-dashed border-[#e8c8cf] bg-white/70 px-5 py-12 text-center">
            <IconHeart className="mx-auto h-8 w-8 text-[#c68b98]" />
            <p className="mt-3 font-bold text-[#4a2d33]">{isEnglish ? "No designs match this filter." : "مفيش تصميمات مطابقة للفلتر ده"}</p>
            <button type="button" onClick={() => { setFilter("الكل"); setFavoritesOnly(false) }} className="mt-4 rounded-full bg-[#a64257] px-5 py-3 text-sm font-bold text-white shadow-sm">{isEnglish ? "Show all designs" : "عرض كل التصميمات"}</button>
          </div>
        ) : null}
      </section>
    </main>
  )
}
