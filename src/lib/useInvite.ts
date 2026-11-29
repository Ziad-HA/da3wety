import { useEffect, useState } from "react"
import type { InviteDraft } from "../types"
import { fetchInvite } from "./api"

export type InviteState =
  | { status: "loading" }
  | { status: "missing" }
  | { status: "pending" }
  | { status: "expired" }
  | { status: "ready"; draft: InviteDraft; inviteId: string | null }

/** كل دعوة جديدة لازم تكون مسجلة في قاعدة البيانات ومفعّلة بعد الدفع. */
export function useInvite(code: string): InviteState {
  const [state, setState] = useState<InviteState>(() => /^[a-z0-9]{6,12}$/.test(code) ? { status: "loading" } : { status: "missing" })

  useEffect(() => {
    if (!/^[a-z0-9]{6,12}$/.test(code)) { setState({ status: "missing" }); return }
    let cancelled = false
    setState({ status: "loading" })
    fetchInvite(code).then((r) => {
      if (cancelled) return
      if (r.ok && r.data.status === "ready" && r.data.draft) setState({ status: "ready", draft: r.data.draft, inviteId: r.data.inviteId ?? code })
      else if (r.ok && r.data.status === "pending") setState({ status: "pending" })
      else if (r.ok && r.data.status === "expired") setState({ status: "expired" })
      else setState({ status: "missing" })
    })
    return () => { cancelled = true }
  }, [code])

  return state
}
