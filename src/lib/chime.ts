/** صوت فتح ناعم بالكود (من غير ملفات). الكتم محفوظ في المتصفح. */
const KEY = "da3-open-sound"
export const soundMuted = () => { try { return localStorage.getItem(KEY) === "off" } catch { return false } }
export const setSoundMuted = (muted: boolean) => { try { localStorage.setItem(KEY, muted ? "off" : "on") } catch { /* مش مهم */ } }

export function playOpenChime() {
  if (soundMuted()) return
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctx) return
    const ctx = new Ctx()
    const now = ctx.currentTime
    ;[523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = "sine"
      osc.frequency.value = freq
      const start = now + i * 0.11
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(0.11, start + 0.03)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.4)
      osc.connect(gain).connect(ctx.destination)
      osc.start(start)
      osc.stop(start + 1.5)
    })
    window.setTimeout(() => ctx.close().catch(() => undefined), 2200)
  } catch { /* الصوت مش أساسي */ }
}
