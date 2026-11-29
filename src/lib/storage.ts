import { activeTemplates, draftFor, getTemplate, isTemplateId } from "../data"
import { getPackage, type PackageId } from "../config"
import type { InviteDraft } from "../types"

export const DRAFT_KEY = "zaffa-draft"
const SELECTED_PACKAGE_KEY = "da3wetna-selected-package"

export function readDraft(): InviteDraft | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY) ?? sessionStorage.getItem(DRAFT_KEY)
    if (!raw) return null
    const data = JSON.parse(raw) as InviteDraft
    if (!data || !isTemplateId(data.templateId)) return null
    localStorage.setItem(DRAFT_KEY, JSON.stringify(data))
    return { ...draftFor(getTemplate(data.templateId)!), ...data,
      rsvpPhone: typeof data.rsvpPhone === "string" ? data.rsvpPhone : "",
      mapUrl: typeof data.mapUrl === "string" ? data.mapUrl : "",
      venueAddress: typeof data.venueAddress === "string" ? data.venueAddress : "",
      venueLat: typeof data.venueLat === "number" && Number.isFinite(data.venueLat) ? data.venueLat : null,
      venueLng: typeof data.venueLng === "number" && Number.isFinite(data.venueLng) ? data.venueLng : null,
      musicUrl: typeof data.musicUrl === "string" ? data.musicUrl : draftFor(getTemplate(data.templateId)!).musicUrl,
      photoOne: typeof data.photoOne === "string" ? data.photoOne : "",
      photoTwo: typeof data.photoTwo === "string" ? data.photoTwo : "",
      program: typeof data.program === "string" ? data.program : "",
      gallery: typeof data.gallery === "string" ? data.gallery : "",
      story: typeof data.story === "string" ? data.story : "",
      faq: typeof data.faq === "string" ? data.faq : "",
      dressCode: typeof data.dressCode === "string" ? data.dressCode : "",
    }
  } catch {
    return null
  }
}

export function clearDraft() {
  try { localStorage.removeItem(DRAFT_KEY) } catch { /* storage may be unavailable */ }
  try { sessionStorage.removeItem(DRAFT_KEY) } catch { /* storage may be unavailable */ }
}

export function writeDraft(draft: InviteDraft) {
  try { localStorage.setItem(DRAFT_KEY, JSON.stringify(draft)) } catch {
    console.warn("تعذر حفظ المسودة محليًا. تأكد من مساحة التخزين المتاحة.")
  }
}

export function initDraft(id: string | undefined): InviteDraft {
  const template = getTemplate(id) ?? activeTemplates[0]
  const saved = readDraft()
  if (saved && saved.templateId === template.id) return saved
  const fresh = draftFor(template)
  // قالب الزمردي بيفتح فاضي عشان العميل يكتب بياناته (الأسماء التجريبية في المعاينة بس).
  if (template.id === "emerald-fern") return { ...fresh, groom: "", bride: "", date: "", time: "", venue: "", city: "" }
  return fresh
}

export function readSelectedPackage(): PackageId {
  try {
    const value = localStorage.getItem(SELECTED_PACKAGE_KEY) ?? sessionStorage.getItem(SELECTED_PACKAGE_KEY)
    if (value) localStorage.setItem(SELECTED_PACKAGE_KEY, value)
    return getPackage(value).id
  } catch {
    return "single"
  }
}

export function selectPackage(id: PackageId) {
  localStorage.setItem(SELECTED_PACKAGE_KEY, id)
}
export function makeOrderId(): string {
  return `DA3-${Math.floor(100000000 + Math.random() * 900000000)}`
}

export function draftReady(draft: InviteDraft): boolean {
  return Boolean(draft.groom.trim() && draft.bride.trim() && draft.date && draft.venue.trim())
}

const OWNER_TOKEN_KEY = "da3wetna-owner-token"

export function readOwnerToken(): string {
  try { return localStorage.getItem(OWNER_TOKEN_KEY) ?? "" } catch { return "" }
}
export function writeOwnerToken(token: string) {
  try { localStorage.setItem(OWNER_TOKEN_KEY, token) } catch { /* التخزين مقفول */ }
}
