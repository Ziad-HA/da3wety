import { useEffect } from "react"
import { Link } from "react-router-dom"
import { useLanguage } from "../lib/language"

const steps = [
  ["01", "اختار تصميمك", "تصفح الدعوات واختار التصميم المناسب للفرح أو الخطوبة."],
  ["02", "اكتب تفاصيل المناسبة", "ضيف الأسماء والتاريخ والميعاد والمكان، وشوف التعديلات في المعاينة مباشرة."],
  ["03", "راجع دعوتك", "اتأكد إن كل التفاصيل مكتوبة صح وإن شكل الدعوة مناسب قبل ما تكمل."],
  ["04", "سجّل طلبك وادفع", "اختار وسيلة التحويل، حوّل المبلغ واكتب رقم الطلب في ملاحظة التحويل، وبعدين أكّد التحويل من نفس صفحة الدفع. الدعوة هتتفعل على طول."],
  ["05", "استلم وشارك", "بعد تأكيد الطلب تقدر تستخدم الدعوة وتشاركها مع ضيوفك بالصورة أو بالرابط."],
]

export function How() {
  const { isEnglish } = useLanguage()
  useEffect(() => { document.title = isEnglish ? "How it works — Da3wety" : "طريقة الاستخدام — دعوتي" }, [isEnglish])
  return (
    <main id="main" dir={isEnglish ? "ltr" : "rtl"} className="min-h-[70vh]">
      <section className="border-b border-[#f0dce1] bg-[radial-gradient(ellipse_at_top_right,rgba(242,211,220,0.5),transparent_45%),linear-gradient(135deg,#fff5f6_0%,#fffaf7_60%,#fff_100%)] px-4 py-14 text-center md:py-20">
        <p className="text-sm font-bold text-[#b83b50]">{isEnglish ? "SIMPLE STEPS" : "خطوات بسيطة"}</p>
        <h1 className="mt-3 font-display text-4xl text-[#4a2d33] md:text-6xl">{isEnglish ? "Your invitation is ready in a few steps" : "دعوتك جاهزة في كام خطوة"}</h1>
        <p className="mx-auto mt-4 max-w-2xl leading-8 text-[#806b70]">{isEnglish ? "From choosing a design to sharing your invitation with guests, everything is clear and easy." : "من اختيار التصميم لحد مشاركة الدعوة مع ضيوفك، كل حاجة واضحة وسهلة."}</p>
      </section>
      <section className="mx-auto max-w-4xl px-4 py-12 md:py-16">
        <ol className="relative grid gap-4 before:absolute before:right-6 before:top-8 before:bottom-8 before:w-px before:bg-[#efd9df] sm:before:right-[3.45rem]">
          {steps.map(([number, title, description], index) => <li key={number} className="flex gap-5 rounded-[26px] border border-[#f0dce1] bg-white p-5 md:gap-7 md:p-7"><div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#fff0f2] font-display text-lg text-[#b83b50]">{number}</div><div><h2 className="text-lg font-extrabold text-[#4a2d33]">{isEnglish ? ["Choose your design", "Add your event details", "Review your invitation", "Submit your order and pay", "Receive and share"][index] : title}</h2><p className="mt-2 leading-7 text-[#806b70]">{isEnglish ? ["Browse the invitations and choose the design that fits your wedding or engagement.", "Add the names, date, time and venue, and watch your edits appear in the preview.", "Make sure every detail is correct before continuing.", "Choose Vodafone Cash or InstaPay, transfer the amount with your order number in the transfer note, then confirm the transfer on the same payment page. Your invitation activates right away.", "After your order is confirmed, share your invitation with guests using its image or link."][index] : description}</p></div></li>)}
        </ol>
        <div className="mt-10 flex flex-wrap justify-center gap-3"><Link to="/templates" className="btn-gold">{isEnglish ? "Choose your design" : "ابدأ واختار تصميمك"}</Link><Link to="/packages" className="btn-ghost">{isEnglish ? "View packages" : "شوف الباقات"}</Link></div>
      </section>
    </main>
  )
}
