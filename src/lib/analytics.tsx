import { Analytics, type BeforeSendEvent } from "@vercel/analytics/react"

/** صفحات فيها مفاتيح أو بيانات خاصة: مابنسجلهاش خالص. */
const PRIVATE = /^\/(admin|dashboard|guests|account|pay-result)(\/|$)/

/** بنشيل كود الدعوة واسم الضيف وأي حاجة خاصة من اللينك قبل ما يتبعت للإحصائيات. */
export function cleanEvent(event: BeforeSendEvent): BeforeSendEvent | null {
  const url = new URL(event.url)
  if (PRIVATE.test(url.pathname)) return null
  url.pathname = url.pathname.replace(/^\/(i|done)\/[^/]+/, "/$1/hidden")
  for (const key of [...url.searchParams.keys()]) if (!key.startsWith("utm_")) url.searchParams.delete(key)
  url.hash = ""
  return { ...event, url: url.toString() }
}

export function SiteAnalytics() {
  return <Analytics beforeSend={cleanEvent} />
}
