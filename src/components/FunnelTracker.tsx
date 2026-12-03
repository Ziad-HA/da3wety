import { useEffect } from "react"
import { useLocation } from "react-router-dom"
import { track } from "../lib/siteApi"

/** عدّاد خطوات العميل. صفحات الضيوف والإدارة مش بتتعد. */
export function FunnelTracker() {
  const { pathname } = useLocation()
  useEffect(() => {
    if (/^\/(i|admin|done|dashboard|guests|account|auth|pay-result)(\/|$)/.test(pathname)) return

    // Count a browser/device once for the lifetime of its local first-party storage.
    // Other funnel steps remain event counters.
    if (pathname === "/" || !pathname.startsWith("/i/")) {
      try {
        if (localStorage.getItem("da3wety-site-visitor-counted") === "1") return
        localStorage.setItem("da3wety-site-visitor-counted", "1")
      } catch {
        // If storage is unavailable, continue with best-effort counting.
      }
    }

    track("visit")
    if (pathname.startsWith("/preview/")) track("preview")
    if (pathname.startsWith("/editor/")) track("editor")
    if (pathname === "/checkout") track("checkout")
  }, [pathname])
  return null
}
