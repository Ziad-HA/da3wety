import { join } from "node:path"
import { Resvg } from "@resvg/resvg-js"

/** رسم النصوص العربي على صور الواتساب وفيديو الستوري. */
export const asset = (...parts: string[]) => join(process.cwd(), ...parts)
export const esc = (s: string) => s.replace(/[\u0000-\u001F\u007F]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

export function arabicDate(value: string, weekday = false): string {
  const day = new Date(`${value}T00:00:00Z`)
  return value && !Number.isNaN(day.getTime())
    ? new Intl.DateTimeFormat("ar-EG", { weekday: weekday ? "long" : undefined, day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(day)
    : ""
}

export function text(x: number, y: number, size: number, value: string, { fill = "#fff3dc", font = "Amiri", stroke = 6 } = {}): string {
  return `<text x="${x}" y="${y}" direction="rtl" text-anchor="middle" font-family="${font}" font-weight="700" font-size="${size}" fill="${fill}" stroke="#1d0a0c" stroke-opacity="0.55" stroke-width="${stroke}" paint-order="stroke">${esc(value)}</text>`
}

/** الأسامي: القصيرة في سطر واحد، والطويلة في سطرين بخط أصغر على قد العرض. */
export function names(groom: string, bride: string, width: number, y: number, max: number) {
  const a = String(groom).slice(0, 40).trim()
  const b = String(bride).slice(0, 40).trim()
  const lines = a.length + b.length <= 18 ? [`${a} و ${b}`] : [a, `و ${b}`]
  const size = Math.round(Math.min(lines.length === 1 ? max : max * 0.78, (width * 1.52) / Math.max(...lines.map((l) => l.length))))
  const svg = lines.map((line, i) => text(width / 2, y + i * size * 1.18, size, line, { fill: "#f8dfa6", font: "Aref Ruqaa, Amiri" })).join("")
  return { svg, bottom: y + (lines.length - 1) * size * 1.18 }
}

export function render(svg: string) {
  return new Resvg(svg, {
    font: { fontFiles: [asset("api", "_fonts", "ArefRuqaa-Bold.ttf"), asset("api", "_fonts", "Amiri-Bold.ttf")], loadSystemFonts: false, defaultFontFamily: "Amiri" },
  }).render()
}
