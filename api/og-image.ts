import { readFileSync } from "node:fs"
import jpeg from "jpeg-js"
import { arabicDate, asset, names, render, text } from "./_lib/art.js"
import { COUPLE, metaFor, type Meta } from "./_lib/invite-meta.js"
import { param, type Req, type Res } from "./_lib/http.js"

/** 1200×630 (مقاس انستا وفيسبوك). المربع اللي في النص (630) فيه كل المهم، عشان التطبيقات اللي بتقص مربع. */
function draw(meta: Meta): Buffer {
  const couple = names(meta.groom, meta.bride, 1080, 232, 124)
  const date = arabicDate(String(meta.date ?? ""))
  const photo = (file: string) => `data:image/jpeg;base64,${readFileSync(asset("api", "_og", file)).toString("base64")}`
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="630" viewBox="0 0 1200 630">
<defs><linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14070a" stop-opacity="0.82"/><stop offset="0.65" stop-color="#14070a" stop-opacity="0.45"/><stop offset="1" stop-color="#14070a" stop-opacity="0"/></linearGradient></defs>
<image width="1200" height="630" xlink:href="${photo(`${meta.templateId}-wide.jpg`)}"/>
<g transform="translate(285 0) scale(${630 / 1080})">
<image width="1080" height="1080" xlink:href="${photo(`${meta.templateId}.jpg`)}"/>
<rect width="1080" height="440" fill="url(#shade)"/>
${text(540, 82, 44, "دعوة فرح", { font: "Aref Ruqaa, Amiri" })}
${couple.svg}
${date ? text(540, couple.bottom + 96, 46, date) : ""}
</g>
</svg>`
  const image = render(svg)
  // JPEG عشان الحجم يفضل صغير وواتساب يعرض الصورة
  return jpeg.encode({ data: image.pixels, width: image.width, height: image.height }, 84).data
}

/** صورة معاينة اللينك: العروسين من فيديو القالب وعليهم الأسامي والتاريخ.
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
    const data = draw(meta)
    res.setHeader("Content-Type", "image/jpeg")
    res.setHeader("X-Robots-Tag", "noindex")
    res.setHeader("Cache-Control", "public, max-age=3600, s-maxage=86400")
    res.status(200).send(data as unknown as string)
  } catch (error) {
    console.error("og-image", error)
    res.setHeader("Location", "/og/da3wety.jpg")
    res.status(302).send("")
  }
}
