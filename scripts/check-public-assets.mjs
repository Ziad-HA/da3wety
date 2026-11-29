import fs from "node:fs"
import path from "node:path"

const root = process.cwd()
const publicRoot = path.join(root, "public")
const sourceRoots = ["src", "api"]
const extensions = new Set([".ts", ".tsx", ".js", ".jsx", ".css", ".html"])
const assetExtensions = new Set([".jpg", ".jpeg", ".png", ".webp", ".mp3", ".wav", ".mp4", ".svg"])
const references = new Map()

function walk(directory) {
  if (!fs.existsSync(directory)) return []
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(directory, entry.name)
    return entry.isDirectory() ? walk(full) : [full]
  })
}

function addReference(reference, source) {
  const clean = decodeURIComponent(reference.split(/[?#]/, 1)[0]).replace(/^\/+/, "")
  if (!clean || !assetExtensions.has(path.extname(clean).toLowerCase())) return
  const existing = references.get(clean) ?? new Set()
  existing.add(source)
  references.set(clean, existing)
}

const sourceFiles = sourceRoots.flatMap((directory) => walk(path.join(root, directory)))
  .concat([path.join(root, "index.html")])
  .filter((file) => extensions.has(path.extname(file).toLowerCase()))

for (const file of sourceFiles) {
  const source = path.relative(root, file).replaceAll(path.sep, "/")
  const content = fs.readFileSync(file, "utf8")
  const pattern = /(?:["'(]|url\()\s*(\/[^"')\s?#]+\.(?:jpg|jpeg|png|webp|mp3|wav|mp4|svg))/gi
  for (const match of content.matchAll(pattern)) addReference(match[1], source)
}

// Paths assembled dynamically at runtime.
for (const theme of ["royal-blue", "emerald-fern", "burgundy-velvet", "magnolia-ivory"]) {
  for (const file of ["envelope_closed.jpg", "flap.webp", "liner.jpg", "pocket.webp", "seal.webp"]) {
    addReference("/envelopes/" + theme + "/" + file, "RealisticEnvelopeOpening (dynamic theme path)")
  }
}
for (const pair of [["chateau", 36], ["vaux", 36]]) {
  for (let index = 0; index < pair[1]; index += 1) {
    const frame = String(index).padStart(2, "0")
    addReference("/" + pair[0] + "/opening/frame_" + frame + ".jpg", pair[0] + " opening animation (generated frame path)")
  }
}

// Invite preview images are selected from this server-side allowlist at runtime.
const invitePagePath = path.join(root, "api/invite-page.ts")
if (fs.existsSync(invitePagePath)) {
  const invitePage = fs.readFileSync(invitePagePath, "utf8")
  const allowlist = invitePage.match(/const TEMPLATES = new Set\(\[([\s\S]*?)\]\)/)
  if (allowlist) {
    for (const match of allowlist[1].matchAll(/"([^"]+)"/g)) {
      addReference("/og/" + match[1] + ".jpg", "api/invite-page.ts (dynamic Open Graph image)")
    }
  }
}
addReference("/og/da3wety.jpg", "api/invite-page.ts (fallback Open Graph image)")

const missing = []
for (const [asset, sources] of references) {
  if (!fs.existsSync(path.join(publicRoot, asset))) missing.push({ asset, sources: [...sources] })
}

if (missing.length) {
  console.error("Missing public assets referenced by the app:")
  for (const item of missing) console.error("- /" + item.asset + " (referenced by " + item.sources.join(", ") + ")")
  process.exitCode = 1
} else {
  console.log("Asset check passed: " + references.size + " referenced public assets exist.")
}
