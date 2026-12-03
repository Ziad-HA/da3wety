import { useEffect } from "react"
import { useLocation } from "react-router-dom"
import { track } from "../lib/siteApi"

/** عدّاد خطوات العميل. صفحات الضيوف والإدارة مش بتتعد. */
export function FunnelTracker() {
  const { pathname } = useLocation()
  useEffect(() => {
    if (/^\/(i|admin|done|dashboard|guests|account|auth|pay-result)(\/|$)/.test(pathname)) return

    let countVisit = true
    try {
      countVisit = localStorage.getItem("da3wety-site-visitor-counted") !== "1"
      if (countVisit) localStorage.setItem("da3wety-site-visitor-counted", "1")
    } catch {
      // If storage is unavailable, continue with best-effort counting.
    }

    if (countVisit) track("visit")
    if (pathname.startsWith("/preview/")) track("preview")
    if (pathname.startsWith("/editor/")) track("editor")
    if (pathname === "/checkout") track("checkout")
  }, [pathname])
  return null
}
