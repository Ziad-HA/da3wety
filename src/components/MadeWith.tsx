import { Link } from "react-router-dom"

/** علامة آخر دعوة الضيف: اللي عجبته الدعوة يعرف يطلب زيها. */
export function MadeWith({ en = false }: { en?: boolean }) {
  return (
    <footer className="made-with" dir={en ? "ltr" : "rtl"}>
      <span>{en ? "Made with Da3wety ♡" : "الدعوة دي معمولة على دعوتي ♡"}</span>
      <Link to="/templates?utm_source=invite">{en ? "Create your invitation" : "اعمل دعوتك"}</Link>
      <span className="made-with-social">
        <a href="https://www.tiktok.com/@da3wety" target="_blank" rel="noreferrer" aria-label="TikTok">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M16.6 3c.3 2.3 1.7 3.9 4 4.1v3.1c-1.4.1-2.7-.3-4-1.1v6.1c0 3.2-2.4 5.8-5.7 5.8A5.7 5.7 0 0 1 5.2 15.3c0-3.3 2.7-5.9 6-5.7v3.2c-1.5-.3-2.9.8-2.9 2.4 0 1.4 1.1 2.5 2.5 2.5 1.5 0 2.6-1.1 2.6-2.6V3h3.2Z" /></svg>
        </a>
        <a href="https://www.instagram.com/da3wetyy/" target="_blank" rel="noreferrer" aria-label="Instagram">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>
        </a>
      </span>
    </footer>
  )
}
