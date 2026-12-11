import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react"
import { Link, useParams } from "react-router-dom"
import { StoryActions } from "../components/StoryActions"
import { AmbientRomance } from "../components/AmbientRomance"
import { AfterWeddingRibbon, FloralFrame, InviteMotion } from "../components/InviteMotion"
import { MadeWith } from "../components/MadeWith"
import { VenueMap } from "../components/VenueMap"
import { PhotoMoments } from "../components/PhotoMoments"
import { PalaceInvite, palaceIntro } from "../components/PalaceInvite"
import { Invitation } from "../components/Invitation"
import { getTemplate } from "../data"
import { isLight } from "../lib/color"
import { mapLink } from "../lib/maps"
import { CurtainOpening, VideoOpening, curtainThemes } from "../components/Curtain"
import { CurtainInvite } from "../components/CurtainInvite"
import { EstateOpening } from "../components/EstateOpening"
import { RealisticEnvelopeOpening } from "../components/RealisticEnvelopeOpening"
import { GardenInvite } from "../components/GardenInvite"
import { RomanticPetals } from "../components/RomanticPetals"
import { InviteScrollFX } from "../components/InviteScrollFX"
import { SiteInvite } from "../components/SiteInvite"
import { ChateauInvite } from "../components/ChateauInvite"
import { RoyalBlueInvite } from "../components/RoyalBlueInvite"
import { StripInvite } from "../components/StripInvite"
import { RsvpForm } from "../components/RsvpForm"
import { InviteAdditions, InviteClosingSections, InviteParents } from "../components/InviteAdditions"
import { useInvite } from "../lib/useInvite"
import type { InviteDraft } from "../types"

export function InviteView() {
  const { code = "" } = useParams()
  const state = useInvite(code)
  const guestName = new URLSearchParams(window.location.search).get("to")?.slice(0, 60) ?? ""

  useEffect(() => { if (state.status !== "ready") document.title = "دعوة" }, [state.status])

  if (state.status === "loading") {
    return <main className="grid min-h-dvh place-items-center bg-cream px-4 text-center"><p className="font-display text-2xl text-[#a64257]" role="status">بنجهّز الدعوة…</p></main>
  }
  if (state.status === "pending") {
    return (
      <main className="grid min-h-dvh place-items-center bg-cream px-4 text-center">
        <div className="max-w-sm"><span className="text-4xl text-[#c6a15b]">✦</span><h1 className="mt-3 font-display text-3xl">الدعوة لسه مفعّلتش</h1><p className="mt-3 leading-8 text-[#806b70]">الدعوة هتفتح للضيوف أول ما يتأكد الدفع. جرّب تاني بعد شوية.</p></div>
      </main>
    )
  }
  if (state.status === "expired") {
    return (
      <main className="grid min-h-dvh place-items-center bg-cream px-4 text-center">
        <div className="max-w-sm">
          <h1 className="font-display text-3xl">انتهت صلاحية الدعوة</h1>
          <p className="mt-3 leading-8 text-[#806b70]">مدة تشغيل اللينك ده خلصت. تواصل مع صاحب الدعوة لو محتاج تفاصيل محدثة.</p>
        </div>
      </main>
    )
  }
  if (state.status === "missing") {
    return (
      <main className="grid min-h-dvh place-items-center bg-cream px-4 text-center">
        <div>
          <h1 className="font-display text-4xl">الدعوة دي مش متاحة</h1>
          <Link to="/" className="btn-gold mt-6 inline-flex">اعمل دعوة من دعوتي</Link>
        </div>
      </main>
    )
  }
  return <InviteBody draft={state.draft} inviteId={state.inviteId} code={code} guestName={guestName} />
}

function InviteBody(props: { draft: InviteDraft; inviteId: string | null; code: string; guestName: string }) {
  const plain = !curtainThemes[props.draft.templateId] && props.draft.templateId !== "golden-palace"
  return <><InviteBodyInner {...props} /><InviteMotion /><FloralFrame /><AfterWeddingRibbon date={props.draft.date} />{plain ? <AmbientRomance /> : null}</>
}

function InviteBodyInner({ draft, inviteId, code, guestName }: { draft: InviteDraft; inviteId: string | null; code: string; guestName: string }) {
  const template = getTemplate(draft.templateId)
  const [now, setNow] = useState(() => Date.now())
  const [introStep, setIntroStep] = useState(0)
  const [introSkipped, setIntroSkipped] = useState(false)
  const [musicOn, setMusicOn] = useState(false)
  const [language, setLanguage] = useState<"ar" | "en">(draft.language === "en" ? "en" : "ar")
  const toggleLanguage = () => setLanguage((current) => current === "ar" ? "en" : "ar")
  const audioRef = useRef<HTMLAudioElement>(null)
  const eventDate = useMemo(() => draft.date ? new Date(`${draft.date}T${draft.time || "00:00"}:00`) : null, [draft.date, draft.time])
  const remaining = eventDate && !Number.isNaN(eventDate.getTime()) ? Math.max(0, eventDate.getTime() - now) : 0
  const days = Math.floor(remaining / 86400000)
  const hours = Math.floor((remaining % 86400000) / 3600000)
  const minutes = Math.floor((remaining % 3600000) / 60000)
  const seconds = Math.floor((remaining % 60000) / 1000)
  const safeUrl = (value: string) => { try { const url = new URL(value, window.location.origin); return url.protocol === "https:" || url.protocol === "http:" ? url.href : "" } catch { return "" } }
  const musicUrl = safeUrl(draft.musicUrl)
  useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(timer) }, [])
  const rsvpNumber = draft.rsvpPhone.replace(/\D/g, "")
  const rsvpLink = rsvpNumber ? `https://wa.me/${rsvpNumber}?text=${encodeURIComponent(language === "en" ? `Hello, I would like to confirm my attendance for ${draft.groom} & ${draft.bride}.` : `أهلاً، حابب أأكد حضوري لمناسبة ${draft.groom} و${draft.bride}.`)}` : ""

  // الظرف بيستنى ضغطة الضيف (step 0). بعد الضغطة: الرفرف يفتح ← الكارت يطلع ← الدعوة تظهر.
  const hasDraft = true
  useEffect(() => {
    if (!hasDraft || introSkipped || introStep < 1 || introStep >= 3) return
    // Realistic envelopes manage their own shorter animation timeline.
    if (curtainThemes[draft.templateId] || ["royal-blue", "emerald-fern", "magnolia-ivory"].includes(draft.templateId)) return
    const timer = window.setTimeout(() => setIntroStep((step) => Math.min(3, step + 1)), introStep === 1 ? 500 : 650)
    return () => window.clearTimeout(timer)
  }, [hasDraft, introSkipped, introStep, draft.templateId])

  const MUSIC_START_SECONDS = 75
  const MUSIC_END_SECONDS = 165

  function startMusic() {
    const audio = audioRef.current
    if (!audio) return
    if (audio.currentTime < MUSIC_START_SECONDS || audio.currentTime >= MUSIC_END_SECONDS) audio.currentTime = MUSIC_START_SECONDS
    audio.volume = 0.7
    audio.play().then(() => setMusicOn(true)).catch(() => setMusicOn(false))
  }

  function toggleMusic() {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) startMusic()
    else { audio.pause(); setMusicOn(false) }
  }

  function openEnvelope() {
    if (introStep > 0) return
    startMusic()
    setIntroStep(1)
  }

  useEffect(() => {
    document.title = `دعوة ${draft.groom} و${draft.bride}`
  }, [draft])

  // عدّاد فتح الدعوة: مرة لكل فتحة، و"جهاز جديد" لو أول مرة من المتصفح ده
  useEffect(() => {
    if (!inviteId) return
    let fresh = true
    try { fresh = !localStorage.getItem(`da3-seen-${inviteId}`); localStorage.setItem(`da3-seen-${inviteId}`, "1") } catch { /* مش مهم */ }
    fetch("/api/rsvp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ view: true, inviteId, fresh }), keepalive: true }).catch(() => undefined)
  }, [inviteId])

  if (!template) return null
  const isStrip = template.layout === "strip"
  const isSite = template.layout === "site"
  const isGarden = draft.templateId === "garden-classic"
  const additionsPalette = draft.templateId === "royal-blue"
    ? { paper: "#F1F6FC", ink: "#173B60", gold: "#B99655", soft: "#526A85" }
    : draft.templateId === "magnolia-ivory"
      ? { paper: "#FFFDF9", ink: "#59483D", gold: "#B99A68", soft: "#8B7668" }
      : { paper: template.vars.paper, ink: template.vars.ink, gold: template.vars.gold, soft: template.vars.soft }

  const audio = musicUrl ? <audio ref={audioRef} src={musicUrl} preload="metadata" onTimeUpdate={(event) => { const audio = event.currentTarget; if (audio.currentTime >= MUSIC_END_SECONDS) { audio.currentTime = MUSIC_START_SECONDS; audio.play().then(() => setMusicOn(true)).catch(() => setMusicOn(false)) } }} onEnded={() => { const audio = audioRef.current; if (audio) { audio.currentTime = MUSIC_START_SECONDS; audio.play().then(() => setMusicOn(true)).catch(() => setMusicOn(false)) } }} /> : null

  if (draft.templateId === "golden-palace") {
    if (introStep < 3) return <>{audio}<VideoOpening draft={draft} intro={palaceIntro} onOpen={openEnvelope} onComplete={() => setIntroStep(3)} en={language === "en"} guestName={guestName} /></>
    return (
      <>
        {audio}
        <main className="palace-main" style={{ "--invite-font-ar": `"${draft.arabicFont || "Amiri"}"` } as CSSProperties}>
          <button type="button" onClick={toggleLanguage} className="fixed right-4 top-4 z-[80] rounded-full border border-white/70 bg-white/90 px-4 py-2 text-xs font-extrabold text-[#a64257] shadow-lg">{language === "ar" ? "EN" : "عربي"}</button>
          <PalaceInvite draft={draft} language={language} inviteId={inviteId} guestName={guestName} shareUrl={window.location.href} />
          {rsvpLink ? <div className="curtain-extra"><a href={rsvpLink} target="_blank" rel="noreferrer">{language === "en" ? "Confirm on WhatsApp" : "أكد حضورك على واتساب"}</a></div> : null}
          <MadeWith en={language === "en"} />
          {musicUrl ? <button type="button" onClick={toggleMusic} className="invite-music-toggle" aria-pressed={musicOn} aria-label={musicOn ? "إيقاف موسيقى الدعوة" : "تشغيل موسيقى الدعوة"}>{musicOn ? "♫" : "♪"}</button> : null}
        </main>
      </>
    )
  }

  if (!introSkipped && introStep < 3) {
    if (curtainThemes[draft.templateId]) {
      return <>{audio}<CurtainOpening draft={draft} onOpen={openEnvelope} onComplete={() => setIntroStep(3)} en={language === "en"} guestName={guestName} /></>
    }
    if (
      draft.templateId === "royal-blue" ||
      draft.templateId === "emerald-fern" ||
      draft.templateId === "magnolia-ivory"
    ) {
      return (
        <>
          {audio}
          <RealisticEnvelopeOpening
            themeId={draft.templateId}
            draft={draft}
            template={template}
            en={language === "en"}
            onOpen={openEnvelope}
            onComplete={() => setIntroStep(3)}
            onSkip={() => { startMusic(); setIntroSkipped(true); setIntroStep(3) }}
          />
        </>
      )
    }

    // قصر الدير يحتفظ بفتحته الأصلية دون أي تغيير.
    const isQasrElDeir = draft.templateId === "estate" || draft.templateId === "estate-classic"
    const colorway = isQasrElDeir
      ? undefined
      : draft.templateId === "garden-classic"
        ? "sage"
        : draft.templateId === "envelope" || draft.templateId === "chateau"
          ? "burgundy"
          : "blush"

    return (
      <>
        {audio}
        <EstateOpening
          draft={draft}
          step={introStep}
          colorway={colorway}
          onOpen={openEnvelope}
          onComplete={() => setIntroStep(3)}
          onSkip={() => { startMusic(); setIntroSkipped(true); setIntroStep(3) }}
        />
      </>
    )
  }

  const rsvpWhatsapp = rsvpLink ? <a href={rsvpLink} target="_blank" rel="noreferrer">{language === "en" ? "Confirm on WhatsApp" : "أكد حضورك على واتساب"}</a> : null

  if (curtainThemes[draft.templateId]) {
    return (
      <>
        {audio}
        <main className="curtain-main">
          <button type="button" onClick={toggleLanguage} className="fixed right-4 top-4 z-[80] rounded-full border border-white/70 bg-white/90 px-4 py-2 text-xs font-extrabold text-[#a64257] shadow-lg">{language === "ar" ? "EN" : "عربي"}</button>
          <CurtainInvite draft={draft} language={language} inviteId={inviteId} guestName={guestName} shareUrl={window.location.href} />
          <div className="curtain-extra">
            {rsvpWhatsapp}
            <StoryActions draft={draft} code={code} language={language} storyOnly />
          </div>
          <MadeWith en={language === "en"} />
          {musicUrl ? <button type="button" onClick={toggleMusic} className="invite-music-toggle" aria-pressed={musicOn} aria-label={musicOn ? "إيقاف موسيقى الدعوة" : "تشغيل موسيقى الدعوة"}>{musicOn ? "♫" : "♪"}</button> : null}
        </main>
      </>
    )
  }

  const isCardPage = ["emerald-fern", "magnolia-ivory"].includes(draft.templateId)

  return (
    <>
    {audio}
    <main className={`tpl-clean tpl-${draft.templateId} invite-public-page invite-floral-flow min-h-dvh px-4 py-8${isStrip ? " strip-page" : ""}${isSite ? " site-page" : ""}${draft.templateId === "royal-blue" ? " royal-blue-page" : ""}${draft.templateId === "magnolia-ivory" ? " magnolia-ivory-page" : ""}`} style={{ background: isStrip ? "#4b4e30" : isSite ? (draft.templateId === "chateau" ? "#F5F2EA" : draft.templateId === "royal-blue" ? "#EAF0F7" : draft.templateId === "magnolia-ivory" || draft.templateId === "trial-envelope" ? "#F3EADC" : "#EFE7D1") : template.vars.shell, color: isStrip ? "#f4efe2" : isSite ? (draft.templateId === "chateau" ? "#1E4030" : draft.templateId === "magnolia-ivory" || draft.templateId === "trial-envelope" ? "#51463B" : "#5E1C2A") : isLight(template.vars.shell) ? template.vars.ink : "#fff6ea", "--invite-font-ar": `"${draft.arabicFont || "Amiri"}"`, "--invite-font-en": `"${draft.englishFont || "Cormorant Garamond"}"`, "--flow-paper": template.vars.paper, "--flow-ink": template.vars.ink, "--flow-gold": template.vars.gold, "--flow-shell": template.vars.shell, "--opening-ink": isLight(template.vars.shell) ? template.vars.ink : "#fff6ea", "--opening-accent": isLight(template.vars.shell) ? template.vars.gold : "#f2d9a4" } as CSSProperties}>
      <RomanticPetals />
      {draft.templateId === "magnolia-ivory" ? <InviteScrollFX variant="ivory" /> : null}
      {!isSite ? <button type="button" onClick={toggleLanguage} className="fixed right-4 top-4 z-[80] rounded-full border border-white/70 bg-white/90 px-4 py-2 text-xs font-extrabold text-[#a64257] shadow-lg" aria-label={language === "ar" ? "Switch to English" : "التبديل للعربية"}>{language === "ar" ? "EN" : "عربي"}</button> : null}
      {guestName ? <p className="w-full rounded-2xl border border-white/60 bg-white/75 px-4 py-3 text-center font-bold text-[#633c47] shadow-sm">{language === "en" ? `Welcome ${guestName}, we look forward to celebrating with you ♡` : `أهلًا ${guestName}، مستنيينك تشاركنا فرحتنا ♡`}</p> : null}
      <div className={`mx-auto grid w-full ${isSite ? (draft.templateId === "royal-blue" ? "max-w-5xl" : "max-w-6xl") : "max-w-md"} justify-items-center gap-5`}>
        {isGarden ? (
          <>
          <GardenInvite
            draft={draft}
            rsvp={inviteId ? <RsvpForm inviteId={inviteId} language={language} initialName={guestName} /> : undefined}
            shareUrl={window.location.href}
          />
          <InviteAdditions draft={draft} language={language} shareUrl={window.location.href} palette={additionsPalette} showRsvp={false} showParents={false} />
          </>
        ) : isSite ? (
          <>
            {draft.templateId === "chateau" ? (
              <>
              <ChateauInvite
                language={language}
                draft={draft}
                rsvp={inviteId ? <RsvpForm inviteId={inviteId} language={language} initialName={guestName} /> : null}
                shareUrl={window.location.href}
              />
              <InviteAdditions draft={draft} language={language} shareUrl={window.location.href} palette={additionsPalette} showRsvp={false} showParents={false} />
                <div className="w-full"><StoryActions draft={draft} code={code} language={language} /></div>
              </>
            ) : draft.templateId === "royal-blue" ? (
              <>
                <RoyalBlueInvite
                  language={language}
                  draft={draft}
                  endingAdditions={<>
                    <InviteAdditions draft={draft} language={language} guestName={guestName} inviteId={inviteId} shareUrl={window.location.href} palette={additionsPalette} showParents={false} />
                    <div className="w-full"><StoryActions draft={draft} code={code} language={language} /></div>
                  </>}
                />
              </>
            ) : (
              <SiteInvite
                draft={draft}
                template={template}
                preview={false}
                rsvp={inviteId ? (formLanguage) => <RsvpForm inviteId={inviteId} language={formLanguage} initialName={guestName} /> : undefined}
                shareUrl={window.location.href}
                showRsvpSection={false}
                showShareSection={false}
                musicOn={musicOn}
                hasMusic={Boolean(musicUrl)}
                onToggleMusic={toggleMusic}
                language={language}
                onToggleLanguage={toggleLanguage}
                endingAdditions={<>
                  {["estate", "estate-classic", "emerald-fern", "magnolia-ivory"].includes(draft.templateId) ? (
                    <InviteAdditions draft={draft} language={language} guestName={guestName} inviteId={inviteId} shareUrl={window.location.href} palette={additionsPalette} showParents={false} />
                  ) : null}
                  <div className="w-full"><StoryActions draft={draft} code={code} language={language} /></div>
                </>}
              />
            )}
          </>
        ) : isStrip ? (
          <>
            <StripInvite draft={draft} template={template} autoScroll />
            <InviteAdditions draft={draft} language={language} guestName={guestName} inviteId={inviteId} shareUrl={window.location.href} palette={additionsPalette} showParents={false} />
          </>
        ) : (
          <>
        <div className={draft.templateId === "emerald-fern" ? "fern-full" : draft.templateId === "magnolia-ivory" ? "magnolia-full" : "invite-public-card w-full overflow-hidden rounded-[28px] shadow-2xl"}>
          <Invitation draft={draft} en={language === "en"} />
        </div>
        <InviteParents draft={draft} language={language} palette={additionsPalette} />
        {isCardPage ? <SiteInvite draft={draft} template={template} language={language} sectionsOnly /> : null}
        <InviteAdditions draft={draft} language={language} guestName={guestName} inviteId={inviteId} shareUrl={window.location.href} palette={additionsPalette} showParents={false} />
        {isCardPage ? null : <>
        <section className="invite-welcome-message w-full rounded-[26px] border border-white/70 bg-white/80 p-5 text-center shadow-lg">
          <span className="text-2xl text-[#b83b50]">❦</span>
          <p className="mt-2 text-base font-bold leading-8 text-[#633c47]">{draft.message || "وجودكم هو أجمل هدية، وبتكتمل فرحتنا بيكم."}</p>
          <p className="mt-3 text-sm leading-7 text-[#806b70]">مستنيينكم تشاركونا يوم مميز من أيام العمر. حضوركم هيضيف لفرحتنا معنى أجمل وذكرى تفضل معانا دايمًا.</p>
        </section>
        <section className="w-full rounded-[26px] border border-white/70 bg-white/75 p-4 text-center shadow-lg backdrop-blur">
          <p className="text-xs font-bold tracking-wide opacity-70">الوقت المتبقي على فرحتنا</p>
          {eventDate && !Number.isNaN(eventDate.getTime()) ? <div className="mt-3 grid grid-cols-4 gap-2" dir="rtl">{[[days,"يوم"],[hours,"ساعة"],[minutes,"دقيقة"],[seconds,"ثانية"]].map(([value,label]) => <div key={String(label)} className="rounded-2xl bg-white px-1 py-3 shadow-sm"><strong className="block font-display text-2xl text-[#a64257]">{String(value).padStart(2,"0")}</strong><span className="mt-1 block text-[10px] text-[#806b70]">{label}</span></div>)}</div> : <p className="mt-3 text-sm">ميعاد المناسبة هيتحدد قريبًا</p>}
        </section>
        <PhotoMoments draft={draft} />
        </>}
          </>
        )}
        {!isSite ? <>
          {isCardPage ? null : <>
            <VenueMap draft={draft} />
            <a href={mapLink(draft)} target="_blank" rel="noreferrer" className="btn-ghost w-full justify-center bg-white/80">📍 افتح الموقع على الخريطة</a>
          </>}
          {rsvpLink ? <a href={rsvpLink} target="_blank" rel="noreferrer" className={`${inviteId ? "btn-ghost bg-white/80" : "btn-gold"} w-full justify-center`}>{inviteId ? "أو كلّمنا على واتساب" : "أكد حضورك على واتساب ♡"}</a> : null}
          <div className="w-full"><StoryActions draft={draft} code={code} language={language} storyOnly /></div>
        </> : null}
      </div>
      <InviteClosingSections palette={additionsPalette} language={language} />
      <MadeWith en={language === "en"} />
      {!isSite && musicUrl ? <button type="button" onClick={toggleMusic} className="invite-music-toggle" aria-pressed={musicOn} aria-label={musicOn ? "إيقاف موسيقى الدعوة" : "تشغيل موسيقى الدعوة"}>{musicOn ? "♫" : "♪"}</button> : null}
    </main>
    </>
  )
}
