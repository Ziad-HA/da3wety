import { PetalRain } from "./PetalRain"

const hearts = Array.from({ length: 9 }, (_, i) => ({ left: (i * 29 + 7) % 96, size: 12 + (i % 4) * 5, delay: (i * 1.7) % 9, duration: 11 + (i % 5) * 2 }))
const sparks = Array.from({ length: 12 }, (_, i) => ({ left: (i * 41 + 13) % 100, top: (i * 23 + 9) % 92, delay: (i * 0.7) % 5 }))

/** طبقة رومانسية ثابتة فوق الدعوة: ورد نازل وقلوب طالعة ولمعة بتنبض. مش بتمسك لمس. */
export function AmbientRomance() {
  return (
    <div className="ambient-romance" aria-hidden="true">
      <PetalRain />
      {hearts.map((h, i) => <b key={`h${i}`} className="amb-heart" style={{ left: `${h.left}%`, fontSize: h.size, animationDelay: `${h.delay}s`, animationDuration: `${h.duration}s` }}>♥</b>)}
      {sparks.map((s, i) => <i key={`s${i}`} className="amb-spark" style={{ left: `${s.left}%`, top: `${s.top}%`, animationDelay: `${s.delay}s` }}>✦</i>)}
    </div>
  )
}
