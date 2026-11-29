import { useEffect, useRef, useState } from "react"
import type { PointerEvent as ReactPointerEvent } from "react"
import type { InviteDraft } from "../types"

export function PhotoMoments({ draft, preview = false, en = false }: { draft: InviteDraft; preview?: boolean; en?: boolean }) {
  const [broken, setBroken] = useState("")
  const [revealed, setRevealed] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const src = draft.photoOne || draft.photoTwo
  const photo = src !== broken ? src : ""
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !photo || revealed) return
    const context = canvas.getContext("2d")
    if (!context) return
    const drawCover = () => {
      const rect = canvas.getBoundingClientRect()
      const ratio = window.devicePixelRatio || 1
      canvas.width = Math.max(1, Math.round(rect.width * ratio))
      canvas.height = Math.max(1, Math.round(rect.height * ratio))
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      const gradient = context.createLinearGradient(0, 0, rect.width, rect.height)
      gradient.addColorStop(0, "#d9c5a4"); gradient.addColorStop(.5, "#f5e9d5"); gradient.addColorStop(1, "#c6a77c")
      context.fillStyle = gradient; context.fillRect(0, 0, rect.width, rect.height)
      context.strokeStyle = "rgba(130,94,57,.35)"; context.lineWidth = 1
      for (let i=0;i<rect.width+rect.height;i+=18) { context.beginPath(); context.moveTo(i,0); context.lineTo(0,i); context.stroke() }
      context.globalCompositeOperation = "source-over"
      context.fillStyle = "#755b42"; context.textAlign = "center"; context.font = "600 15px sans-serif"
      context.fillText(en ? "SCRATCH HERE" : "اخدش هنا واكتشف الصورة", rect.width/2, rect.height/2)
      context.font = "26px sans-serif"; context.fillText("✧", rect.width/2, rect.height/2-28)
    }
    drawCover()
    const observer = new ResizeObserver(drawCover); observer.observe(canvas)
    return () => observer.disconnect()
  }, [photo, revealed, en])
  function scratch(event: ReactPointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current
    const context = canvas?.getContext("2d")
    if (!canvas || !context) return
    const rect = canvas.getBoundingClientRect()
    const x = event.clientX - rect.left, y = event.clientY - rect.top
    context.globalCompositeOperation = "destination-out"
    context.beginPath(); context.arc(x, y, 25, 0, Math.PI*2); context.fill()
    if (event.type === "pointerdown") { drawing.current = true; canvas.setPointerCapture(event.pointerId) }
    const pixels = context.getImageData(0,0,canvas.width,canvas.height).data
    let clear = 0
    for (let i=3;i<pixels.length;i+=32) if (pixels[i]===0) clear++
    if (clear > pixels.length/32*.34) setRevealed(true)
  }
  if (!photo && !preview) return null
  return (
    <section className="photo-moments">
      <div className="photo-moments-frame">
        {photo ? <div className={`photo-scratch-card ${revealed ? "is-revealed" : ""}`}>
          <img src={photo} alt={en ? "Couple photo" : "صورة العروسين"} loading="lazy" onError={() => setBroken(photo)} />
          {!revealed ? <canvas ref={canvasRef} className="photo-scratch-layer" onPointerDown={scratch} onPointerMove={(event) => { if (drawing.current && event.buttons) scratch(event) }} onPointerUp={() => { drawing.current = false }} onPointerCancel={() => { drawing.current = false }} aria-label={en ? "Scratch to reveal the photo" : "اخدش هنا لإظهار الصورة"} /> : null}
        </div> : <div className="photo-moments-empty photo-scratch-placeholder"><span aria-hidden="true">✧</span>{en ? "SCRATCH HERE" : "اخدش هنا واكتشف الصورة"}</div>}
      </div>
      {!photo ? <p className="photo-moments-note">{en ? "Your photo will appear here after upload." : "الصورة هتظهر هنا بعد إضافتها للدعوة."}</p> : !revealed ? <p className="photo-moments-note">{en ? "Scratch gently to reveal the photo." : "اخدش بإصبعك أو بالماوس واكتشف الصورة."}</p> : null}
    </section>
  )
}
