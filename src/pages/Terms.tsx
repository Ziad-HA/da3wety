import { useEffect } from "react"
import { site } from "../config"

const sections: [string, string][] = [
  ["الطلب والتفعيل", "الدفع بتحويل يدوي، والدعوة بتتفعّل بعد ما نراجع إيصال التحويل. إرسال الطلب لوحده مش معناه إن الدفع اتأكد."],
  ["مدة صلاحية الدعوة", "اللينك بيفضل شغال لحد أسبوع بعد تاريخ الفرح المكتوب في الدعوة، ولما المدة تخلص بيقف. تقدر تطلب لو ميعاد الفرح خلال 3 شهور."],
  ["تعديل البيانات", "راجع الأسماء والتاريخ والمكان كويس قبل ما تبعت الطلب، لأن تعديل الدعوة بعد إرسالها مش متاح من الموقع. لو في غلطة كلمنا على واتساب برقم الطلب."],
  ["لينك لوحة الطلب", "بعد الطلب بيظهر لك لينك لوحة خاصة فيها دعواتك وردود الحضور. احفظه ومتشاركوش مع الضيوف."],
  ["المحتوى اللي بترفعه", "انت المسؤول عن الصور والموسيقى والنصوص اللي بتضيفها، وإن ليك الحق تستخدمها وتشاركها."],
  ["المشاكل وطلبات الاسترجاع", "لو حصلت مشكلة في الدفع أو التفعيل أو حابب تطلب استرجاع، تواصل معانا على واتساب برقم الطلب وإيصال التحويل."],
]

export function Terms() {
  useEffect(() => { document.title = "الشروط | دعوتي" }, [])
  return (
    <main id="main" className="min-h-[70vh] bg-[#fffdfc]">
      <section className="bg-[#fff5f6] px-4 py-16 text-center">
        <p className="text-sm font-bold text-[#b83b50]">دعوتي</p>
        <h1 className="mt-3 font-display text-4xl text-[#4a2d33] md:text-6xl">شروط الاستخدام</h1>
      </section>
      <article className="mx-auto max-w-3xl space-y-8 px-4 py-12 leading-8 text-[#665258]">
        {sections.map(([title, text]) => (
          <section key={title}><h2 className="text-xl font-extrabold text-[#4a2d33]">{title}</h2><p className="mt-3">{text}</p></section>
        ))}
        <a className="inline-flex min-h-11 items-center rounded-full bg-[#a64257] px-6 text-sm font-bold text-white" href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer">كلمنا على واتساب</a>
      </article>
    </main>
  )
}
