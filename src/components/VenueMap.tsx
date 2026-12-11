import type { CSSProperties } from "react"
import type { InviteDraft } from "../types"

// [خط الطول، خط العرض]
const provinces: Record<string, [number, number]> = {
  "القاهرة":[31.24,30.05],"القاهره":[31.24,30.05],"cairo":[31.24,30.05],"الجيزة":[31.13,29.9],"الجيزه":[31.13,29.9],"giza":[31.13,29.9],
  "الإسكندرية":[29.92,31.2],"الاسكندرية":[29.92,31.2],"اسكندرية":[29.92,31.2],"alexandria":[29.92,31.2],
  "مطروح":[27.24,31.3],"matrouh":[27.24,31.3],"البحيرة":[30.47,31.03],"beheira":[30.47,31.03],
  "كفر الشيخ":[30.94,31.11],"الغربية":[31,30.79],"طنطا":[31,30.79],"المنوفية":[31.01,30.55],"الدقهلية":[31.38,31.04],
  "الشرقية":[31.5,30.59],"دمياط":[31.81,31.42],"بورسعيد":[32.3,31.26],"الإسماعيلية":[32.27,30.6],"السويس":[32.55,29.97],
  "الفيوم":[30.84,29.31],"بني سويف":[31.1,29.07],"المنيا":[30.75,28.1],"أسيوط":[31.18,27.18],"اسيوط":[31.18,27.18],
  "سوهاج":[31.7,26.56],"قنا":[32.72,26.16],"الأقصر":[32.64,25.69],"اسوان":[32.9,24.09],"أسوان":[32.9,24.09],
  "البحر الأحمر":[34.5,25.8],"الغردقة":[33.81,27.26],"hurghada":[33.81,27.26],"شرم الشيخ":[34.33,27.92],"sharm el sheikh":[34.33,27.92],
  "الوادي الجديد":[30.55,25.45],"جنوب سيناء":[33.8,28.6],"شمال سيناء":[33.8,30.9]
}
const project = ([lon, lat]: [number, number]) => [(lon - 24.4) * 8, (32 - lat) * 9] as const
const line = (points: [number, number][]) => points.map((point, i) => `${i ? "L" : "M"}${project(point).map((n) => n.toFixed(1)).join(" ")}`).join("")
const border = line([[25,31.65],[27.2,31.35],[29,30.85],[30,31.3],[31,31.6],[31.9,31.5],[32.3,31.3],[33.1,31.1],[34.22,31.32],[34.9,29.5],[34.45,28],[34.25,27.73],[33.6,28.25],[32.65,29.95],[32.35,29.6],[32.65,29],[33.55,27.9],[33.85,27.1],[34.25,26.1],[34.95,25.1],[35.55,23.95],[36.9,22],[25,22],[25,29.2],[24.7,30.1]]) + "Z"
const nile = line([[31.6,22.05],[32.9,24.09],[32.64,25.69],[32.72,26.16],[31.7,26.56],[31.18,27.18],[30.75,28.1],[31.1,29.07],[31.24,30.05],[30.4,31.45]]) + line([[31.24,30.05],[31.81,31.5]])
function provincePoint(city: string): [number, number] {
  const normalized = city.trim().toLowerCase()
  const match = Object.entries(provinces).find(([name]) => normalized.includes(name.toLowerCase()))
  return match?.[1] || provinces["القاهرة"]
}
export function VenueMap({ draft }: { draft: InviteDraft }) {
  const hasCoordinates = typeof draft.venueLat === "number" && typeof draft.venueLng === "number"
  const [x,y] = project(hasCoordinates ? [draft.venueLng!, draft.venueLat!] : provincePoint(draft.city || ""))
  const palette: CSSProperties = { "--venue-ink":"var(--add-ink, var(--paper-ink, #633c47))", "--venue-accent":"var(--add-gold, var(--gold, #b88b58))" } as CSSProperties
  const bbox = hasCoordinates ? [draft.venueLng! - 0.012, draft.venueLat! - 0.008, draft.venueLng! + 0.012, draft.venueLat! + 0.008].join("%2C") : ""
  return (
    <section className="venue-map-card" style={palette}>
      <p className="venue-map-title">موقع فرحتنا في مصر</p>
      <div className="venue-egypt-map" role="img" aria-label={draft.city ? `خريطة مصر وموقع المناسبة في محافظة ${draft.city}` : "خريطة مصر"}>
        <svg viewBox="-1 -9 104 102" aria-hidden="true">
          <path d={border} fill="var(--venue-accent)" fillOpacity=".16" stroke="var(--venue-accent)" strokeWidth="1.1" strokeLinejoin="round"/>
          <path d={nile} fill="none" stroke="var(--venue-accent)" strokeOpacity=".55" strokeWidth=".8" strokeLinejoin="round"/>
          <g transform={`translate(${x} ${y})`}>
            <circle className="venue-pulse" r="5.2" fill="var(--venue-accent)" opacity=".22"/><path d="M0 0C-2 -4 -6 -6 -6 -9.5C-6 -13 -2 -14 0 -11C2 -14 6 -13 6 -9.5C6 -6 2 -4 0 0Z" fill="var(--venue-accent)" stroke="white" strokeWidth=".8"/>
          </g>
        </svg>
      </div>
      <p className="venue-map-address">{draft.venueAddress || [draft.venue, draft.city].filter(Boolean).join(" — ")}</p>
      {hasCoordinates ? <iframe title="خريطة مكان المناسبة" src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${draft.venueLat}%2C${draft.venueLng}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="venue-detail-map" /> : null}
      <p className="venue-map-credit">❀ موقع المناسبة محدد على خريطة مصر</p>
      {hasCoordinates ? <p className="venue-map-attribution">© OpenStreetMap contributors</p> : null}
    </section>
  )
}
