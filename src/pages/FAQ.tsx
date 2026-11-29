import { useEffect } from "react"
import { Link } from "react-router-dom"
import { Chevron } from "../components/Icons"
import { faqs } from "../data"
import { useLanguage } from "../lib/language"

const englishFaqs = [
  { q: "What is a digital invitation?", a: "A ready-made design you can customize with names, date and venue, then share as a link or story image." },
  { q: "Do I need to wait for someone to edit it?", a: "No. You enter the details yourself and see your edits in the preview." },
  { q: "How can I pay?", a: "Transfer by Vodafone Cash or InstaPay, then upload an image or PDF receipt from your order page. Activation follows manual payment review." },
  { q: "Can I send the invitation to more than one guest?", a: "Yes. Share the same invitation link with as many guests as you like. Each guest can RSVP from that page." },
  { q: "What if I enter a name incorrectly?", a: "Before activation, you can edit the details. After activation, you can change the event date only; the couple names stay fixed. Contact support for other changes." },
  { q: "Can I change the event date after activation?", a: "Yes. You can update the event date from your order dashboard. The couple names cannot be changed after activation." },
  { q: "Can I share the invitation on WhatsApp Status?", a: "Yes. Download the invitation image and share it as a story, or send the invitation link directly." },
]

export function FAQ() {
  const { isEnglish } = useLanguage()
  useEffect(() => { document.title = isEnglish ? "FAQs — Da3wety" : "الأسئلة الشائعة — دعوتي" }, [isEnglish])
  return (
    <main id="main" dir={isEnglish ? "ltr" : "rtl"} className="min-h-[70vh] bg-[#fffafb]">
      <section className="border-b border-[#f0dce1] bg-[radial-gradient(ellipse_at_top_right,rgba(242,211,220,0.5),transparent_45%),linear-gradient(135deg,#fff5f6_0%,#fffaf7_60%,#fff_100%)] px-4 py-14 text-center md:py-20">
        <p className="text-sm font-bold text-[#b83b50]">{isEnglish ? "HELP & ANSWERS" : "إجابات تهمك"}</p>
        <h1 className="mt-3 font-display text-4xl text-[#4a2d33] md:text-6xl">{isEnglish ? "Frequently asked questions" : "الأسئلة الشائعة"}</h1>
        <p className="mx-auto mt-4 max-w-2xl leading-8 text-[#806b70]">{isEnglish ? "Answers to common questions about designing, editing, paying for and sharing your invitation." : "إجابات أهم الأسئلة عن تصميم الدعوة والتعديل والدفع والمشاركة."}</p>
      </section>
      <section className="mx-auto max-w-3xl px-4 py-12 md:py-16">
        <div className="grid gap-3">
          {(isEnglish ? englishFaqs : faqs).map((item, index) => <details key={item.q} className="group rounded-2xl border border-[#f0dce1] bg-white shadow-[0_5px_18px_rgba(74,45,51,0.025)] transition duration-200 hover:border-[#e5c1ca] open:border-[#e5c1ca] open:shadow-[0_10px_28px_rgba(166,66,87,0.06)]"><summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-bold text-[#4a2d33]"><span className="flex items-center gap-3"><span className="font-display text-sm text-[#bd8792]">{String(index + 1).padStart(2, "0")}</span>{item.q}</span><Chevron className="h-5 w-5 shrink-0 text-[#b83b50] transition-transform group-open:rotate-180" /></summary><p className="border-t border-[#f7eaed] px-5 py-4 leading-8 text-[#806b70]">{item.a}</p></details>)}
        </div>
        <div className="mt-10 rounded-[26px] bg-[#fff0f2] p-6 text-center"><h2 className="text-lg font-bold text-[#4a2d33]">{isEnglish ? "Still have a question?" : "لسه عندك سؤال؟"}</h2><p className="mt-2 text-sm leading-7 text-[#806b70]">{isEnglish ? "Contact us and we’ll help you get started." : "تقدر تتواصل معانا وهنساعدك تعرف تبدأ إزاي."}</p><Link to="/packages" className="mt-4 inline-flex rounded-full bg-[#a64257] px-6 py-3 text-sm font-bold text-white">{isEnglish ? "View packages" : "راجع الباقات"}</Link></div>
      </section>
    </main>
  )
}
