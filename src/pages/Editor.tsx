import { useEffect, useState } from "react"
import { Link, Navigate, useNavigate, useParams } from "react-router-dom"
import { Invitation } from "../components/Invitation"
import { MediaUploadField } from "../components/MediaUploadField"
import { NasheedPicker } from "../components/NasheedPicker"
import { FontPicker } from "../components/FontPicker"
import { VenueField } from "../components/VenueField"
import { PhonePreview } from "../components/PhonePreview"
import { CurtainHero, curtainThemes } from "../components/Curtain"
import { getPackage, isDateInPast, todayInCairo } from "../config"
import { activeTemplates, defaultProgram, getTemplate, occasions, siteDefaults } from "../data"
import { money } from "../lib/format"
import { mapLink } from "../lib/maps"
import { draftReady, initDraft, writeDraft } from "../lib/storage"
import { DATE_TOO_FAR_MESSAGE, isDateTooFar } from "../config"
import type { FieldKey, InviteDraft } from "../types"
import { useLanguage } from "../lib/language"

const fields: { key: FieldKey; label: string; kind: "text" | "select" | "date" | "time"; max?: number }[] = [
  { key: "opening", label: "الآية الكريمة", kind: "text", max: 120 },
  { key: "occasion", label: "المناسبة", kind: "select" },
  { key: "hosts", label: "سطر الدعوة", kind: "text", max: 80 },
  { key: "groom", label: "اسم العريس", kind: "text", max: 40 },
  { key: "bride", label: "اسم العروسة", kind: "text", max: 40 },
  { key: "groomFather", label: "اسم والد العريس", kind: "text", max: 50 },
  { key: "brideFather", label: "اسم والد العروسة", kind: "text", max: 50 },
  { key: "message", label: "الجملة", kind: "text", max: 140 },
  { key: "date", label: "التاريخ", kind: "date" },
  { key: "time", label: "الوقت", kind: "time" },
  { key: "venue", label: "المكان", kind: "text", max: 80 },
  { key: "city", label: "المدينة", kind: "text", max: 40 },
  { key: "rsvpPhone", label: "رقم واتساب لتأكيد الحضور (بكود الدولة)", kind: "text", max: 20 },
]

export function Editor() {
  const { isEnglish } = useLanguage()
  const { id } = useParams()
  const navigate = useNavigate()
  const template = getTemplate(id)
  const selectedPackage = getPackage("single")
  const [draft, setDraft] = useState<InviteDraft>(() => initDraft(id))
  const [active, setActive] = useState<FieldKey | null>("groom")
  const [error, setError] = useState("")
  const [step, setStep] = useState(0)
  const steps = template?.id === "garden-classic" ? [{ title: isEnglish ? "Names" : "الأسماء", hint: isEnglish ? "Enter the couple’s names — the rest of the design stays the same." : "اكتب اسم العريس والعروسة فقط — باقي التصميم ثابت." }] : [{ title: isEnglish ? "Names" : "الأسماء", hint: isEnglish ? "Enter the couple’s names." : "اكتب اسم العريس والعروسة" }, { title: isEnglish ? "Date & venue" : "الموعد والمكان", hint: isEnglish ? "Choose the event date and venue." : "حدد يوم الفرح والقاعة" }, { title: isEnglish ? "Photos & finishing touches" : "الصور واللمسات", hint: isEnglish ? "Add photos and choose music — everything here is optional." : "ارفع صورك واختار الموسيقى — وكل ده اختياري" }]
  const requiredItems = [
    { label: isEnglish ? "Groom’s name" : "اسم العريس", done: Boolean(draft.groom.trim()) },
    { label: isEnglish ? "Bride’s name" : "اسم العروسة", done: Boolean(draft.bride.trim()) },
    { label: isEnglish ? "Event date" : "تاريخ المناسبة", done: Boolean(draft.date) },
    { label: isEnglish ? "Venue" : "مكان المناسبة", done: Boolean(draft.venue.trim()) },
  ]
  const completedItems = requiredItems.filter((item) => item.done).length
  const progress = Math.round((completedItems / requiredItems.length) * 100)
  const fieldName = (key: FieldKey, fallback: string) => {
    const labels: Partial<Record<FieldKey, string>> = {
      opening: "Opening verse", occasion: "Occasion", hosts: "Invitation line",
      groom: "Groom’s name", bride: "Bride’s name", groomFather: "Groom’s father",
      brideFather: "Bride’s father", message: "Message", date: "Date", time: "Time",
      venue: "Venue", city: "City", rsvpPhone: "WhatsApp number for RSVPs (with country code)",
    }
    return isEnglish ? labels[key] ?? fallback : fallback
  }

  useEffect(() => {
    setDraft(initDraft(id))
    setStep(0)
    setActive("groom")
    setError("")
  }, [id])
  useEffect(() => {
    document.title = template ? (isEnglish ? `Edit ${template.name} — Da3wety` : `تعديل ${template.name} — دعوتي`) : (isEnglish ? "Edit invitation" : "تعديل الدعوة")
  }, [template, isEnglish])

  if (!template) return <Navigate to="/templates" replace />

  function update(partial: Partial<InviteDraft>) {
    setDraft((prev) => {
      const next = { ...prev, ...partial }
      writeDraft(next)
      return next
    })
    setError("")
  }

  function changeInvitationLanguage(nextLanguage: "ar" | "en") {
    const translations: Record<string, string> = nextLanguage === "en" ? {
      "فرح": "Wedding",
      "خطوبة": "Engagement",
      "يتشرفان بدعوتكم": "Together with their families, they invite you.",
      "في ليلة يتكللها الفرح والسرور نتشرف بدعوتكم لحضور حفل زفاف": "Together with our families, we invite you to celebrate our wedding.",
      "بحضوركم تكتمل فرحتنا": "Your presence completes our joy.",
      "ندعوكم لحضور حفل زفافنا": "We invite you to celebrate our wedding.",
      "لمشاركتنا فرحة كتب الكتاب والزفاف": "Join us as we celebrate our special day.",
      "القاهرة": "Cairo",
      "قصر محمد علي": "Mohamed Ali Palace",
      "قاعة القصر": "The Palace Hall",
      "قاعة على البحر": "Seaside Hall",
      "جنينة الاحتفالات": "Celebration Garden",
      "فندق سوفيتيل الجزيرة": "Sofitel El Gezirah Hotel",
    } : {
      "Wedding": "فرح",
      "Engagement": "خطوبة",
      "Together with their families, they invite you.": "يتشرفان بدعوتكم",
      "Together with our families, we invite you to celebrate our wedding.": "في ليلة يتكللها الفرح والسرور نتشرف بدعوتكم لحضور حفل زفاف",
      "Your presence completes our joy.": "بحضوركم تكتمل فرحتنا",
      "We invite you to celebrate our wedding.": "ندعوكم لحضور حفل زفافنا",
      "Join us as we celebrate our special day.": "لمشاركتنا فرحة كتب الكتاب والزفاف",
      "Cairo": "القاهرة",
      "Mohamed Ali Palace": "قصر محمد علي",
      "The Palace Hall": "قاعة القصر",
      "Seaside Hall": "قاعة على البحر",
      "Celebration Garden": "جنينة الاحتفالات",
      "Sofitel El Gezirah Hotel": "فندق سوفيتيل الجزيرة",
    }
    const next = { ...draft, language: nextLanguage } as InviteDraft
    ;(["occasion", "hosts", "message", "city", "venue"] as const).forEach((key) => {
      const translated = translations[next[key]]
      if (translated) next[key] = translated
    })
    writeDraft(next)
    setDraft(next)
    setError("")
  }

  function chooseTemplate(nextId: string) {
    const target = getTemplate(nextId)
    const next = { ...draft, templateId: nextId as InviteDraft["templateId"], program: draft.program || (target?.layout === "strip" ? defaultProgram : target?.layout === "site" ? siteDefaults.program : ""), ...(target?.layout === "site" ? { story: draft.story || siteDefaults.story, faq: draft.faq || siteDefaults.faq, dressCode: draft.dressCode || siteDefaults.dressCode } : {}) }
    writeDraft(next)
    navigate(`/editor/${nextId}`)
  }

  function nextStep() {
    if (step === 0 && (!draft.groom.trim() || !draft.bride.trim())) {
      setError(isEnglish ? "Enter the groom’s and bride’s names first." : "اكتب اسم العريس واسم العروسة الأول.");
      return;
    }
    if (step === 1 && (!draft.date || !draft.venue.trim())) {
      setError(isEnglish ? "Choose the event date and venue to continue." : "حدد تاريخ ومكان المناسبة عشان نكمل.");
      return;
    }
    if (step === 1 && isDateInPast(draft.date)) {
      setError(isEnglish ? "Choose today or a future date." : "اختار تاريخ النهارده أو تاريخ بعده.");
      return;
    }
    setError("");
    if (id === "garden-classic") { goCheckout(); return; }
    if (step < 2) setStep((value) => value + 1);
    else goCheckout();
  }

  function goCheckout() {
    if (!draftReady(draft)) {
      setError(isEnglish ? "Enter the couple’s names, date and venue." : "اكتب اسم العريس، اسم العروسة، التاريخ، والمكان.")
      return
    }
    writeDraft(draft)
    navigate("/checkout")
  }

  return (
    <main id="main" dir={isEnglish ? "ltr" : "rtl"} className="relative isolate mx-auto max-w-6xl overflow-clip px-4 py-8 pb-28 lg:py-12">
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 top-0 -z-10 h-80 w-80 rounded-full bg-[#f8e3e8]/60 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-32 top-96 -z-10 h-72 w-72 rounded-full bg-[#f5eadb]/55 blur-3xl" />
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link to="/templates" className="inline-flex items-center gap-2 text-sm font-bold text-[#a64257] transition hover:gap-3">{isEnglish ? "← Back to designs" : "← رجوع للتصميمات"}</Link>
          <div className="mt-3 flex items-center gap-2 text-xs font-bold tracking-wide text-[#b36a78]"><span className="h-px w-7 bg-[#d9a3ae]" /> {isEnglish ? "YOUR INVITATION" : "دعوة على ذوقك"} <span className="text-[#c6a15b]">✦</span></div>
          <h1 className="mt-2 font-display text-4xl text-[#4a2d33] md:text-5xl">{isEnglish ? "Make your invitation tell your story" : "خلّي دعوتك تحكي فرحتك"}</h1>
          <p className="mt-2 max-w-xl text-sm leading-7 text-[#806b70]">{isEnglish ? "Follow the steps. Add the required details and leave anything you don’t need blank." : "امشي معانا خطوة خطوة. اكتب البيانات المطلوبة بس، وسيب أي حاجة مش محتاجها فاضية."}</p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-[#efd5dc] bg-white/90 px-4 py-2.5 text-sm font-bold text-[#a64257] shadow-sm"><span className="text-[#c6a15b]">✦</span>{template.name}<span className="text-[#c6a15b]">✦</span></span>
      </div>

      <section className="mb-5 rounded-[26px] border border-white bg-white/90 p-4 shadow-[0_12px_35px_rgba(115,65,77,0.06)] ring-1 ring-[#f0dce1] md:p-5" aria-label={isEnglish ? "Invitation progress" : "اكتمال بيانات الدعوة"}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-[#4a2d33]">{isEnglish ? "Prepare your invitation" : "جهّز بيانات دعوتك"}</p>
            <p className="mt-1 text-xs text-[#806b70]">{isEnglish ? "Complete the basic details to continue to checkout." : "كمّل البيانات الأساسية عشان تقدر تنتقل لتأكيد الطلب."}</p>
          </div>
          <strong className="text-sm text-[#a64257]">{isEnglish ? `${completedItems} of ${requiredItems.length} complete` : `${completedItems} من ${requiredItems.length} مكتمل`}</strong>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#f7e9ec]" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} aria-label={isEnglish ? "Invitation completion" : "نسبة اكتمال بيانات الدعوة"}>
          <div className="h-full rounded-full bg-[#b83b50] transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {requiredItems.map((item) => (
            <div key={item.label} className="flex items-center gap-2 text-xs">
              <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full ${item.done ? "bg-[#edf7ef] text-[#28734b]" : "bg-[#fff0f2] text-[#a64257]"}`} aria-hidden="true">{item.done ? "✓" : "○"}</span>
              <span className={item.done ? "text-[#527566]" : "text-[#806b70]"}>{item.label}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="mb-7 rounded-[22px] border border-[#efdce0] bg-[linear-gradient(110deg,#fff_0%,#fff7f8_100%)] px-5 py-4 shadow-[0_8px_24px_rgba(115,65,77,0.045)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs text-[#806b70]">{isEnglish ? "Selected package" : "الباقة المختارة"}</p>
            <strong className="text-[#4a2d33]">{isEnglish ? (selectedPackage.id === "single" ? "Single invitation" : selectedPackage.id === "basic" ? "Basic package" : selectedPackage.id === "plus" ? "Advanced package" : "Professional package") : selectedPackage.name} · {selectedPackage.quantity} {isEnglish ? (selectedPackage.quantity === 1 ? "invitation" : "invitations") : (selectedPackage.quantity === 1 ? "دعوة" : "دعوات")}</strong>
            <p className="mt-1 text-xs text-[#806b70]">{isEnglish ? "One invitation · no recurring fees" : "دعوة واحدة · بدون اشتراكات"}</p>
          </div>
          <strong className="text-xl text-[#a64257]">{money(selectedPackage.price)}</strong>
        </div>
      </div>

      <section className="mb-5 rounded-[24px] border border-[#f0dce1] bg-white p-4 shadow-sm sm:p-5" aria-label={isEnglish ? "Invitation setup steps" : "خطوات تجهيز الدعوة"}>
        <div className="grid grid-cols-3 gap-2">
          {steps.map((item, index) => <button key={item.title} type="button" onClick={() => { if (index < step) setStep(index); }} className={`min-w-0 rounded-2xl px-2 py-3 text-center transition ${step === index ? "bg-[#a64257] text-white shadow-md" : index < step ? "bg-[#f8e8ec] text-[#a64257]" : "bg-[#fff8f8] text-[#a18a8f]"}`}><span className="mx-auto grid h-6 w-6 place-items-center rounded-full border border-current text-[11px] font-bold">{index < step ? "✓" : index + 1}</span><span className="mt-1 block truncate text-[11px] font-extrabold sm:text-sm">{item.title}</span></button>)}
        </div>
        <p className="mt-3 text-center text-xs text-[#806b70]">{steps[step].hint}</p>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,390px)_1fr]">
        <section id="live-preview" className="order-2 lg:order-1 lg:sticky lg:top-24">
          <div className="mb-3 flex items-center justify-between gap-3 rounded-2xl border border-[#f0dce1] bg-white/85 px-4 py-3 shadow-sm">
            <div><p className="text-sm font-extrabold text-[#4a2d33]">{isEnglish ? "Live preview" : "معاينة حية"}</p><p className="mt-0.5 text-[11px] text-[#9a8187]">{isEnglish ? "Your changes appear here" : "كل تعديل هيظهر هنا"}</p></div>
            <span className="rounded-full bg-[#fff0f2] px-3 py-1.5 text-[11px] font-bold text-[#a64257]">{isEnglish ? "LIVE ✦" : "مباشر ✦"}</span>
          </div>
          <div className="relative mx-auto w-full max-w-[390px]">
            {template.layout === "site" ? <a href={`/preview/${template.id}`} target="_blank" rel="noreferrer" className="mb-3 flex min-h-10 items-center justify-center rounded-full bg-[#a64257] px-4 text-xs font-bold text-white shadow-sm">{isEnglish ? "Open the full invitation preview ↗" : "افتح معاينة الدعوة كاملة بالظرف ↗"}</a> : null}
            <PhonePreview>{curtainThemes[template.id] ? <CurtainHero draft={draft} en={draft.language === "en"} /> : <Invitation draft={draft} en={draft.language === "en"} activeField={active} onSelect={setActive} />}</PhonePreview>
          </div>
          <div className="mx-auto mt-4 flex max-w-[310px] items-center justify-between rounded-2xl border border-[#f0dce1] bg-white px-4 py-3">
            <span className="text-sm text-[#806b70]">{isEnglish ? "Invitation price" : "سعر الدعوة"}</span>
            <strong className="text-lg text-[#4a2d33]">{money(selectedPackage.price)}</strong>
          </div>
        </section>

        <section className="order-1 min-w-0 overflow-hidden rounded-[30px] border border-white bg-white/95 p-5 shadow-[0_18px_48px_rgba(115,65,77,0.075)] ring-1 ring-[#f0dce1] md:p-7">
          <div className="-mx-5 -mt-5 mb-6 h-1.5 bg-[linear-gradient(90deg,#c6a15b_0%,#e8bdc8_45%,#a64257_100%)] md:-mx-7 md:-mt-7" />
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2"><span className="grid h-7 w-7 place-items-center rounded-full bg-[#a64257] text-xs font-extrabold text-white">{step + 1}</span><p className="text-xs font-bold text-[#b83b50]">{steps[step].title}</p></div>
              <h2 className="mt-2 text-2xl font-extrabold text-[#4a2d33]">{step === 0 ? "أصحاب الفرحة" : step === 1 ? "ميعاد ومكان المناسبة" : "إضافات على ذوقك"}</h2>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1"><span className="rounded-full bg-[#fff8f8] px-3 py-1.5 text-[11px] font-semibold text-[#9a8187]">{isEnglish ? "Saved automatically on this device" : "بتتحفظ على جهازك تلقائيًا"}</span><a href="#live-preview" className="text-[11px] font-bold text-[#a64257] underline underline-offset-4 lg:hidden">{isEnglish ? "View preview ↓" : "شوف المعاينة ↓"}</a></div>
          </div>

          <div className="mt-4 rounded-2xl border border-[#f0dce1] bg-white p-4">
            <label className="field">
              <span>{isEnglish ? "Invitation language" : "لغة الدعوة"}</span>
              <select value={draft.language || "ar"} onChange={(event) => changeInvitationLanguage(event.target.value as "ar" | "en")}>
                <option value="ar">العربية</option>
                <option value="en">English</option>
              </select>
              <small className="mt-1 block text-xs leading-6 text-[#90777d]">{isEnglish ? "Choose the language guests will see when they open your invitation. Guests can switch languages where the toggle is available." : "اختار اللغة اللي الضيوف هيشوفوا بيها الدعوة. ويمكن للضيف التبديل للعربية أو الإنجليزية من زر اللغة في القوالب المدعومة."}</small>
            </label>
          </div>

          <div className="mt-5 rounded-2xl border border-[#f3e6e9] bg-[#fffdfd] p-4">
            <label className="field">
              <span>{isEnglish ? "Design" : "التصميم"}</span>
              <select value={draft.templateId} onChange={(event) => chooseTemplate(event.target.value)}>
                {activeTemplates.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>
          </div>

          {step === 2 ? null : <div className="mt-4 rounded-[22px] border border-[#f1e0e4] bg-[linear-gradient(145deg,#fff8f8_0%,#fffdfb_100%)] p-4 md:p-5">
            <h3 className="font-bold text-[#4a2d33]">{isEnglish ? "Basic details" : "البيانات الأساسية"}</h3>
            <p className="mt-1 text-xs leading-6 text-[#806b70]">{isEnglish ? (step === 0 ? "Enter the names exactly as you want them to appear." : step === 1 ? "Choose the date and enter the venue." : "Everything here is optional — skip anything you don’t need.") : (step === 0 ? "اكتب اسم العريس والعروسة زي ما تحب يظهروا في الدعوة." : step === 1 ? "اختار التاريخ من التقويم واكتب اسم القاعة أو المكان." : "مش لازم تملأ أي خانة هنا. الإضافات دي اختيارية وتقدر تتخطاها.")}</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {fields.filter((field) => template.id === "garden-classic" ? (step === 0 && ["groom", "bride", "groomFather", "brideFather"].includes(field.key)) : (step === 0 && ["occasion", "groom", "bride", "groomFather", "brideFather"].includes(field.key)) || (step === 1 && ["date", "time", "venue", "city"].includes(field.key))).map((field) => (
                <label key={field.key} className="field">
                  <span>{fieldName(field.key, field.label)}{["groom", "bride", "date", "venue"].includes(field.key) ? " *" : ""}</span>
                  {field.kind === "select" ? (
                    <select
                      value={draft.occasion}
                      onFocus={() => setActive("occasion")}
                      onChange={(event) => update({ occasion: event.target.value })}
                    >
                      {occasions.map((item) => <option key={item}>{item}</option>)}
                    </select>
                  ) : field.key === "venue" ? (
                    <VenueField
                      value={draft.venue}
                      city={draft.city}
                      mapUrl={draft.mapUrl}
                      address={draft.venueAddress}
                      latitude={draft.venueLat}
                      longitude={draft.venueLng}
                      onChange={(venue, venueAddress, venueLat, venueLng, mapUrl) => update({ venue, venueAddress, venueLat, venueLng, mapUrl })}
                    />
                  ) : (
                    <input
                      type={field.kind}
                      min={field.kind === "date" ? todayInCairo() : undefined}
                      placeholder={isEnglish ? (field.key === "groom" ? "e.g. Adam" : field.key === "bride" ? "e.g. Layla" : field.key === "city" ? "e.g. Alexandria" : undefined) : (field.key === "groom" ? "مثال: محمد" : field.key === "bride" ? "مثال: ليلى" : field.key === "groomFather" ? "مثال: الأستاذ أحمد" : field.key === "brideFather" ? "مثال: الأستاذ محمود" : field.key === "city" ? "مثال: الإسكندرية" : undefined)}
                      maxLength={field.max}
                      value={draft[field.key]}
                      onFocus={() => setActive(field.key)}
                      onChange={(event) => update({ [field.key]: event.target.value })}
                    />
                  )}
                  {field.key === "date" && isDateTooFar(draft.date) ? <small className="mt-1 block text-xs font-bold leading-6 text-[#9a5a2d]" role="alert">{DATE_TOO_FAR_MESSAGE}</small> : null}
                </label>
              ))}
            </div>
          </div>}

          {step === 2 && template.id === "golden-palace" ? (
            <section className="mt-5 grid gap-4 rounded-[22px] border border-[#f0dce1] bg-white p-4">
              <div>
                <h3 className="text-base font-extrabold text-[#713443]">{isEnglish ? "Your story and photos" : "قصتكم وصوركم"}</h3>
                <p className="mt-1 text-xs leading-5 text-[#806b70]">{isEnglish ? "All optional. Empty sections are hidden." : "كله اختياري، والقسم الفاضي مش بيظهر في الدعوة."}</p>
              </div>
              <label className="field"><span>{isEnglish ? "Our story" : "قصتنا"}</span><textarea rows={3} maxLength={300} value={draft.story} onChange={(event) => update({ story: event.target.value })} /></label>
              <MediaUploadField label={isEnglish ? "Bride’s childhood photo" : "صورة العروسة وهي صغيرة"} kind="image" value={draft.photoOne} onChange={(url) => update({ photoOne: url })} />
              <MediaUploadField label={isEnglish ? "Groom’s childhood photo" : "صورة العريس وهو صغير"} kind="image" value={draft.photoTwo} onChange={(url) => update({ photoTwo: url })} />
              {Array.from({ length: Math.min(4, draft.gallery.split(/\s+/).filter(Boolean).length + 1) }, (_, index) => {
                const shots = draft.gallery.split(/\s+/).filter(Boolean)
                return <MediaUploadField key={index} label={isEnglish ? `Memory photo ${index + 1}` : `صورة ذكريات ${index + 1}`} kind="image" value={shots[index] ?? ""} onChange={(url) => { const next = [...shots]; next[index] = url; update({ gallery: next.filter(Boolean).join("\n") }) }} />
              })}
            </section>
          ) : null}

          {step === 2 && template.id !== "garden-classic" && template.id !== "golden-palace" ? (
            <section className="mt-5 rounded-[26px] border-2 border-[#d98b9b] bg-gradient-to-br from-[#fff5f6] via-white to-[#fff0f2] p-4 shadow-[0_8px_28px_rgba(166,66,87,0.12)]">
              <div className="mb-3 flex items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#a64257] text-xl text-white">📷</span>
                <div>
                  <h3 className="text-base font-extrabold text-[#713443]">{isEnglish ? "Add your photo" : "ضيف صورتكم للدعوة"}</h3>
                  <p className="mt-1 text-xs leading-5 text-[#806b70]">{isEnglish ? "Make your invitation more personal. This is optional." : "خلي دعوتكم مميزة بصورة ليكم — الإضافة اختيارية."}</p>
                </div>
              </div>
              <MediaUploadField label={isEnglish ? "Choose your photo" : "اختار صورة من جهازك"} kind="image" value={draft.photoOne || draft.photoTwo} onChange={(url) => update({ photoOne: url, photoTwo: "" })} />
              <p className="mt-2 text-[11px] font-medium text-[#9a626f]">{isEnglish ? "One photo, up to 8 MB. The photo section appears only if you upload an image." : "صورة واحدة بحد أقصى ٨ ميجابايت — قسم الصورة هيظهر في الدعوة بعد رفعها."}</p>
            </section>
          ) : null}

          {step === 2 && template.id !== "garden-classic" ? <div className="mt-4"><NasheedPicker value={draft.musicUrl} onChange={(file) => update({ musicUrl: file })} /></div> : null}

          {step === 2 && template.id !== "garden-classic" ? <details className="mt-4 rounded-[22px] border border-[#f0dce1] bg-white p-4 transition open:bg-[#fffdfd]">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-bold text-[#a64257]"><span className="flex items-center gap-2"><span className="grid h-7 w-7 place-items-center rounded-full bg-[#fff0f2]">＋</span> إضافات اختيارية لو حابب</span><span className="text-xs font-normal text-[#9a8187]">{isEnglish ? "Tap to expand" : "اضغط للفتح"}</span></summary>
            <p className="mt-2 text-xs leading-6 text-[#806b70]">{isEnglish ? "Upload a photo and add optional details. Leave anything you don’t need blank." : "ارفع صورك وأضف التفاصيل الاختيارية. تقدر تسيب أي إضافة مش محتاجها."}</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {fields.filter((field) => ["opening", "hosts", "message", "rsvpPhone"].includes(field.key)).map((field) => (
                <label key={field.key} className={`field ${["message", "hosts", "opening", "rsvpPhone"].includes(field.key) ? "sm:col-span-2" : ""}`}>
                  <span>{fieldName(field.key, field.label)}</span>
                  <input
                    type="text"
                    maxLength={field.max}
                    value={draft[field.key]}
                    onFocus={() => setActive(field.key)}
                    onChange={(event) => update({ [field.key]: event.target.value })}
                  />
                </label>
              ))}
            </div>
            <div className="mt-5 grid gap-3 border-t border-[#f3e6e9] pt-5">
              <div className="rounded-2xl border border-[#f1e0e4] bg-[#fffafa] p-3">
                <p className="text-xs leading-6 text-[#806b70]">اختيار القاعة من نتائج البحث بيحفظ اسمها وعنوانها وإحداثياتها تلقائيًا. وتقدر تحرك العلامة على الخريطة لتصحيح المكان.</p>
                {draft.mapUrl ? <a href={mapLink(draft)} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs font-bold text-[#a64257] underline underline-offset-4">{isEnglish ? "Review selected location on map ↗" : "راجع المكان المختار على الخريطة ↗"}</a> : null}
              </div>

            </div>
            {template.layout === "strip" || template.layout === "site" ? (
              <div className="mt-5 grid gap-4 border-t border-[#f3e6e9] pt-5">
                <p className="text-xs font-bold text-[#a64257]">{isEnglish ? "Template-specific details" : "خاص بالقالب ده"}</p>
                {template.layout === "site" ? (
                  <>
                    <label className="field"><span>{isEnglish ? "FAQs — one question | answer per line (up to 6)" : "أسئلة وأجوبة — كل سطر: السؤال | الجواب (لحد ٦)"}</span><textarea rows={5} maxLength={500} value={draft.faq} onFocus={() => setActive("faq")} onChange={(event) => update({ faq: event.target.value })} /></label>
                    <label className="field"><span>{isEnglish ? "Dress code" : "كود اللبس"}</span><input maxLength={120} value={draft.dressCode} onFocus={() => setActive("dressCode")} onChange={(event) => update({ dressCode: event.target.value })} /></label>
                  </>
                ) : null}
                {template.layout === "strip" ? <label className="field">
                  <span>صور المعرض — رابط صورة في كل سطر (لحد ٦ صور)</span>
                  <textarea rows={4} dir="ltr" maxLength={900} value={draft.gallery} placeholder="https://..." onFocus={() => setActive("gallery")} onChange={(event) => update({ gallery: event.target.value })} />
                </label> : null}
                <a className="btn-ghost justify-center" target="_blank" rel="noreferrer" href={`/preview/${template.id}`}>معاينة القالب كاملة ↗</a>
              </div>
            ) : null}
          </details> : null}
                    {step === 2 && template.id !== "garden-classic" ? <div className="mt-4"><FontPicker arabicFont={draft.arabicFont || "Amiri"} englishFont={draft.englishFont || "Cormorant Garamond"} onArabicChange={(arabicFont) => update({ arabicFont })} onEnglishChange={(englishFont) => update({ englishFont })} /></div> : null}
          {error ? <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-800" role="alert">{error}</p> : null}
          <div className="mt-7 hidden items-center justify-between border-t border-[#f3e6e9] pt-5 lg:flex">
            <button type="button" className="text-sm font-bold text-[#a64257]" onClick={() => setStep((value) => Math.max(0, value - 1))} disabled={step === 0}>{isEnglish ? "Back" : "رجوع"}</button>
            <p className="text-sm text-[#806b70]">{isEnglish ? `Step ${step + 1} of 3` : `الخطوة ${step + 1} من 3`}</p>
            <button type="button" className="btn-gold" onClick={nextStep}>{step === 2 || template.id === "garden-classic" ? "كمل للطلب ←" : "التالي ←"}</button>
          </div>
        </section>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#f0dce1] bg-white/95 p-3 pb-[max(env(safe-area-inset-bottom),12px)] shadow-[0_-8px_26px_rgba(74,45,51,.09)] backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2">
          <button type="button" onClick={() => { setError(""); setStep((value) => Math.max(0, value - 1)); }} disabled={step === 0} className="min-h-11 shrink-0 rounded-full border border-[#efd5dc] px-4 text-xs font-bold text-[#a64257] disabled:opacity-35">رجوع</button>
          <div className="min-w-0 flex-1 text-center"><p className="text-[11px] text-[#806b70]">الخطوة {step + 1} من 3</p><p className="truncate text-xs font-extrabold text-[#4a2d33]">{selectedPackage.name} · {money(selectedPackage.price)}</p></div>
          <button type="button" className="btn-gold min-h-11 shrink-0 px-4 text-xs" onClick={nextStep}>{step === 2 ? "مراجعة الطلب ←" : "التالي ←"}</button>
        </div>
      </div>
    </main>
  )
}
