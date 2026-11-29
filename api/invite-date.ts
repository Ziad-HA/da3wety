import { db, dbReady, eq, type InviteRow, type OrderRow } from "./_lib/db.js"
import { expiresAt } from "./_lib/expiry.js"
import { body, clientIp, limited, send, type Req, type Res } from "./_lib/http.js"

export default async function handler(req: Req,res: Res) {
  if(req.method!=="POST") return send(res,405,{error:"method"})
  if(!dbReady()) return send(res,503,{error:"db_unavailable"})
  if(limited(`date:${clientIp(req)}`,20,3600_000)) return send(res,429,{error:"slow_down"})
  const b=body(req), token=String(b.ownerToken??""), id=String(b.inviteId??""), date=String(b.date??"")
  if(token.length<20||!/^[a-z0-9]{6,12}$/.test(id)||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(date)) return send(res,400,{error:"bad_request"})
  const day=new Date(`${date}T00:00:00.000Z`)
  if(Number.isNaN(day.getTime())||day.toISOString().slice(0,10)!==date||day.getTime()<Date.now()-86400000) return send(res,400,{error:"invalid_date"})
  const orders=await db<OrderRow[]>(`orders?owner_token=${eq(token)}&select=*`)
  const order=orders[0]
  if(!order) return send(res,404,{error:"not_found"})
  if(order.status!=="paid"||!order.expires_at||Date.parse(order.expires_at)<=Date.now()) return send(res,410,{error:"inactive_order"})
  const invites=await db<InviteRow[]>(`invites?id=${eq(id)}&order_id=${eq(order.id)}&select=*`)
  const invite=invites[0]
  if(!invite) return send(res,404,{error:"invite_not_found"})
  const current=invite.draft as Record<string,unknown>
  const updated={...current,date}
  await db(`invites?id=${eq(id)}&order_id=${eq(order.id)}`,{method:"PATCH",body:{draft:updated},prefer:"return=minimal"})
  const all=await db<InviteRow[]>(`invites?order_id=${eq(order.id)}&select=draft`)
  const nextExpiry=expiresAt(new Date(order.paid_at??order.created_at),all.map(x=>(x.draft as {date?:unknown}).date))
  await db(`orders?id=${eq(order.id)}`,{method:"PATCH",body:{expires_at:nextExpiry},prefer:"return=minimal"})
  return send(res,200,{ok:true,date,expiresAt:nextExpiry})
}
