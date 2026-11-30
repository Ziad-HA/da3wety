import { db, dbReady, eq, type InviteRow, type OrderRow } from "./_lib/db.js"
import { param, type Req, type Res } from "./_lib/http.js"

const TEMPLATES = new Set(["arch", "burgundy-velvet", "calla", "da3wety", "deco", "envelope", "garden", "garden-gate", "henna", "ink", "lace", "magnolia-ivory", "marble", "moon", "night", "nikah", "pearl", "pearl-shell", "seal", "silk", "strip"])
/** القوالب اللي ليها فيديو عرسان: صورة الواتساب من الفيديو نفسه (مربعة). غيّر الاسم لو غيرت الصورة عشان واتساب بيحتفظ بالقديمة. */
const COUPLE = new Set(["burgundy-velvet", "pearl-shell", "garden-gate"])
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

type Meta = { groom: string; bride: string; templateId: string; date: string; venue: string }

async function metaFor(code: string): Promise<Meta | null> {
  try {
    if (/^[a-z0-9]{6,12}$/.test(code) && dbReady()) {
      const invites = await db<InviteRow[]>(`invites?id=${eq(code)}&select=*`)
      const invite = invites[0]
      if (!invite) return null
      const orders = await db<OrderRow[]>(`orders?id=${eq(invite.order_id)}&select=status,expires_at`)
      if (orders[0]?.status !== "paid" || !orders[0].expires_at || Date.parse(orders[0].expires_at) <= Date.now()) return null
      return invite.draft as Meta
    }
    return null
  } catch {
    return null
  }
}

/** بيرجّع index.html بنفس محتواه + وسوم المعاينة (og) الخاصة بالدعوة، عشان واتساب يبيّن شكل حلو. */
export default async function handler(req: Req, res: Res) {
  const code = param(req, "code").slice(0, 2000)
  // Use the configured canonical host, never a request Host header (prevents host-header SSRF/injection).
  const origin = "https://da3wety.vercel.app"
  let html = ""
  try {
    const r = await fetch(`${origin}/index.html`)
    html = await r.text()
  } catch { /* نكمل بصفحة بسيطة */ }
  if (!html.includes("</head>")) {
    res.setHeader("Location", "/")
    res.status(302).send("")
    return
  }
  const m = await metaFor(code)
  const names = m ? `${String(m.groom).slice(0, 40)} و${String(m.bride).slice(0, 40)}` : ""
  const id = m?.templateId
  const tpl = id && TEMPLATES.has(id) ? id : "da3wety"
  const couple = COUPLE.has(tpl)
  const title = names ? `دعوة زفاف ${names}` : "دعوة زفاف"
  const desc = names
    ? `${names} بيدعوكم لحضور فرحهم${m?.venue ? ` في ${String(m.venue).slice(0, 60)}` : ""}. افتح الدعوة وشاركنا الفرحة ♡`
    : "افتح الدعوة وشاركنا الفرحة ♡"
  const tags = [
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(desc)}" />`,
    `<meta property="og:image" content="${origin}/og/${tpl}${couple ? "-couple" : ""}.jpg" />`,
    `<meta property="og:image:width" content="${couple ? 1080 : 1200}" />`,
    `<meta property="og:image:height" content="${couple ? 1080 : 630}" />`,
    `<meta property="og:url" content="${esc(`${origin}/i/${code}`)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ].join("\n    ")
  html = html
    .replace(/\s*<meta\s+(?:property="og:|name="twitter:)[^>]*>/g, "")
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta\s+name="description"[\s\S]*?\/>/, `<meta name="description" content="${esc(desc)}" />`)
    .replace("</head>", `    ${tags}\n  </head>`)
  res.setHeader("Content-Type", "text/html; charset=utf-8")
  res.setHeader("X-Robots-Tag", "noindex, nofollow")
  res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=600")
  res.status(200).send(html)
}
