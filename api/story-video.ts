import { execFile } from "node:child_process"
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { promisify } from "node:util"
import ffmpeg from "ffmpeg-static"
import { arabicDate, asset, names, render, text } from "./_lib/art.js"
import { metaFor, type Meta } from "./_lib/invite-meta.js"
import { clientIp, limited, param, send, type Req, type Res } from "./_lib/http.js"

const run = promisify(execFile)

type Story = Meta & { time?: string; city?: string; musicUrl?: string }
/** فيديوهات كل قالب: الانترو (لو فيه) وبعده العروسين. */
const CLIPS: Record<string, { intro?: [string, number]; couple: [string, number] }> = {
  "burgundy-velvet": { couple: ["burgundy.mp4", 8] },
  "pearl-shell": { intro: ["pearl-open-short.mp4", 4.08], couple: ["pearl-couple.mp4", 8] },
  "garden-gate": { intro: ["garden-open.mp4", 4.4], couple: ["garden-couple.mp4", 4.2] },
}

const png = (body: string) => render(`<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280">${body}</svg>`).asPng()
const shade = (id: string, from: number, to: number) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14070a" stop-opacity="${from}"/><stop offset="1" stop-color="#14070a" stop-opacity="${to}"/></linearGradient></defs>`

function arabicTime(value = ""): string {
  const [h, m] = value.split(":").map(Number)
  return Number.isFinite(h) && Number.isFinite(m) ? new Intl.DateTimeFormat("ar-EG", { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).format(Date.UTC(2000, 0, 1, h, m)) : ""
}

function overlays(story: Story) {
  const invited = png(`${shade("a", 0, 0.7)}<rect y="880" width="720" height="400" fill="url(#a)"/>${text(360, 1130, 76, "أنتم مدعوون", { font: "Aref Ruqaa, Amiri" })}`)
  const top = names(story.groom, story.bride, 720, 190, 88)
  const couple = png(`${shade("b", 0.75, 0)}<rect width="720" height="430" fill="url(#b)"/>${text(360, 96, 34, "بمشاركة العائلتين")}${top.svg}${text(360, top.bottom + 76, 34, arabicDate(story.date))}`)
  const middle = names(story.groom, story.bride, 720, 470, 96)
  const place = [story.venue, story.city].filter(Boolean).join(" — ").slice(0, 60)
  const y = middle.bottom + 110
  const details = png(`<rect width="720" height="1280" fill="#14070a" fill-opacity="0.72"/>
<rect x="38" y="150" width="644" height="980" rx="30" fill="none" stroke="#e9c77f" stroke-opacity="0.7" stroke-width="2"/>
${text(360, 270, 52, "فرحتنا مش هتكمل غير بيكم", { font: "Aref Ruqaa, Amiri" })}
${text(360, 345, 36, "مستنيينكم في فرحنا")}
${middle.svg}
${text(360, y, 40, arabicDate(story.date, true))}
${text(360, y + 70, 38, arabicTime(story.time))}
${text(360, y + 145, Math.min(40, Math.floor(1100 / Math.max(place.length, 1))), place)}
${text(360, 1070, 28, "دعوتي · da3wety.vercel.app", { fill: "#e9c77f" })}`)
  return { invited, couple, details }
}

/** أنشودة الموقع أو ملف العميل المرفوع على التخزين بس: مبنسحبش أي لينك تاني من السيرفر. */
function musicInput(url = ""): string {
  if (/^\/audio\/[A-Za-z0-9%_-]+\.mp3$/.test(url)) return asset("public", "audio", decodeURIComponent(url.slice("/audio/".length)))
  const storage = `${(process.env.SUPABASE_URL ?? "").replace(/\/+$/, "")}/storage/v1/object/public/invitation-media/audio/`
  return storage.startsWith("https://") && url.startsWith(storage) && !url.includes("..") ? url : ""
}

export async function buildStory(story: Story): Promise<Buffer> {
  const clips = CLIPS[story.templateId]
  const dir = await mkdtemp(join(tmpdir(), "story-"))
  try {
    const art = overlays(story)
    await Promise.all(Object.entries(art).map(([name, data]) => writeFile(join(dir, `${name}.png`), data)))
    const FADE = 0.6
    const coupleLength = clips.couple[1]
    const namesEnd = coupleLength + 1.2 // الأسامي بتفضل شوية على آخر لقطة
    const body = namesEnd + 4.5 // وبعدها كارت التفاصيل
    const total = (clips.intro ? clips.intro[1] - FADE : 0) + body
    const still = (file: string, length: number) => ["-loop", "1", "-framerate", "24", "-t", length.toFixed(2), "-i", join(dir, file)]
    const fit = "scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,fps=24,setsar=1,format=yuv420p"
    const inputs: string[] = ["-i", asset("public", "curtain", clips.couple[0]), ...still("couple.png", body), ...still("details.png", body)]
    const filters = [
      `[0:v]${fit},tpad=stop_mode=clone:stop_duration=${(body - coupleLength).toFixed(2)},trim=duration=${body.toFixed(2)}[base]`,
      `[1:v]format=rgba,fade=t=in:st=0.6:d=0.8:alpha=1,fade=t=out:st=${(namesEnd - 0.5).toFixed(2)}:d=0.5:alpha=1[n]`,
      `[2:v]format=rgba,fade=t=in:st=${namesEnd.toFixed(2)}:d=0.8:alpha=1[d]`,
      `[base][n]overlay=shortest=0[with]`,
      `[with][d]overlay,format=yuv420p,settb=AVTB[main]`,
    ]
    let last = "main"
    let count = 3
    if (clips.intro) {
      const length = clips.intro[1]
      inputs.push("-i", asset("public", "curtain", clips.intro[0]), ...still("invited.png", length))
      filters.push(
        `[3:v]${fit}[open]`,
        `[4:v]format=rgba,fade=t=out:st=1.6:d=0.6:alpha=1[i]`,
        `[open][i]overlay=eof_action=pass,format=yuv420p,settb=AVTB[first]`,
        `[first][main]xfade=transition=fade:duration=${FADE}:offset=${(length - FADE).toFixed(2)}[all]`,
      )
      last = "all"
      count = 5
    }
    const music = musicInput(story.musicUrl)
    const audio: string[] = []
    if (music) {
      inputs.push("-i", music)
      filters.push(`[${count}:a]atrim=duration=${total.toFixed(2)},afade=t=out:st=${(total - 1.5).toFixed(2)}:d=1.5[a]`)
      audio.push("-map", "[a]", "-c:a", "aac", "-b:a", "96k")
    }
    const out = join(dir, "story.mp4")
    // معدل البت محدود عشان الملف يفضل أقل من حد رد Vercel (٤٫٥ ميجا)
    await run(ffmpeg as unknown as string, ["-y", "-loglevel", "error", ...inputs, "-filter_complex", filters.join(";"), "-map", `[${last}]`, ...audio,
      "-c:v", "libx264", "-preset", "veryfast", "-crf", "24", "-maxrate", "1700k", "-bufsize", "3400k", "-pix_fmt", "yuv420p", "-t", total.toFixed(2), "-movflags", "+faststart", out], { timeout: 120_000 })
    return await readFile(out)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
}

/** فيديو الستوري الكامل: الانترو ثم العروسين بالأسامي ثم التفاصيل. ?code=<كود دعوة متفعلة>  أو  ?demo=<اسم القالب> بأسامي تجريبية ثابتة. */
export default async function handler(req: Req, res: Res) {
  if (req.method !== "GET") return send(res, 405, { error: "method" })
  if (limited(`story:${clientIp(req)}:${param(req, "code") || param(req, "demo")}`, 12, 3600_000) || limited(`story:${clientIp(req)}`, 60, 3600_000)) return send(res, 429, { error: "slow_down" })
  const demo = param(req, "demo")
  const meta = demo
    ? { groom: "محمد", bride: "ليلى", templateId: demo, date: "2027-01-15", time: "19:00", venue: "قاعة الماسة", city: "الإسكندرية", musicUrl: "" }
    : (await metaFor(param(req, "code"))) as Story | null
  if (!meta || !CLIPS[meta.templateId]) return send(res, 404, { error: "not_found" })
  try {
    const video = await buildStory(meta)
    res.setHeader("Content-Type", "video/mp4")
    res.setHeader("Content-Disposition", 'inline; filename="da3wety-story.mp4"')
    res.setHeader("X-Robots-Tag", "noindex")
    res.setHeader("Cache-Control", demo ? "public, max-age=3600, s-maxage=86400" : "private, max-age=300")
    res.status(200).send(video as unknown as string)
  } catch (error) {
    console.error("story-video", error)
    return send(res, 500, { error: "server" })
  }
}
