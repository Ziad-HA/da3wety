import { Link } from "react-router-dom"

/** علامة آخر دعوة الضيف: اللي عجبته الدعوة يعرف يطلب زيها. */
export function MadeWith({ en = false }: { en?: boolean }) {
  return (
    <footer className="made-with" dir={en ? "ltr" : "rtl"}>
      <span>{en ? "Made with Da3wety ♡" : "الدعوة دي معمولة على دعوتي ♡"}</span>
      <Link to="/templates?utm_source=invite">{en ? "Create your invitation" : "اعمل دعوتك"}</Link>
    </footer>
  )
}
