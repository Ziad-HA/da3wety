import { header, type Req } from "./http.js"

export type AuthUser = { id: string; email?: string | null }

/** Verify the caller's Supabase access token server-side before using its user id. */
export async function authenticatedUser(req: Req): Promise<AuthUser | null> {
  const authorization = header(req, "authorization")
  const url = (process.env.SUPABASE_URL ?? "").replace(/\/+$/, "")
  const key = process.env.SUPABASE_ANON_KEY ?? process.env.VITE_SUPABASE_ANON_KEY ?? ""
  if (!authorization.startsWith("Bearer ") || !url || !key) return null

  try {
    const response = await fetch(`${url}/auth/v1/user`, {
      headers: { apikey: key, Authorization: authorization },
      signal: AbortSignal.timeout(5000),
    })
    if (!response.ok) return null
    const user = await response.json() as { id?: unknown; email?: unknown }
    if (typeof user.id !== "string" || !/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(user.id)) return null
    return { id: user.id, email: typeof user.email === "string" ? user.email : null }
  } catch {
    return null
  }
}
