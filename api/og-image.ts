import { readFileSync } from "node:fs"
import { join } from "node:path"
import { Resvg } from "@resvg/resvg-js"
import jpeg from "jpeg-js"
import { COUPLE, metaFor, type Meta } from "./_lib/invite-meta.js"
import { param, type Req, type Res } from "./_lib/http.js"

const SIZE = 1080
const asset = (...parts: string[]) => join(process.cwd(), "api", ...parts)
const esc = (s: string) => s.replace(/[\u0000-\u001F\u007F]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

function arabicDate(value: string): string {
  const day = new Date(`${value}T00:00:00Z`)
  return value && !Number.isNaN(day.getTime())
    ? new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(day)
    : ""
}

function render(meta: Meta): Buffer {
  const groom = String(meta.groom).slice(0, 40).trim()
  const bride = String(meta.bride).slice(0, 40).trim()
  const length = groom.length + bride.length
  // الأسامي القصيرة في سطر واحد، والطويلة في سطرين
  const lines = length <= 18 ? [`${groom} و ${bride}`] : [groom, `و ${bride}`]
  const longest = Math.max(...lines.map((l) => l.length))
  const size = Math.round(Math.min(lines.length === 1 ? 124 : 96, 1650 / longest))
  const first = lines.length === 1 ? 232 : 190
  const date = arabicDate(String(meta.date ?? ""))
  const text = (y: number, fontSize: number, fill: string, value: string, font = "Aref Ruqaa, Amiri") =>
    `<text x="540" y="${y}" direction="rtl" text-anchor="middle" font-family="${font}" font-weight="700" font-size="${fontSize}" fill="${fill}" stroke="#1d0a0c" stroke-opacity="0.55" stroke-width="6" paint-order="stroke">${esc(value)}</text>`
  const photo = readFileSync(asset("_og", `${meta.templateId}.jpg`)).toString("base64")
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}">
<defs><linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14070a" stop-opacity="0.82"/><stop offset="0.65" stop-color="#14070a" stop-opacity="0.45"/><stop offset="1" stop-color="#14070a" stop-opacity="0"/></linearGradient></defs>
<image width="${SIZE}" height="${SIZE}" xlink:href="data:image/jpeg;base64,${photo}"/>
<rect width="${SIZE}" height="440" fill="url(#shade)"/>
${text(82, 44, "#fff3dc", "دعوة فرح")}
${lines.map((line, i) => text(first + i * size * 1.18, size, "#f8dfa6", line)).join("")}
${date ? text(first + (lines.length - 1) * size * 1.18 + 96, 46, "#fff3dc", date, "Amiri") : ""}
</svg>`
  const image = new Resvg(svg, {
    font: { fontFiles: [asset("_fonts", "ArefRuqaa-Bold.ttf"), asset("_fonts", "Amiri-Bold.ttf")], loadSystemFonts: false, defaultFontFamily: "Amiri" },
  }).render()
  // JPEG عشان الحجم يفضل صغير وواتساب يعرض الصورة
  return jpeg.encode({ data: image.pixels, width: image.width, height: image.height }, 82).data
}

/** صورة معاينة الواتساب: العروسين من فيديو القالب وعليهم الأسامي والتاريخ.
 *  ?code=<كود دعوة متفعلة>  أو  ?demo=<اسم القالب> بأسامي تجريبية ثابتة. */
export default async function handler(req: Req, res: Res) {
  const demo = param(req, "demo")
  const meta = demo
    ? { groom: "محمد", bride: "ليلى", templateId: demo, date: "2027-01-15", venue: "" }
    : await metaFor(param(req, "code"))
  if (!meta || !COUPLE.has(meta.templateId)) {
    res.setHeader("Location", "/og/da3wety.jpg")
    res.status(302).send("")
    return
  }
  try {
    const data = render(meta)
    res.setHeader("Content-Type", "image/jpeg")
    res.setHeader("X-Robots-Tag", "noindex")
    res.setHeader("Cache-Control", "public, max-age=3600, s-maxage=86400")
    res.status(200).send(data as unknown as string)
  } catch (error) {
    console.error("og-image", error)
    res.setHeader("Location", `/og/${meta.templateId}-couple.jpg`)
    res.status(302).send("")
  }
}
