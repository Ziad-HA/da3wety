import { useEffect } from "react"
import { useLocation } from "react-router-dom"

export function ReferralTracker() {
  const location = useLocation()
  useEffect(() => {
    const code = new URLSearchParams(location.search).get("ref")?.trim().toUpperCase()
    if (!code || !/^[A-Z0-9]{5,20}$/.test(code)) return
    try { localStorage.setItem("da3wety-referral-code", code); localStorage.setItem("da3wety-referral-code-at", String(Date.now())) } catch { /* storage may be unavailable */ }
    void fetch("/api/site", {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({type:"partner_click",code}),
      keepalive:true,
    }).catch(()=>{})
  },[location.search])
  return null
}
