import { randomBytes } from "node:crypto"
import { db, dbReady, eq, type InviteRow, type OrderRow } from "./_lib/db.js"
import { expiresAt } from "./_lib/expiry.js"
import { body, clientIp, header, limited, safeEqual, send, type Req, type Res } from "./_lib/http.js"

/** لوحة الإدارة: متابعة الطلبات والتحقق اليدوي من التحويلات. */
export default async function handler(req: Req, res: Res) {
  if (!dbReady()) return send(res, 503, { error: "db_unavailable" })
  const key = process.env.ADMIN_KEY ?? ""
  if (limited(`admin:${clientIp(req)}`, 60, 600_000)) return send(res, 429, { error: "slow_down" })
  if (key.length < 6 || !safeEqual(header(req, "x-admin-key"), key)) return send(res, 401, { error: "unauthorized" })
  try {
    if (req.method === "GET") {
      const orders = await db<OrderRow[]>("orders?select=*&order=created_at.desc&limit=200")
      const ids = orders.map((o) => o.id)
      const invites = ids.length ? await db<InviteRow[]>(`invites?order_id=in.(${ids.join(",")})&select=id,order_id,draft,revoked_at`) : []
      const [partners, commissions, payouts] = await Promise.all([
        db<Array<Record<string, unknown>>>("partners?select=*&order=created_at.desc&limit=500"),
        db<Array<Record<string, unknown>>>("partner_commissions?select=*&order=earned_at.desc&limit=1000"),
        db<Array<Record<string, unknown>>>("partner_payouts?select=*&order=created_at.desc&limit=500"),
      ])
      return send(res, 200, {
        partners, commissions, payouts,
        // Hide orders with no remaining invitations from the admin invitation list.
        orders: orders.map((o) => ({
          id: o.id, ownerToken: o.owner_token, packageId: o.package_id, quantity: o.quantity,
          amount: o.amount, method: o.method, status: o.status, refNo: o.ref_no,
          partnerId: o.partner_id ?? null, referralCode: o.referral_code ?? null, discountAmount: o.discount_amount ?? 0,
          createdAt: o.created_at, paidAt: o.paid_at, expiresAt: o.expires_at,
          invites: invites.filter((i) => i.order_id === o.id).map((i) => ({ id: i.id, draft: i.draft, revokedAt: (i as InviteRow & { revoked_at?: string | null }).revoked_at ?? null })),
        })).filter((o) => o.invites.length > 0),
      })
    }
    if (req.method === "POST") {
      const b = body(req)
      const id = String(b.orderId ?? "")
      const action = String(b.action ?? "")
      if (action === "approve_partner" || action === "reject_partner") {
        const partnerId = String(b.partnerId ?? "")
        if (!/^[0-9a-f-]{36}$/i.test(partnerId)) return send(res,400,{error:"bad_partner_id"})
        const current = await db<Array<{id:string;status:string}>>(`partners?id=eq.${partnerId}&select=id,status`)
        if (!current.length || current[0].status !== "pending") return send(res,409,{error:"partner_not_pending"})
        const promoCode = action === "approve_partner" ? `DA3${randomBytes(4).toString("hex").toUpperCase()}` : null
        const updated = await db<Array<{id:string;status:string;promo_code:string|null}>>(`partners?id=eq.${partnerId}&status=eq.pending`,{
          method:"PATCH",body:action==="approve_partner"?{status:"approved",promo_code:promoCode,approved_at:new Date().toISOString(),updated_at:new Date().toISOString()}:{status:"rejected",updated_at:new Date().toISOString()}
        })
        return updated.length ? send(res,200,{ok:true,partner:updated[0]}) : send(res,409,{error:"partner_changed"})
      }
      if (action === "payout_partner") {
        const partnerId=String(b.partnerId??""), reference=String(b.reference??"").trim(), notes=String(b.notes??"").trim()
        const commissionIds=Array.isArray(b.commissionIds)?b.commissionIds.filter((v):v is string=>typeof v==="string"&&/^[0-9a-f-]{36}$/i.test(v)):[]
        if(!/^[0-9a-f-]{36}$/i.test(partnerId)||reference.length<2||reference.length>120||commissionIds.length===0||commissionIds.length>200) return send(res,400,{error:"bad_payout"})
        const rows=await db<Array<{payout_id:string}>>("rpc/create_partner_payout",{method:"POST",body:{p_partner_id:partnerId,p_commission_ids:commissionIds,p_reference:reference,p_notes:notes||null,p_admin:"admin"}})
        return send(res,200,{ok:true,payoutId:rows[0]?.payout_id})
      }
      if (!["approve", "verify", "reject", "revoke_invite", "restore_invite", "delete_invite"].includes(action) || !id) return send(res, 400, { error: "bad_request" })
      if (action === "delete_invite") {
        const inviteId = String(b.inviteId ?? "")
        if (!/^[a-z0-9]{6,12}$/.test(inviteId)) return send(res, 400, { error: "bad_invite_id" })
        const owned = await db<Array<{ id: string }>>(`invites?id=${eq(inviteId)}&order_id=${eq(id)}&select=id`)
        if (!owned.length) return send(res, 404, { error: "invite_not_found" })
        await db(`invites?id=${eq(inviteId)}&order_id=${eq(id)}`, { method: "DELETE", prefer: "return=minimal" })
        return send(res, 200, { ok: true, deleted: true })
      }
      if (action === "revoke_invite" || action === "restore_invite") {
        const inviteId = String(b.inviteId ?? "")
        if (!/^[a-z0-9]{6,12}$/.test(inviteId)) return send(res, 400, { error: "bad_invite_id" })
        const rows = await db<InviteRow[]>(`invites?id=${eq(inviteId)}&select=id,revoked_at`, {
          method: "PATCH",
          body: { revoked_at: action === "revoke_invite" ? new Date().toISOString() : null },
        })
        if (!rows.length) return send(res, 404, { error: "invite_not_found" })
        return send(res, 200, { ok: true, revoked: action === "revoke_invite" })
      }
      const current = await db<OrderRow[]>(`orders?id=${eq(id)}&select=id,status,ref_no`)
      if (!current.length) return send(res, 404, { error: "not_found" })
      const order = current[0]
      const now = new Date().toISOString()
      if (action === "approve") {
        if (order.status !== "pending") return send(res, 409, { error: "not_pending" })
        const drafts = await db<InviteRow[]>(`invites?order_id=${eq(id)}&select=draft`)
        const paidAt = new Date()
        const rows = await db<Array<{verified:boolean}>>("rpc/verify_da3wety_order_payment", {
          method:"POST",
          body:{p_order_id:id,p_expires_at:expiresAt(paidAt,drafts.map((i)=>(i.draft as {date?:unknown}|null)?.date))}
        })
        return rows[0]?.verified ? send(res,200,{ok:true,status:"paid",verified:true}) : send(res,409,{error:"order_changed"})
      }
      if (action === "verify") {
        if (order.status !== "paid" || order.ref_no !== "customer-confirmed") return send(res, 409, { error: "not_unverified" })
        const rows = await db<Array<{verified:boolean}>>("rpc/verify_da3wety_order_payment", {
          method:"POST",body:{p_order_id:id,p_expires_at:null}
        })
        return rows[0]?.verified ? send(res,200,{ok:true,status:"paid",verified:true}) : send(res,409,{error:"order_changed"})
      }
      // Pending orders can be rejected; self-attested orders can also be revoked if no transfer arrived.
      if (order.status !== "pending" && !(order.status === "paid" && order.ref_no === "customer-confirmed")) {
        return send(res, 409, { error: "order_not_rejectable" })
      }
      const condition = order.status === "pending" ? "status=eq.pending" : "status=eq.paid&ref_no=eq.customer-confirmed"
      const rows = await db<OrderRow[]>(`orders?id=${eq(id)}&${condition}`, {
        method: "PATCH", body: { status: "rejected", expires_at: now },
      })
      return rows.length ? send(res, 200, { ok: true, status: "rejected" }) : send(res, 409, { error: "order_changed" })
    }
    return send(res, 405, { error: "method" })
  } catch (error) {
    console.error("admin", error)
    return send(res, 500, { error: "server" })
  }
}
