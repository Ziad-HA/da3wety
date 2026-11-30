import { useEffect, useRef, useState } from "react"

/** تجهيز فيديو الستوري من السيرفر وبعدين مشاركته أو حفظه. */
export function StoryVideo({ code, en = false, onFail }: { code: string; en?: boolean; onFail: () => void }) {
  const [busy, setBusy] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [url, setUrl] = useState("")
  const [error, setError] = useState("")
  const alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  useEffect(() => () => { if (url) URL.revokeObjectURL(url) }, [url])
  // بنبدأ التجهيز أول ما الصفحة تفتح، إلا لو العميل مفعّل توفير البيانات
  const started = useRef(false)
  useEffect(() => {
    if (started.current || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return
    started.current = true
    void prepare()
  }, [])

  async function prepare() {
    setBusy(true)
    setError("")
    try {
      const response = await fetch(`/api/story-video?code=${encodeURIComponent(code)}`)
      if (!response.ok || !response.headers.get("content-type")?.startsWith("video/")) throw new Error(String(response.status))
      const blob = await response.blob()
      if (!alive.current) return
      setFile(new File([blob], "da3wety-story.mp4", { type: "video/mp4" }))
      setUrl(URL.createObjectURL(blob))
    } catch {
      setError(en ? "Couldn't prepare the video. Try again, or download the image." : "مقدرناش نجهّز الفيديو. جرّب تاني، أو حمّل الصورة.")
      onFail()
    } finally {
      setBusy(false)
    }
  }

  const canShare = Boolean(file && navigator.canShare?.({ files: [file] }))

  if (url && file) {
    return (
      <div className="grid gap-3">
        <video className="story-video" src={url} controls playsInline preload="metadata" />
        {canShare ? (
          <button type="button" className="btn-gold w-full" onClick={() => navigator.share({ files: [file] }).catch(() => {})}>
            {en ? "Share to status / story ✨" : "شارك على ستوري واتساب أو انستا ✨"}
          </button>
        ) : null}
        <a className={canShare ? "btn-ghost w-full" : "btn-gold w-full"} href={url} download={file.name}>
          {en ? "Save video ⬇️" : "احفظ الفيديو ⬇️"}
        </a>
      </div>
    )
  }

  return (
    <div className="grid gap-2">
      <button type="button" className="btn-gold w-full" onClick={prepare} disabled={busy}>
        {busy ? (en ? "Preparing your video…" : "بنجهّز الفيديو… ⏳") : (en ? "Download story video 🎬" : "حمّل فيديو الستوري 🎬")}
      </button>
      {busy ? <div className="story-progress" role="status"><i /><span>{en ? "This can take up to a minute. Keep the page open." : "ممكن ياخد لحد دقيقة، سيب الصفحة مفتوحة."}</span></div> : null}
      {error ? <p className="text-sm text-red-800" role="alert">{error}</p> : null}
    </div>
  )
}
