import { useState } from "react"
import { mapLink } from "../lib/maps"
import type { InviteDraft } from "../types"
import { CurtainHero } from "./Curtain"
import { InviteAdditions, InviteParents } from "./InviteAdditions"
import { Invitation } from "./Invitation"
import { InviteScrollFX, type FxVariant } from "./InviteScrollFX"
import { PhotoMoments } from "./PhotoMoments"
import { downloadIcs } from "./SiteInvite"
import { VenueMap } from "./VenueMap"

type Props = {
  draft: InviteDraft
  language?: "ar" | "en"
  preview?: boolean
  inviteId?: string | null
  guestName?: string
  shareUrl: string
}

const fxVariant: Record<string, FxVariant> = { "burgundy-velvet": "velvet", "pearl-shell": "pearl", "garden-gate": "garden" }

const palette = { paper: "#f8efdc", ink: "#4d101c", gold: "#b8904f", soft: "#7d5a52" }

/** صفحة دعوة الستارة كاملة: الفيديو ثم الكارت ثم التفاصيل. */
export function CurtainInvite({ draft, language = "ar", preview = false, inviteId, guestName = "", shareUrl }: Props) {
  const en = language === "en"
  const [copied, setCopied] = useState(false)
  const location = mapLink(draft)
  const story = draft.story.split("\n").filter((line) => line.trim())

  async function copyLocation() {
    try {
      await navigator.clipboard.writeText(location)
      setCopied(true)
    } catch {
      window.prompt(en ? "Copy the location link" : "انسخ رابط اللوكيشن", location)
    }
  }

  return (
    <>
    <div className={`curtain-page theme-${draft.templateId}`} dir={en ? "ltr" : "rtl"} lang={language}>
      <CurtainHero draft={draft} en={en} />
      {guestName ? <p className="curtain-guest">{en ? `Welcome ${guestName}` : `أهلًا ${guestName}، مستنيينك تشاركنا فرحتنا`}</p> : null}
      <Invitation draft={draft} en={en} />
      <InviteParents draft={draft} language={language} palette={palette} />

      {story.length ? (
        <section className="curtain-panel">
          <h2>{en ? "Our story" : "حكايتنا"}</h2>
          {story.map((line, index) => <p key={index}>{line}</p>)}
        </section>
      ) : null}
      <PhotoMoments draft={draft} en={en} />

      <section className="curtain-panel">
        <h2>{en ? "Where we celebrate" : "مكان الفرح"}</h2>
        <p>{draft.venueAddress || [draft.venue, draft.city].filter(Boolean).join(" — ")}</p>
        <VenueMap draft={draft} />
        <div className="curtain-actions">
          <a href={location} target="_blank" rel="noreferrer">{en ? "Open map" : "افتح اللوكيشن"}</a>
          <button type="button" onClick={copyLocation}>{copied ? (en ? "Copied" : "اتنسخ") : (en ? "Copy location" : "انسخ اللوكيشن")}</button>
          {draft.date ? <button type="button" onClick={() => downloadIcs(draft)}>{en ? "Add to calendar" : "أضف للتقويم"}</button> : null}
        </div>
      </section>

      <InviteAdditions draft={draft} language={language} preview={preview} inviteId={inviteId} guestName={guestName} shareUrl={shareUrl} palette={palette} showParents={false} />

      <section className="curtain-closing">
        <h2>{en ? "We can’t wait to see you" : "في انتظاركم"}</h2>
        <p>{en ? "Having you with us is the best gift." : "وجودكم وسطنا هو أجمل هدية لينا"}</p>
      </section>
    </div>
    <InviteScrollFX variant={fxVariant[draft.templateId] ?? "velvet"} />
    </>
  )
}
