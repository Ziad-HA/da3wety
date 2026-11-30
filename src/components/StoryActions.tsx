import { useRef, useState } from "react"
import { invitePath } from "../lib/codec"
import { downloadStory, fileName } from "../lib/download"
import { mapLink } from "../lib/maps"
import { shareText } from "../lib/shareText"
import { StoryVideo } from "./StoryVideo"
import type { InviteDraft } from "../types"
import { Invitation } from "./Invitation"

export function StoryActions({ draft, code, language = "ar", storyOnly = false }: { draft: InviteDraft; code: string; language?: "ar" | "en"; storyOnly?: boolean }) {
  const en = language === "en"
  const sheet = useRef<HTMLDivElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [copied, setCopied] = useState(false)
  const [videoFailed, setVideoFailed] = useState(false)
  // فيديو الستوري لصاحب الدعوة بس، وللقوالب اللي ليها فيديو
  const video = !storyOnly && ["burgundy-velvet", "pearl-shell", "garden-gate"].includes(draft.templateId)
  const link = `${window.location.origin}${invitePath(code)}`

  async function save() {
    if (!sheet.current) return
    setBusy(true)
    setError("")
    try {
      await downloadStory(sheet.current, fileName(draft.groom, draft.bride))
    } catch {
      setError(en ? "Download is unavailable in this browser. Try Chrome or take a screenshot." : "التحميل متعطل في المتصفح ده. افتح الدعوة من كروم، أو صوّر الشاشة.")
    } finally {
      setBusy(false)
    }
  }

  async function share() {
    const text = `${shareText(draft, en)}\n${link}`
    if (navigator.share) {
      try {
        await navigator.share({ title: `دعوة ${draft.groom} و${draft.bride}`, text })
        return
      } catch {
        /* المستخدم قفل نافذة المشاركة */
      }
    }
    await navigator.clipboard.writeText(text)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  const mapHref = mapLink(draft)

  return (
    <div className="grid gap-3">
      <div className="export-stage" aria-hidden="true">
        <div ref={sheet} className="export-sheet">
          <Invitation draft={draft} />
        </div>
      </div>
      {video ? <StoryVideo code={code} en={en} onFail={() => setVideoFailed(true)} /> : null}
      {video && !videoFailed ? null : <button type="button" className="btn-gold w-full" onClick={save} disabled={busy}>
        {busy ? (en ? "Preparing image..." : "بنجهّز الصورة...") : (en ? "Download invitation story" : "حمّل ستوري واتساب")}
      </button>}
      {/* في صفحة الضيف المشاركة والخريطة موجودين فوق، فمبنكررهمش */}
      {storyOnly ? null : <>
      <button type="button" className="btn-dark w-full" onClick={share}>
        {copied ? (en ? "Link copied" : "اللينك اتنسخ") : (en ? "Share invitation" : "ابعت الدعوة")}
      </button>
      <a className="btn-ghost w-full" href={mapHref} target="_blank" rel="noreferrer">
        {en ? "Open venue map" : "افتح المكان على الخريطة"}
      </a>
      </>}
      {error ? (
        <p className="text-sm text-red-800" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}
