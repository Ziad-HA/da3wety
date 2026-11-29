import type { CSSProperties } from "react"

/** بتلات ورد بتنزل بهدوء فوق صفحة الدعوة (للزينة بس). */
export function RomanticPetals() {
  return (
    <div className="rose-petals" aria-hidden="true">
      {Array.from({ length: 10 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 37 + 6) % 96}%`, "--size": `${9 + (i % 4) * 3}px`, animationDuration: `${11 + (i % 5) * 2}s`, animationDelay: `${-i * 2.3}s` } as CSSProperties} />
      ))}
    </div>
  )
}
