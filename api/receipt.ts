import { randomUUID } from "node:crypto"
import { db, dbReady, eq, type OrderRow } from "./_lib/db.js"
import { body, clientIp, limited, send, type Req, type Res } from "./_lib/http.js"

const BUCKET = "payment-receipts"
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "application/pdf": "pdf" }
const base = () => (process.env.SUPABASE_URL ?? "").replace(/\/+$/, "")
const key = () => process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_KEY ?? ""
function headers() { const k=key(); return { apikey:k, "Content-Type":"application/json", ...(k.startsWith("sb_secret_")?{}:{Authorization:`Bearer ${k}`}) } }

export default async function handler(req: Req, res: Res) {
  if (req.method !== "POST") return send(res,405,{error:"method"})
  if (!dbReady()) return send(res,503,{error:"storage_unavailable"})
  if (limited(`receipt:${clientIp(req)}`,6,3600_000)) return send(res,429,{error:"slow_down"})
  const b=body(req), token=String(b.ownerToken??""), mime=String(b.contentType??"").toLowerCase(), size=Number(b.size)
  if (token.length<20 || !TYPES[mime] || !Number.isFinite(size) || size<=0 || size>5*1024*1024) return send(res,400,{error:"invalid_file"})
  const orders=await db<OrderRow[]>(`orders?owner_token=${eq(token)}&select=id,status`)
  const order=orders[0]
  if(!order) return send(res,404,{error:"not_found"})
  if(order.status!=="pending") return send(res,409,{error:"order_not_pending"})
  const path=`${order.id}/${randomUUID()}.${TYPES[mime]}`
  try {
    const signed=await fetch(`${base()}/storage/v1/object/upload/sign/${BUCKET}/${path}`,{method:"POST",headers:headers(),body:JSON.stringify({})})
    const data=await signed.json().catch(()=>({})) as {url?:string;signedURL?:string;message?:string}
    const signedPath=data.url??data.signedURL
    if(!signed.ok||!signedPath) { console.error("receipt-sign",signed.status,data.message); return send(res,502,{error:"sign_failed"}) }
    const uploadUrl=/^https?:\/\//i.test(signedPath)?signedPath:`${base()}/storage/v1${signedPath.startsWith("/")?"":"/"}${signedPath}`
    await db(`orders?id=${eq(order.id)}`,{method:"PATCH",body:{payment_receipt_path:path},prefer:"return=minimal"})
    return send(res,200,{uploadUrl})
  } catch(error) { console.error("receipt",error); return send(res,502,{error:"upload_failed"}) }
}
