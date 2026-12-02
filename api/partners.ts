import { createHash, randomBytes } from "node:crypto"
import { authenticatedUser } from "./_lib/auth.js"
import { body, clientIp, header, limited, send, type Req, type Res } from "./_lib/http.js"
import { db, dbReady, eq } from "./_lib/db.js"

type Partner = { id:string; user_id:string; full_name:string; business_type:string; phone:string; payout_details:string; status:string; promo_code:string|null; created_at:string; approved_at:string|null }

export default async function handler(req: Req, res: Res) {
  if (!dbReady()) return send(res,503,{error:"db_unavailable"})
  try {
    if (req.method === "POST") {
      const b=body(req), action=String(b.action ?? "")
      if (action === "click") return await recordClick(req,res,String(b.code ?? ""))
      if (action !== "apply") return send(res,400,{error:"bad_action"})
      const user=await authenticatedUser(req)
      if (!user) return send(res,401,{error:"login_required"})
      if (limited(`partner-apply:${user.id}`,3,86400000)) return send(res,429,{error:"slow_down"})
      const fullName=String(b.fullName ?? "").trim()
      const businessType=String(b.businessType ?? "").trim()
      const phone=String(b.phone ?? "").trim()
      const payoutDetails=String(b.payoutDetails ?? "").trim()
      if(fullName.length<2||fullName.length>100||businessType.length<2||businessType.length>80||!/^[-+() .0-9]{8,24}$/.test(phone)||payoutDetails.length<4||payoutDetails.length>200)
        return send(res,400,{error:"invalid_application"})
      const existing=await db<Partner[]>(`partners?user_id=${eq(user.id)}&select=id,status`)
      if(existing.length) return send(res,409,{error:"application_exists",status:existing[0].status})
      const rows=await db<Partner[]>("partners",{method:"POST",body:{user_id:user.id,full_name:fullName,business_type:businessType,phone,payout_details:payoutDetails}})
      return send(res,201,{ok:true,status:rows[0]?.status ?? "pending"})
    }
    if(req.method==="GET") {
      const user=await authenticatedUser(req)
      if(!user) return send(res,401,{error:"login_required"})
      const rows=await db<Partner[]>(`partners?user_id=${eq(user.id)}&select=*`)
      if(!rows.length) return send(res,200,{partner:null})
      const partner=rows[0]
      const [clicks,orders,commissions]=await Promise.all([
        db<Array<{id:number;clicked_at:string}>>(`partner_clicks?partner_id=eq.${partner.id}&select=id,clicked_at&order=clicked_at.desc&limit=5000`),
        db<Array<{id:string;status:string;amount:number;created_at:string;discount_amount:number;ref_no:string|null}>>(`orders?partner_id=eq.${partner.id}&select=id,status,amount,created_at,discount_amount,ref_no&order=created_at.desc&limit=500`),
        db<Array<{id:string;order_id:string;commission_amount:number;status:string;earned_at:string;paid_at:string|null}>>(`partner_commissions?partner_id=eq.${partner.id}&select=id,order_id,commission_amount,status,earned_at,paid_at&order=earned_at.desc&limit=500`)
      ])
      return send(res,200,{partner:{id:partner.id,name:partner.full_name,status:partner.status,code:partner.promo_code,createdAt:partner.created_at,approvedAt:partner.approved_at,referralUrl:partner.promo_code?`${(process.env.PUBLIC_SITE_URL??"https://da3wety.vercel.app").replace(/\/$/,"")}/?ref=${encodeURIComponent(partner.promo_code)}`:null},stats:{clicks:clicks.length,orders:orders.length,conversions:commissions.length,earned:commissions.filter(c=>c.status==="earned").reduce((n,c)=>n+c.commission_amount,0),paid:commissions.filter(c=>c.status==="paid").reduce((n,c)=>n+c.commission_amount,0)},orders,commissions})
    }
    return send(res,405,{error:"method"})
  } catch(error) { console.error("partners",error); return send(res,500,{error:"server"}) }
}

async function recordClick(req:Req,res:Res,code:string) {
  if(!/^[A-Z0-9]{5,20}$/.test(code)) return send(res,400,{error:"bad_code"})
  if(limited(`partner-click:${clientIp(req)}`,60,3600000)) return send(res,429,{error:"slow_down"})
  const rows=await db<Partner[]>(`partners?promo_code=${eq(code)}&status=eq.approved&select=id`)
  if(!rows.length) return send(res,404,{error:"code_not_found"})
  const ua=header(req,"user-agent").slice(0,300)
  const secret=process.env.PARTNER_HASH_SECRET ?? process.env.ADMIN_KEY ?? "da3wety-partner-click"
  const visitorHash=createHash("sha256").update(`${clientIp(req)}|${ua}|${secret}`).digest("hex")
  const since=new Date(Date.now()-24*3600000).toISOString()
  const prior=await db<Array<{id:number}>>(`partner_clicks?partner_id=eq.${rows[0].id}&visitor_hash=eq.${visitorHash}&clicked_at=gte.${encodeURIComponent(since)}&select=id&limit=1`)
  if(!prior.length) await db("partner_clicks",{method:"POST",body:{partner_id:rows[0].id,visitor_hash:visitorHash}})
  return send(res,200,{ok:true,recorded:!prior.length})
}
