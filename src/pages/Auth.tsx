import { useEffect } from "react"
import { Link } from "react-router-dom"
import { useLanguage } from "../lib/language"

export function Auth() {
  const { isEnglish } = useLanguage()
  useEffect(() => { document.title = isEnglish ? "Your account — Da3wety" : "حسابك — دعوتي" }, [isEnglish])

  return (
    <main id="main" dir={isEnglish ? "ltr" : "rtl"} className="min-h-[75vh" px-4 py-10 sm:py-16">
      <section className="mx-auto max-w-md overflow-hidden rounded-[30px] border border-[#f0dce1] bg-white shadow-[0_20px_70px_rgba(74,45,51,.09)]">
        <div className="bg-[linear-gradient(135deg,#fff0f3,#fffaf4)] px-6 py-8 text-center sm:px-9">
          <span className="text-4xl text-[#b83b50]">♡</span>
          <p className="mt-2 text-[11px] font-extrabold tracking-[.22em] text-[#b36a78]">DA3WETY ACCOUNT</p>
          <h1 className="mt-2 font-display text-3xl text-[#4a2d33]">{isEnglish ? "Sign in to Da3wety" : "حسابك في دعوتي"}</h1>
          <p className="mt-2 text-sm leading-7 text-[#806b70]">{isEnglish ? "Account sign-in is being prepared. You can still create invitations and manage your order using your private dashboard link." : "تسجيل الحسابات بيتجهّز حاليًا. تقدر لسه تعمل دعوتك وتتابع طلبك من خلال لينك لوحة الطلب الخاص بيك."}</p>
        </div>
        <div className="grid gap-3 p-5 sm:p-8">
          <button type="button" disabled className="flex min-h-12 items-center justify-center gap-3 rounded-full border border-[#eadfe1] bg-[#faf8f7] px-5 text-sm font-bold text-[#806b70] opacity-80"><span className="grid h-6 w-6 place-items-center rounded-full bg-white font-extrabold text-[#4285F4] shadow-sm">G</span>{isEnglish ? "Continue with Google — coming soon" : "المتابعة باستخدام Google — قريبًا"}</button>
          <Link to="/account" className="btn-gold grid min-h-12 w-full place-items-center">{isEnglish ? "Open my orders" : "افتح طلباتي"}</Link>
          <Link to="/templates" className="text-center text-sm font-bold text-[#a64257] underline underline-offset-4">{isEnglish ? "Browse invitations" : "تصفح الدعوات"}</Link>
        </div>
      </section>
    </main>
  )
}
