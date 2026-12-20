import type { InviteDraft, Template, TemplateId } from "./types"

export const templates: Template[] = [
  {
    id: "garden-classic",
    name: "حديقة العشاق",
    blurb: "ظرف عاجي بختم شمع أخضر ودعوة نباتية مستوحاة من الحدائق والقصور",
    category: "فرح",
    isNew: true,
    layout: "site",
    frame: "arch",
    ornament: "sprig",
    groom: "كريم",
    bride: "نور",
    venue: "حديقة القصر",
    time: "17:30",
    vars: { paper: "#F2EFE3", ink: "#35523F", gold: "#9A9B7C", soft: "#7C8067", shell: "#E8E4D7" },
    envelope: { body: ["#F8F5EB", "#E8E3D5"], flap: ["#FFFDF6", "#E8E4D7"], liner: "#F2EFE3", linerPattern: "plain", seal: "#829174", sealKind: "initials", flapShape: "deep" },
  },
  {
    id: "calla",
    name: "زهور الكالا",
    blurb: "عاجي هادي وخطوط زهور ناعمة",
    category: "فرح",
    isNew: true,
    frame: "paper",
    ornament: "calla",
    groom: "آدم",
    bride: "ليلى",
    venue: "حديقة الأوركيد",
    time: "18:00",
    vars: { paper: "#FFFCFA", ink: "#633C47", gold: "#B83B50", soft: "#9A7680", shell: "#F4E3E8" },
    envelope: { body: ["#FBEFF1", "#EBCBD3"], flap: ["#FFF7F8", "#EFD3DA"], liner: "#F9DFE5", linerPattern: "diamonds", seal: "#B83B50", sealKind: "flower", flapShape: "round" },
  },
  {
    id: "envelope",
    name: "ظرف الورد",
    blurb: "ظرف عنابي وبطاقة كريمي",
    category: "خطوبة",
    frame: "envelope",
    ornament: "seal",
    groom: "عمر",
    bride: "هالة",
    venue: "فندق الماريوت",
    time: "19:00",
    vars: { paper: "#FFF8F6", ink: "#5B2637", gold: "#C6A15B", soft: "#865563", shell: "#B83B50" },
    envelope: { body: ["#C45B70", "#873347"], flap: ["#D77C8D", "#A33D55"], liner: "#FFF0EC", linerPattern: "diamonds", seal: "#E5A0A8", sealKind: "heart", flapShape: "v" },
  },
  {
    id: "estate-rose",
    name: "قصر الورد",
    blurb: "نفس تجربة قصر الدير بظرف وردي وتفاصيل ناعمة",
    category: "فرح",
    isNew: true,
    layout: "site",
    frame: "arch",
    ornament: "sprig",
    groom: "أحمد",
    bride: "ليلى",
    venue: "قاعة الياسمين",
    time: "19:00",
    vars: { paper: "#FFF8F6", ink: "#673744", gold: "#B98A61", soft: "#9A7480", shell: "#F2E4E6" },
    envelope: { body: ["#B76C7E", "#8D3D52"], flap: ["#CA8795", "#9E4E63"], liner: "#FFF8F2", linerPattern: "plain", seal: "#762B3D", sealKind: "flower", flapShape: "deep" },
  },
  {
    id: "burgundy-velvet",
    name: "الستارة العنابية",
    blurb: "ستارة مخمل بتتفتح على عرسان بيرقصوا وكارت كريمي بإطار دهبي",
    category: "خطوبة",
    isNew: true,
    frame: "envelope",
    ornament: "seal",
    groom: "محمد",
    bride: "ليلى",
    venue: "فندق سوفيتيل الجزيرة",
    time: "21:00",
    vars: { paper: "#FDF8F7", ink: "#38101F", gold: "#C29A64", soft: "#6B384B", shell: "#280A15" },
    envelope: { body: ["#401323", "#240A14"], flap: ["#4F172C", "#2D0D19"], liner: "#38101F", linerPattern: "plain", seal: "#EDE6DE", sealKind: "flower", flapShape: "deep", zoom: true },
  },
  {
    id: "magnolia-ivory",
    name: "ظرف الماجنوليا",
    blurb: "ظرف عاجي ملكي بنقوش زهور المجنوليا البارزة وختم ذهبي",
    category: "فرح",
    isNew: true,
    frame: "envelope",
    ornament: "calla",
    groom: "محمد",
    bride: "سلمى",
    venue: "قصر محمد علي",
    time: "18:30",
    vars: { paper: "#FFFDF9", ink: "#3D342C", gold: "#BA9659", soft: "#7D6F63", shell: "#EAE2D5" },
    envelope: { body: ["#F5F0E6", "#E3DACE"], flap: ["#FAF6EE", "#EAE2D6"], liner: "#F2EBE0", linerPattern: "plain", seal: "#C8A35C", sealKind: "flower", flapShape: "deep", zoom: true },
  },

  {
    id: "pearl-shell",
    name: "محارة اللؤلؤ",
    blurb: "محارة بتتفتح على لؤلؤة قدام الغروب وكارت كريمي بإطار دهبي",
    category: "فرح",
    isNew: true,
    frame: "envelope",
    ornament: "seal",
    groom: "محمد",
    bride: "سلمى",
    venue: "قاعة على البحر",
    time: "18:00",
    vars: { paper: "#FFF8EC", ink: "#5A3A2E", gold: "#B8904F", soft: "#8A6B5C", shell: "#F3E3D3" },
    envelope: { body: ["#F3E3D3", "#E2C6AE"], flap: ["#FBF1E6", "#EBD7C3"], liner: "#F8EDE0", linerPattern: "plain", seal: "#B8904F", sealKind: "initials", flapShape: "deep" },
  },
  {
    id: "garden-gate",
    name: "بوابة الجنينة",
    blurb: "بوابة حديد بتتفتح على جنينة ونافورة وحمام أبيض وكارت كريمي بإطار دهبي",
    category: "فرح",
    isNew: true,
    frame: "envelope",
    ornament: "seal",
    groom: "محمد",
    bride: "سلمى",
    venue: "جنينة الاحتفالات",
    time: "18:00",
    vars: { paper: "#FBF8EF", ink: "#2F4232", gold: "#A8894A", soft: "#66735F", shell: "#E8EBDD" },
    envelope: { body: ["#E8EBDD", "#C9D0B8"], flap: ["#F3F4EA", "#DCE1CE"], liner: "#F3F4EA", linerPattern: "plain", seal: "#A8894A", sealKind: "initials", flapShape: "deep" },
  },
  {
    id: "golden-palace",
    name: "القصر الذهبي",
    blurb: "باب قصر بيتفتح على نجفة دهبي، مع قصتكم وصور ذكرياتكم",
    category: "فرح",
    isNew: true,
    frame: "arch",
    ornament: "seal",
    groom: "محمد",
    bride: "سلمى",
    venue: "قاعة القصر",
    time: "20:00",
    vars: { paper: "#1C120D", ink: "#F3E6D2", gold: "#E8B45A", soft: "#C9B59A", shell: "#1C120D" },
    envelope: { body: ["#2A1A10", "#1C120D"], flap: ["#3A2518", "#2A1A10"], liner: "#1C120D", linerPattern: "plain", seal: "#E8B45A", sealKind: "initials", flapShape: "deep" },
  },
]

// القوالب الموجودة في الموقع حاليًا فقط.
const activeTemplateIds = new Set<TemplateId>([
  "burgundy-velvet",
  "magnolia-ivory",
  "pearl-shell",
  "garden-gate",
  "golden-palace",
])
export const activeTemplates = templates.filter((template) => activeTemplateIds.has(template.id))

export function getTemplate(id: string | undefined): Template | undefined {
  return templates.find((item) => item.id === id)
}

export const siteDefaults = {
  program: "",
  story: "",
  faq: "",
  dressCode: "يسعدنا حضوركم بأجمل إطلالة تليق بليلتنا.",
}

export const defaultProgram = "17:00 | استقبال الضيوف\n18:00 | دخول العروسين\n19:00 | حفل العشاء\n21:00 | قص التورتة والتصوير"

export function draftFor(template: Template): InviteDraft {
  const isSite = template.layout === "site"
  return {
    templateId: template.id,
    language: "ar",
    groom: template.groom,
    bride: template.bride,
    groomFather: "",
    brideFather: "",
    occasion: template.category,
    hosts: template.id === "burgundy-velvet" ? "في ليلة يتكللها الفرح والسرور نتشرف بدعوتكم لحضور حفل زفاف" : "يتشرفان بدعوتكم",
    message: template.id === "burgundy-velvet" ? "بحضوركم تكتمل فرحتنا" : template.id === "golden-palace" ? "ندعوكم لحضور حفل زفافنا" : "لمشاركتنا فرحة كتب الكتاب والزفاف",
    date: isSite ? "2027-10-02" : "2026-12-18",
    time: template.id === "estate" || template.id === "estate-classic" ? "15:00" : template.time,
    venue: template.venue,
    city: "القاهرة",
    opening: "ومن آياته أن خلق لكم من أنفسكم أزواجًا لتسكنوا إليها وجعل بينكم مودة ورحمة",
    rsvpPhone: "",
    mapUrl: template.id === "estate" || template.id === "estate-classic" ? "https://maps.app.goo.gl/QYZoxptZi2nJxFH36?g_st=aw" : "",
    venueAddress: "",
    venueLat: null,
    venueLng: null,
    musicUrl: template.id === "garden-classic" ? "" : "/audio/Baraka%20Allahu%20Lakuma.mp3",
    photoOne: "",
    photoTwo: "",
    program: template.layout === "strip" ? defaultProgram : "",
    gallery: "",
    story: "",
    faq: isSite ? siteDefaults.faq : "",
    dressCode: isSite ? siteDefaults.dressCode : "",
    arabicFont: "Amiri",
    englishFont: "Cormorant Garamond",
  }
}

export function isTemplateId(id: string): id is TemplateId {
  return templates.some((item) => item.id === id)
}

export const occasions = ["فرح", "خطوبة"] as const

export const faqs = [
  {
    q: "يعني إيه دعوة رقمية؟",
    a: "تصميم جاهز بتعدّل عليه الأسماء والتاريخ والمكان، وبعدين تنزّله صورة ستوري أو تبعت لينك يفتح الدعوة عند الضيف.",
  },
  {
    q: "محتاج أستنى حد يعدّل لي؟",
    a: "لا. أنت بتكتب كل التفاصيل بنفسك، وتشوفها بتتغير قدامك قبل الدفع.",
  },
  {
    q: "هدفع إزاي؟",
    a: "فودافون كاش أو إنستاباي. حوّل المبلغ واكتب رقم الطلب في ملاحظة التحويل، وبعدين أكّد التحويل من نفس صفحة الدفع والدعوة هتتفعل على طول.",
  },
  {
    q: "أقدر أبعت الدعوة لأكتر من حد؟",
    a: "أيوه. تقدر تبعت اللينك العام لأي عدد، أو تعمل من لوحة الطلب لينك خاص لكل ضيف يفتح الدعوة باسمه.",
  },
  {
    q: "لو الاسم اتكتب غلط؟",
    a: "قبل الدفع تعدّل براحتك. وبعد التفعيل تقدر تعدّل البيانات من لوحة الطلب واللينك بيفضل زي ما هو. لو واجهتك مشكلة، كلّمنا على واتساب.",
  },
  {
    q: "الصورة تنفع ستوري واتساب؟",
    a: "أيوه. التحميل صورة طويلة بمقاس الستوري، تقدر تنزلها وتنشرها من غير قص زيادة.",
  },
]
