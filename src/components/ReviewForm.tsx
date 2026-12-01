import { useState, type FormEvent } from "react"
import { sendReview } from "../lib/siteApi"

export function ReviewForm({ token, en = false }: { token: string; en?: boolean }) {
  const [name, setName] = useState("")
  const [text, setText] = useState("")
  const [rating, setRating] = useState(5)
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle")

  async function submit(event: FormEvent) {
    event.preventDefault()
    setState("busy")
    setState((await sendReview({ token, name, body: text, rating })) === 201 ? "done" : "error")
  }

  if (state === "done") return <p role="status" className="mt-6 rounded-[24px] bg-[#f2faf5] p-5 text-center font-bold text-[#176447]">{en ? "Thank you! Your review will appear after a quick check." : "شكراً ليك 🤍 رأيك وصل وهيظهر في الموقع بعد المراجعة."}</p>
  return (
    <form onSubmit={submit} className="mt-6 rounded-[24px] border border-[#f0dce1] bg-white p-5 text-start">
      <h2 className="font-display text-2xl text-[#4a2d33]">{en ? "Tell us what you think" : "قولنا رأيك في دعوتي"}</h2>
      <p className="mt-1 text-xs leading-6 text-[#806b70]">{en ? "Your name and review may be shown on our home page." : "اسمك ورأيك ممكن يظهروا في الصفحة الرئيسية."}</p>
      <div className="mt-3 flex gap-1" role="radiogroup" aria-label={en ? "Rating" : "التقييم"}>
        {[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n}`} onClick={() => setRating(n)} className={`h-11 w-11 text-2xl ${n <= rating ? "text-[#c8932f]" : "text-[#e0d3c0]"}`}>★</button>)}
      </div>
      <input required minLength={2} maxLength={40} value={name} onChange={(e) => setName(e.target.value)} placeholder={en ? "Your name" : "اسمك"} aria-label={en ? "Your name" : "اسمك"} className="mt-3 min-h-11 w-full rounded-xl border border-[#ead9dd] bg-white px-3 text-sm" />
      <textarea required minLength={5} maxLength={400} rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder={en ? "Your review" : "اكتب رأيك هنا…"} aria-label={en ? "Your review" : "رأيك"} className="mt-2 w-full rounded-xl border border-[#ead9dd] bg-white p-3 text-sm" />
      {state === "error" ? <p role="alert" className="mt-2 text-xs font-bold text-red-700">{en ? "Could not send. Try again later." : "متبعتش، جرّب تاني بعد شوية."}</p> : null}
      <button type="submit" disabled={state === "busy"} className="btn-gold mt-3 min-h-11 disabled:opacity-50">{en ? "Send review" : "ابعت رأيك"}</button>
    </form>
  )
}
