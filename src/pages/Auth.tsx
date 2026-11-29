import { useEffect, useState } from "react"
import type { Session } from "@supabase/supabase-js"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { useLanguage } from "../lib/language"
import { supabase } from "../lib/supabase"

export function Auth() {
  const { isEnglish } = useLanguage()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const returnTo = searchParams.get("return")
  const safeReturn = returnTo && returnTo.startsWith("/") && !returnTo.startsWith("//") ? returnTo : "/account"
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    document.title = isEnglish ? "Your account — Da3wety" : "حسابك — دعوتي"
  }, [isEnglish])

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      if (data.session && returnTo) navigate(safeReturn, { replace: true })
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      if (nextSession && returnTo) navigate(safeReturn, { replace: true })
    })
    return () => subscription.unsubscribe()
  }, [navigate, returnTo, safeReturn])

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
        redirectTo: `${window.location.origin}/auth?return=${encodeURIComponent(safeReturn)}`,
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
    <main id="main" dir={isEnglish ? "ltr" : "rtl"} className="relative isolate grid min-h-[78vh] place-items-center overflow-hidden bg-[linear-gradient(145deg,#fff9f7_0%,#fff1f3_48%,#fffaf4_100%)] px-4 py-12 sm:py-16">
      <div aria-hidden="true" className="pointer-events-none absolute -start-24 top-8 -z-10 h-64 w-64 rounded-full bg-[#f4d4dc]/55 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -end-20 bottom-0 -z-10 h-72 w-72 rounded-full bg-[#f4e6c9]/55 blur-3xl" />

      <section className="w-full max-w-[460px] overflow-hidden rounded-[32px] border border-white/90 bg-white/90 shadow-[0_24px_80px_rgba(91,43,57,.12)] backdrop-blur">
        <div className="px-6 pb-7 pt-9 text-center sm:px-10 sm:pt-11">
          <div className="mx-auto grid h-[76px] w-[76px] place-items-center rounded-[25px] border border-[#f3dce2] bg-[linear-gradient(145deg,#fff7f8,#fff0f2)] shadow-[0_8px_24px_rgba(184,50,80,.10)]">
            <img src="/brand/da3wety-logo.jpg" alt="دعوتي" className="h-14 w-14 rounded-2xl object-contain" />
          </div>
          <p className="mt-5 text-[10px] font-extrabold tracking-[.28em] text-[#b46b7a]">DA3WETY · YOUR SPECIAL DAY</p>
          <h1 className="mt-3 font-display text-[30px] font-bold leading-tight text-[#482a32] sm:text-[34px]">
            {isEnglish ? "Welcome back" : "أهلاً بيك في دعوتي"}
          </h1>
          <p className="mx-auto mt-3 max-w-[310px] text-sm leading-7 text-[#88747a]">
            {isEnglish ? "Sign in to manage your invitations and keep every detail in one place." : "سجّل دخولك علشان تتابع دعواتك وتدير كل تفاصيل مناسبتك بسهولة."}
          </p>
        </div>

        <div className="px-6 pb-8 sm:px-10 sm:pb-10">
          {session ? (
            <div className="rounded-2xl border border-[#f0e2e5] bg-[#fffafb] p-5 text-center">
              <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-[#f8e8ec] text-xl text-[#a64257]">✓</span>
              <p className="mt-3 text-sm font-bold text-[#482a32]">{isEnglish ? "You are signed in" : "أنت مسجّل دخول بالفعل"}</p>
              <p dir="ltr" className="mt-2 break-all text-sm text-[#88747a]">{session.user.email}</p>
              <Link to="/account" className="mt-5 flex min-h-12 items-center justify-center rounded-full bg-[#b83250] px-5 text-sm font-bold text-white shadow-[0_7px_18px_rgba(184,50,80,.2)] transition hover:bg-[#9f2944]">
                {isEnglish ? "Go to my account" : "الذهاب إلى حسابي"}
              </Link>
              <button type="button" onClick={signOut} className="mt-3 min-h-10 px-4 text-sm font-semibold text-[#9a737d] transition hover:text-[#a64257]">
                {isEnglish ? "Sign out" : "تسجيل الخروج"}
              </button>
            </div>
          ) : (
            <>
              <div className="mb-4 flex items-center gap-3">
                <span className="h-px flex-1 bg-[#f0e4e7]" />
                <span className="text-[11px] font-semibold text-[#aa9298]">{isEnglish ? "CHOOSE A SIGN-IN METHOD" : "اختار طريقة تسجيل الدخول"}</span>
                <span className="h-px flex-1 bg-[#f0e4e7]" />
              </div>

              <div className="grid gap-3">
                <button type="button" onClick={() => signInWith("google")} disabled={loading} className="group flex min-h-[54px] items-center justify-center gap-3 rounded-2xl border border-[#e9e1e3] bg-white px-5 text-sm font-bold text-[#49363b] shadow-[0_2px_8px_rgba(60,30,40,.03)] transition hover:-translate-y-0.5 hover:border-[#d8c4ca] hover:bg-[#fffdfd] hover:shadow-[0_8px_20px_rgba(60,30,40,.07)] disabled:cursor-wait disabled:opacity-60">
                  <svg viewBox="0 0 48 48" aria-hidden="true" className="h-[21px] w-[21px] shrink-0"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" transform="translate(0 4) scale(1 .83)"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.9c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.38 37.99 46.98 31.91 46.98 24.55Z"/><path fill="#FBBC05" d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.2a24 24 0 0 0 0 21.58l7.98-6.2Z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.73-6c-2.14 1.44-4.89 2.3-8.17 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.2C6.51 42.62 14.62 48 24 48Z"/></svg>
                  <span>{loading ? (isEnglish ? "Connecting…" : "جاري الاتصال…") : (isEnglish ? "Continue with Google" : "المتابعة باستخدام Google")}</span>
                </button>

                <button type="button" onClick={() => signInWith("facebook")} disabled={loading} className="group flex min-h-[54px] items-center justify-center gap-3 rounded-2xl border border-[#dce5f4] bg-white px-5 text-sm font-bold text-[#2457a6] shadow-[0_2px_8px_rgba(30,60,100,.03)] transition hover:-translate-y-0.5 hover:border-[#b9cceb] hover:bg-[#f9fbff] hover:shadow-[0_8px_20px_rgba(30,60,100,.07)] disabled:cursor-wait disabled:opacity-60">
                  <span className="grid h-[22px] w-[22px] shrink-0 place-items-center rounded-full bg-[#1877F2] text-[17px] font-black leading-none text-white">f</span>
                  <span>{loading ? (isEnglish ? "Connecting…" : "جاري الاتصال…") : (isEnglish ? "Continue with Facebook" : "المتابعة باستخدام Facebook")}</span>
                </button>
              </div>
            </>
          )}

          {error ? <p role="alert" className="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-center text-xs font-semibold leading-6 text-red-700">{error}</p> : null}

          <div className="mt-6 flex items-center justify-center gap-2 text-[11px] text-[#a18c92]">
            <span aria-hidden="true">✦</span>
            <span>{isEnglish ? "Your account, your invitations, all in one place." : "حسابك ودعواتك وكل تفاصيل مناسبتك في مكان واحد."}</span>
            <span aria-hidden="true">✦</span>
          </div>
          <Link to="/templates" className="mt-5 flex min-h-10 items-center justify-center text-sm font-bold text-[#a64257] transition hover:text-[#812c42]">
            {isEnglish ? "Explore invitations" : "تصفّح تصميمات الدعوات"}
            <span className={isEnglish ? "ms-2" : "me-2"} aria-hidden="true">←</span>
          </Link>
        </div>
      </section>
    </main>
  )
}
