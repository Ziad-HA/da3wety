import type { CSSProperties } from "react"
import type { InviteDraft } from "../types"

const provinces: Record<string, [number, number]> = {
  "القاهرة":[58,48],"القاهره":[58,48],"cairo":[58,48],"الجيزة":[55,52],"الجيزه":[55,52],"giza":[55,52],
  "الإسكندرية":[35,22],"الاسكندرية":[35,22],"اسكندرية":[35,22],"alexandria":[35,22],
  "مطروح":[16,30],"مرسى مطروح":[16,30],"matrouh":[16,30],"البحيرة":[37,34],"beheira":[37,34],
  "كفر الشيخ":[47,28],"الغربية":[54,34],"طنطا":[54,34],"المنوفية":[57,38],"الدقهلية":[65,30],
  "الشرقية":[68,42],"دمياط":[72,24],"بورسعيد":[78,28],"الإسماعيلية":[73,43],"السويس":[80,47],
  "الفيوم":[51,61],"بني سويف":[57,68],"المنيا":[54,78],"أسيوط":[59,89],"اسيوط":[59,89],
  "سوهاج":[63,99],"قنا":[68,110],"الأقصر":[72,119],"اسوان":[76,137],"أسوان":[76,137],
  "البحر الأحمر":[85,82],"الغردقة":[84,66],"hurghada":[84,66],"شرم الشيخ":[94,68],"sharm el sheikh":[94,68],
  "الوادي الجديد":[31,99],"جنوب سيناء":[91,51],"شمال سيناء":[89,31]
}
function provincePoint(city: string): [number, number] {
  const normalized = city.trim().toLowerCase()
  const match = Object.entries(provinces).find(([name]) => normalized.includes(name.toLowerCase()))
  return match?.[1] || [58,48]
}
export function VenueMap({ draft }: { draft: InviteDraft }) {
  const hasCoordinates = typeof draft.venueLat === "number" && typeof draft.venueLng === "number"
  const [x,y] = provincePoint(draft.city || "")
  const palette: CSSProperties = { "--venue-ink":"var(--add-ink, var(--paper-ink, #633c47))", "--venue-accent":"var(--add-gold, var(--gold, #b88b58))" } as CSSProperties
  const bbox = hasCoordinates ? [draft.venueLng! - 0.012, draft.venueLat! - 0.008, draft.venueLng! + 0.012, draft.venueLat! + 0.008].join("%2C") : ""
  return (
    <section className="venue-map-card" style={palette}>
      <p className="venue-map-title">موقع فرحتنا في مصر</p>
      <div className="venue-egypt-map" role="img" aria-label={draft.city ? `خريطة مصر وموقع المناسبة في محافظة ${draft.city}` : "خريطة مصر"}>
        <svg viewBox="0 0 100 150" aria-hidden="true">
          <defs><linearGradient id="egyptLand" x1="0" y1="0" x2="1" y2="1"><stop stopColor="var(--venue-accent)" stopOpacity=".22"/><stop offset="1" stopColor="var(--venue-accent)" stopOpacity=".08"/></linearGradient></defs>
          <path d="M28 8 L42 5 57 9 68 17 76 26 84 27 91 38 88 48 96 60 91 73 84 79 82 94 77 110 73 126 68 143 58 146 52 132 48 116 43 99 38 83 33 68 27 54 22 39 18 27Z" fill="url(#egyptLand)" stroke="var(--venue-accent)" strokeWidth="1.3" strokeLinejoin="round"/>
          <path d="M18 27L42 30 58 31 77 26M27 54L53 51 88 48M38 83L68 79 84 79M48 116L73 110" fill="none" stroke="var(--venue-accent)" strokeOpacity=".28" strokeWidth=".6" strokeDasharray="1.5 2"/>
          <path d="M28 8L42 5 57 9 68 17 76 26 84 27 91 38" fill="none" stroke="var(--venue-accent)" strokeWidth="1.2"/>
          <g transform={`translate(${x} ${y})`}>
            <circle r="5.2" fill="var(--venue-accent)" opacity=".18"/><path d="M0 -8C-2 -12 -8 -9 -6 -4C-4 0 0 4 0 4S4 0 6 -4C8 -9 2 -12 0 -8Z" fill="var(--venue-accent)" stroke="white" strokeWidth=".8"/><circle cy="-5" r="1.5" fill="white"/>
          </g>
        </svg>
        <div className="venue-egypt-label"><span>مصر</span><strong>{draft.city || "المحافظة"}</strong><small>❀ موقع فرحتكم</small></div>
      </div>
      <p className="venue-map-address">{draft.venueAddress || [draft.venue, draft.city].filter(Boolean).join(" — ")}</p>
      {hasCoordinates ? <iframe title="خريطة مكان المناسبة" src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${draft.venueLat}%2C${draft.venueLng}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="venue-detail-map" /> : null}
      <p className="venue-map-credit">❀ موقع المناسبة محدد على خريطة مصر</p>
      {hasCoordinates ? <p className="venue-map-attribution">© OpenStreetMap contributors</p> : null}
    </section>
  )
}
