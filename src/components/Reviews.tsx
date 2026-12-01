import { useEffect, useState } from "react"
import { fetchReviews, reviewShots, type Review } from "../lib/siteApi"
import { useLanguage } from "../lib/language"

/** آراء حقيقية بس (بعد موافقة الإدارة). القسم بيختفي لو مفيش. */
export function Reviews() {
  const { isEnglish } = useLanguage()
  const [reviews, setReviews] = useState<Review[]>([])
  useEffect(() => { void fetchReviews().then(setReviews) }, [])
  if (!reviews.length && !reviewShots.length) return null
  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:py-20" aria-labelledby="reviews-title">
      <h2 id="reviews-title" className="text-center font-display text-3xl text-[#422b32] sm:text-5xl">{isEnglish ? "What our couples say" : "قالوا عن دعوتي"}</h2>
      {reviews.length ? (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.map((r) => (
            <li key={r.id} className="rounded-[24px] border border-[#f0dce1] bg-white p-5">
              <p className="text-lg tracking-widest text-[#c8932f]" aria-label={`${r.rating} / 5`}>{"★".repeat(r.rating)}<span className="text-[#e6d8c4]">{"★".repeat(5 - r.rating)}</span></p>
              <p className="mt-2 break-words text-sm leading-8 text-[#4a2d33]">{r.body}</p>
              <p className="mt-3 text-sm font-bold text-[#a94e62]">{r.name}</p>
            </li>
          ))}
        </ul>
      ) : null}
      {reviewShots.length ? (
        <div className="mt-8 flex snap-x gap-4 overflow-x-auto pb-3">
          {reviewShots.map((src, i) => <img key={src} src={src} loading="lazy" alt={isEnglish ? `Customer message ${i + 1}` : `رسالة من عميل ${i + 1}`} className="max-h-[460px] w-[260px] shrink-0 snap-center rounded-2xl border border-[#f0dce1] bg-white object-contain" />)}
        </div>
      ) : null}
    </section>
  )
}
