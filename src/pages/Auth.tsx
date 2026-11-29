import { useEffect, useState } from "react"
import type { Session } from "@supabase/supabase-js"
import { Link } from "react-router-dom"
import { useLanguage } from "../lib/language"
import { supabase } from "../lib/supabase"

export function Auth() {
  const { isEnglish } = useLanguage()
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    document.title = isEnglish ? "Your account — Da3wety" : "حسابك — دعوتي"
  }, [isEnglish])

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
    })
    return () => subscription.unsubscribe()
  }, [])

  async function signInWith(provider: "google" | "facebook") {
    if (!supabase) {
      setError(isEnglish ? "Sign-in is not configured yet. Please try again later." : "إعداد تسجيل الدخول لسه مش مكتمل. جرّب تاني بعد شوية.")
      return
    }
    setLoading(true)
    setError("")
    const { error: signInError } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth`,
        ...(provider === "google" ? { queryParams: { prompt: "select_account" } } : {}),
      },
    })
    if (signInError) {
      setError(isEnglish ? signInError.message : "حصلت مشكلة أثناء بدء تسجيل الدخول. جرّب مرة تانية.")
      setLoading(false)
    }
  }

  async function signOut() {
    if (!supabase) return
    const { error: signOutError } = await supabase.auth.signOut()
    if (signOutError) setError(isEnglish ? signOutError.message : "تعذر تسجيل الخروج، حاول مرة تانية.")
  }

  return (
    <main id="main" dir={isEnglish ? "ltr" : "rtl"} className="min-h-[75vh] px-4 py-10 sm:py-16">
      <section className="mx-auto max-w-md overflow-hidden rounded-[30px] border border-[#f0dce1] bg-white shadow-[0_20px_70px_rgba(74,45,51,.09)]">
        <div className="bg-[linear-gradient(135deg,#fff0f3,#fffaf4)] px-6 py-8 text-center sm:px-9">
          <img src="/logo%20da3wety.jpg" alt="دعوتي" className="mx-auto h-16 w-16 rounded-2xl object-contain" />
          <p className="mt-2 text-[11px] font-extrabold tracking-[.22em] text-[#b36a78]">DA3WETY ACCOUNT</p>
          <h1 className="mt-2 font-display text-3xl text-[#4a2d33]">{isEnglish ? "Sign in to Da3wety" : "حسابك في دعوتي"}</h1>
          <p className="mt-2 text-sm leading-7 text-[#806b70]">{isEnglish ? "Sign in with Google or Facebook to access your account." : "سجّل دخولك باستخدام Google أو Facebook للوصول لحسابك."}</p>
        </div>
        <div className="grid gap-3 p-5 sm:p-8">
          {session ? (
            <>
              <p className="text-center text-sm font-bold text-[#4a2d33]">{isEnglish ? "Signed in as" : "تم تسجيل الدخول باسم"}<br /><span dir="ltr" className="mt-1 inline-block font-medium">{session.user.email}</span></p>
              <button type="button" onClick={signOut} className="flex min-h-12 items-center justify-center rounded-full border border-[#eadfe1] px-5 text-sm font-bold text-[#806b70]">{isEnglish ? "Sign out" : "تسجيل الخروج"}</button>
              <Link to="/account" className="btn-gold grid min-h-12 w-full place-items-center">{isEnglish ? "Open my orders" : "افتح طلباتي"}</Link>
            </>
          ) : (
            <>
              <button type="button" onClick={() => signInWith("google")} disabled={loading} className="flex min-h-12 items-center justify-center gap-3 rounded-full border border-[#eadfe1] bg-white px-5 text-sm font-bold text-[#4a2d33] transition hover:bg-[#fff7f8] disabled:cursor-wait disabled:opacity-60">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-white font-extrabold text-[#4285F4] shadow-sm">G</span>
                {loading ? (isEnglish ? "Connecting…" : "جاري الاتصال…") : (isEnglish ? "Continue with Google" : "المتابعة باستخدام Google")}
              </button>
              <button type="button" onClick={() => signInWith("facebook")} disabled={loading} className="flex min-h-12 items-center justify-center gap-3 rounded-full border border-[#dce5f5] bg-white px-5 text-sm font-bold text-[#2457a6] transition hover:bg-[#f5f8ff] disabled:cursor-wait disabled:opacity-60">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-[#1877F2] font-extrabold text-white">f</span>
                {loading ? (isEnglish ? "Connecting…" : "جاري الاتصال…") : (isEnglish ? "Continue with Facebook" : "المتابعة باستخدام Facebook")}
              </button>
            </>
          )}
          {error ? <p role="alert" className="text-center text-sm font-bold text-red-700">{error}</p> : null}
          <Link to="/templates" className="text-center text-sm font-bold text-[#a64257] underline underline-offset-4">{isEnglish ? "Browse invitations" : "تصفح الدعوات"}</Link>
        </div>
      </section>
    </main>
  )
}
