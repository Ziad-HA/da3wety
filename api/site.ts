import { createHash } from "node:crypto"
import { authenticatedUser } from "./_lib/auth.js"
import { db, dbReady, eq, type OrderRow } from "./_lib/db.js"
import { body, clientIp, header, limited, param, safeEqual, send, type Req, type Res } from "./_lib/http.js"

/** آراء العملاء + عدّاد خطوات الزوار (من غير أي بيانات شخصية في العدّاد). */
const STEPS = ["visit", "preview", "editor", "checkout", "order"]
type ReviewRow = { id: number; order_id: string; name: string; body: string; rating: number; approved: boolean; created_at: string }
type PartnerRow = { id:string; user_id:string; full_name:string; business_type:string; phone:string; payout_details:string; status:string; promo_code:string|null; created_at:string; approved_at:string|null }

const clean = (value: unknown, max: number) =>
  // eslint-disable-next-line no-control-regex
  typeof value === "string" ? value.replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, "").trim().slice(0, max) : ""

function isAdmin(req: Req) {
  const key = process.env.ADMIN_KEY ?? ""
  return key.length >= 6 && safeEqual(header(req, "x-admin-key"), key)
}

export default async function handler(req: Req, res: Res) {
  if (!dbReady()) return send(res, 503, { error: "db_unavailable" })
  try {
    if (req.method === "GET") {
      if (param(req, "partner")) return await partnerDashboard(req,res)
      if (param(req, "admin")) {
        if (limited(`site-admin:${clientIp(req)}`, 60, 600_000)) return send(res, 429, { error: "slow_down" })
        if (!isAdmin(req)) return send(res, 401, { error: "unauthorized" })
        const since = new Date(Date.now() - 29 * 86400_000).toISOString().slice(0, 10)
        const [funnel, reviews] = await Promise.all([
          db<{ day: string; step: string; hits: number }[]>(`funnel_daily?day=gte.${since}&select=day,step,hits&limit=1000`),
          db<ReviewRow[]>("reviews?select=*&order=created_at.desc&limit=100"),
        ])
        return send(res, 200, { funnel, reviews })
      }
      const rows = await db<ReviewRow[]>("reviews?approved=eq.true&select=id,name,body,rating&order=created_at.desc&limit=12")
      res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300")
      return res.status(200).json({ reviews: rows.map((r) => ({ id: r.id, name: r.name, body: r.body, rating: r.rating })) })
    }
    if (req.method !== "POST") return send(res, 405, { error: "method" })

    const b = body(req)
    if (b.type === "partner_apply") return await applyPartner(req,res,b)
    if (b.type === "partner_click") return await recordPartnerClick(req,res,String(b.code ?? ""))
    const ip = clientIp(req)

    if (b.type === "step") {
      const step = String(b.step ?? "")
      if (!STEPS.includes(step)) return send(res, 400, { error: "bad_request" })
      if (limited(`step:${ip}`, 60, 3600_000)) return send(res, 429, { error: "slow_down" })
      await db("rpc/bump_step", { method: "POST", body: { p_step: step } })
      return send(res, 200, { ok: true })
    }

    if (b.type === "review") {
      if (limited(`review:${ip}`, 6, 3600_000)) return send(res, 429, { error: "slow_down" })
      const token = String(b.token ?? "")
      const name = clean(b.name, 40)
      const text = clean(b.body, 400)
      const rating = Number(b.rating)
      if (token.length < 20 || name.length < 2 || text.length < 5 || !Number.isInteger(rating) || rating < 1 || rating > 5) return send(res, 400, { error: "bad_request" })
      // رأي واحد لكل طلب، ومن صاحب طلب حقيقي بس
      const orders = await db<OrderRow[]>(`orders?owner_token=${eq(token)}&select=id,status`)
      if (orders[0]?.status !== "paid") return send(res, 403, { error: "not_customer" })
      // أي تعديل على الرأي بيرجعه للمراجعة
      await db("reviews?on_conflict=order_id", { method: "POST", body: { order_id: orders[0].id, name, body: text, rating, approved: false }, prefer: "resolution=merge-duplicates,return=minimal" })
      return send(res, 201, { ok: true })
    }

    if (b.type === "moderate") {
      if (limited(`site-admin:${ip}`, 60, 600_000)) return send(res, 429, { error: "slow_down" })
      if (!isAdmin(req)) return send(res, 401, { error: "unauthorized" })
      const id = Number(b.id)
      const action = String(b.action ?? "")
      if (!Number.isInteger(id) || !["approve", "hide", "delete"].includes(action)) return send(res, 400, { error: "bad_request" })
      if (action === "delete") await db(`reviews?id=eq.${id}`, { method: "DELETE", prefer: "return=minimal" })
      else await db(`reviews?id=eq.${id}`, { method: "PATCH", body: { approved: action === "approve" }, prefer: "return=minimal" })
      return send(res, 200, { ok: true })
    }
    return send(res, 400, { error: "bad_request" })
  } catch (error) {
    console.error("site", error)
    return send(res, 500, { error: "server" })
  }
}


async function partnerDashboard(req:Req,res:Res) {
  const user=await authenticatedUser(req)
  if(!user)return send(res,401,{error:"login_required"})
  const rows=await db<PartnerRow[]>(\`partners?user_id=\${eq(user.id)}&select=*\`)
  if(!rows.length)return send(res,200,{partner:null})
  const partner=rows[0]
  const [clicks,orders,commissions]=await Promise.all([
    db<Array<{id:number;clicked_at:string}>>(\`partner_clicks?partner_id=eq.\${partner.id}&select=id,clicked_at&order=clicked_at.desc&limit=5000\`),
    db<Array<{id:string;status:string;amount:number;created_at:string;discount_amount:number;ref_no:string|null}>>(\`orders?partner_id=eq.\${partner.id}&select=id,status,amount,created_at,discount_amount,ref_no&order=created_at.desc&limit=500\`),
    db<Array<{id:string;order_id:string;commission_amount:number;status:string;earned_at:string;paid_at:string|null}>>(\`partner_commissions?partner_id=eq.\${partner.id}&select=id,order_id,commission_amount,status,earned_at,paid_at&order=earned_at.desc&limit=500\`)
  ])
  return send(res,200,{partner:{id:partner.id,name:partner.full_name,status:partner.status,code:partner.promo_code,createdAt:partner.created_at,approvedAt:partner.approved_at,referralUrl:partner.promo_code?\${(process.env.PUBLIC_SITE_URL??"https://da3wety.vercel.app").replace(/\\/$/,"")}/?ref=\${encodeURIComponent(partner.promo_code)}:null},stats:{clicks:clicks.length,orders:orders.length,conversions:commissions.length,earned:commissions.filter(c=>c.status==="earned").reduce((n,c)=>n+c.commission_amount,0),paid:commissions.filter(c=>c.status==="paid").reduce((n,c)=>n+c.commission_amount,0)},orders,commissions})
}

async function applyPartner(req:Req,res:Res,b:Record<string,unknown>) {
  const user=await authenticatedUser(req)
  if(!user)return send(res,401,{error:"login_required"})
  if(limited(\`partner-apply:\${user.id}\`,3,86400000))return send(res,429,{error:"slow_down"})
  const fullName=String(b.fullName??"").trim(),businessType=String(b.businessType??"").trim()
  const phone=String(b.phone??"").trim(),payoutDetails=String(b.payoutDetails??"").trim()
  if(fullName.length<2||fullName.length>100||businessType.length<2||businessType.length>80||!/^[-+() .0-9]{8,24}$/.test(phone)||payoutDetails.length<4||payoutDetails.length>200)
    return send(res,400,{error:"invalid_application"})
  const existing=await db<PartnerRow[]>(\`partners?user_id=\${eq(user.id)}&select=id,status\`)
  if(existing.length)return send(res,409,{error:"application_exists",status:existing[0].status})
  const rows=await db<PartnerRow[]>("partners",{method:"POST",body:{user_id:user.id,full_name:fullName,business_type:businessType,phone,payout_details:payoutDetails}})
  return send(res,201,{ok:true,status:rows[0]?.status??"pending"})
}

async function recordPartnerClick(req:Req,res:Res,code:string) {
  if(!/^[A-Z0-9]{5,20}$/.test(code))return send(res,400,{error:"bad_code"})
  const ip=clientIp(req)
  if(limited(\`partner-click:\${ip}\`,60,3600000))return send(res,429,{error:"slow_down"})
  const rows=await db<PartnerRow[]>(\`partners?promo_code=\${eq(code)}&status=eq.approved&select=id\`)
  if(!rows.length)return send(res,404,{error:"code_not_found"})
  const ua=header(req,"user-agent").slice(0,300)
  const secret=process.env.PARTNER_HASH_SECRET??process.env.ADMIN_KEY??""
  const visitorHash=createHash("sha256").update(\`\${ip}|\${ua}|\${secret}\`).digest("hex")
  const since=new Date(Date.now()-24*3600000).toISOString()
  const prior=await db<Array<{id:number}>>(\`partner_clicks?partner_id=eq.\${rows[0].id}&visitor_hash=eq.\${visitorHash}&clicked_at=gte.\${encodeURIComponent(since)}&select=id&limit=1\`)
  if(!prior.length)await db("partner_clicks",{method:"POST",body:{partner_id:rows[0].id,visitor_hash:visitorHash}})
  return send(res,200,{ok:true,recorded:!prior.length})
}
