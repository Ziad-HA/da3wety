/** ورد وبتلات بتنزل ورا الكلام. الألوان من متغيرات CSS (--petal-a / --petal-b) حسب القالب. */
const items = Array.from({ length: 22 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  size: 12 + ((i * 7) % 5) * 4,
  duration: 9 + ((i * 5) % 7),
  delay: 1.2 + ((i * 13) % 90) / 10,
  sway: 14 + ((i * 11) % 5) * 8,
  rose: i % 4 === 0,
}))

export function PetalRain() {
  return (
    <div className="petal-rain" aria-hidden="true">
      {items.map((item, i) => (
        <i
          key={i}
          className={item.rose ? "is-rose" : "is-petal"}
          style={{ left: `${item.left}%`, width: item.size, height: item.rose ? item.size : item.size * 1.25, animationDuration: `${item.duration}s`, animationDelay: `${item.delay}s`, ["--sway" as string]: `${item.sway}px` }}
        />
      ))}
    </div>
  )
}
