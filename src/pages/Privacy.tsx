import { useEffect } from "react"

export function Privacy() {
  useEffect(() => {
    document.title = "سياسة الخصوصية | دعوتي"
    let meta = document.querySelector('meta[name="description"]')
    if (!meta) {
      meta = document.createElement("meta")
      meta.setAttribute("name", "description")
      document.head.appendChild(meta)
    }
    meta.setAttribute("content", "سياسة الخصوصية في دعوتي: البيانات المستخدمة لإنشاء الدعوات وتسجيل الدخول وإحصائيات فتح الدعوة وطرق التواصل وطلب حذف البيانات.")
  }, [])

  return (
    <main id="main" className="min-h-[70vh] bg-[#fffdfc]">
      <section className="bg-[#fff5f6] px-4 py-16 text-center">
        <p className="text-sm font-bold text-[#b83b50]">دعوتي</p>
        <h1 className="mt-3 font-display text-4xl text-[#4a2d33] md:text-6xl">سياسة الخصوصية</h1>
        <p className="mx-auto mt-4 max-w-2xl leading-8 text-[#806b70]">بنحترم خصوصيتك، وبتوضح الصفحة دي أنواع المعلومات اللي ممكن نتعامل معاها أثناء استخدام دعوتي.</p>
      </section>
      <article className="mx-auto max-w-3xl space-y-8 px-4 py-12 leading-8 text-[#665258]">
        <section><h2 className="text-xl font-extrabold text-[#4a2d33]">المعلومات اللي بتقدمها</h2><p className="mt-3">قد تدخل بيانات لازمة لإنشاء الدعوة وإدارتها، زي أسماء أصحاب المناسبة والتاريخ والميعاد والمكان والنصوص والصور اللي تختار إضافتها، وكذلك بيانات تأكيد الحضور أو الرسائل اللي يرسلها المدعوون من خلال الأدوات المتاحة في الدعوة.</p></section>
        <section><h2 className="text-xl font-extrabold text-[#4a2d33]">تسجيل الدخول بجوجل أو فيسبوك</h2><p className="mt-3">لو اخترت تسجيل الدخول باستخدام Google أو Facebook، بيتم تحويلك لمزود الخدمة لإتمام تسجيل الدخول. قد يشارك المزود مع دعوتي بيانات الملف الأساسي المسموح بها من خلال إعدادات الموافقة، مثل الاسم والبريد الإلكتروني، وقد تتوفر صورة الملف الشخصي. بنستخدم البيانات دي للتعرف على حسابك وتسجيل دخولك وإدارة تجربتك على الموقع.</p><p className="mt-3">تسجيل الدخول بيعتمد على خدمات المصادقة المقدمة من Supabase، بينما تظل عملية تسجيل الدخول خاضعة كمان لسياسة الخصوصية وشروط مزود الخدمة اللي اخترته.</p></section>
        <section><h2 className="text-xl font-extrabold text-[#4a2d33]">إيصالات التحويل</h2><p className="mt-3">لو رفعت إيصال التحويل، بنخزن الملف في مساحة خاصة غير متاحة للعامة، وبنستخدمه لمراجعة الدفع والتأكد من وصول المبلغ. فريق إدارة دعوتي المصرح له فقط يقدر يفتح الإيصال من خلال رابط مؤقت وآمن. الإيصال مش بيظهر للضيوف أو في صفحة الدعوة.</p></section>\n        <section><h2 className="text-xl font-extrabold text-[#4a2d33]">إزاي بنستخدم المعلومات</h2><p className="mt-3">بنستخدم المعلومات لتشغيل الموقع، وإنشاء الدعوات وعرضها، وإدارة الحسابات والطلبات، وإتاحة استقبال ردود المدعوين والرسائل، وتقديم الدعم عند الحاجة.</p></section>
        <section><h2 className="text-xl font-extrabold text-[#4a2d33]">الخدمات الخارجية</h2><p className="mt-3">بيعتمد الموقع على خدمات أطراف خارجية لتشغيل بعض الوظائف، ومنها Supabase للمصادقة والخدمات المرتبطة ببيانات الموقع، وGoogle أو Meta لو اخترت تسجيل الدخول من خلالهم. كل خدمة بتتعامل مع البيانات وفق سياساتها وشروطها.</p></section>
        <section><h2 className="text-xl font-extrabold text-[#4a2d33]">إحصائيات فتح الدعوة</h2><p className="mt-3">للدعوات المنشأة من خلال الطلبات المسجلة، بنسجل وقت فتح رابط الدعوة عشان نعرض عدد مرات الفتح وآخر وقت في لوحة الطلب. بنسجل معرّف الدعوة ووقت الزيارة فقط، ومش بنخزن عنوان IP أو بنحدد هوية الزائر. تكرار فتح الرابط ممكن يتحسب أكتر من مرة، والبيانات دي مش دليل إن الشخص قرأ الدعوة.</p></section>
        <section><h2 className="text-xl font-extrabold text-[#4a2d33]">مشاركة الدعوة</h2><p className="mt-3">أي تفاصيل بتظهر داخل الدعوة ممكن يشوفها الأشخاص اللي بتشارك معاهم رابطها. راجع الأسماء والتفاصيل والصور قبل نشر الرابط، وتجنب إضافة بيانات حساسة أو معلومات تخص أشخاص تانيين من غير موافقتهم.</p></section>
        <section><h2 className="text-xl font-extrabold text-[#4a2d33]">الاحتفاظ بالمعلومات وحمايتها</h2><p className="mt-3">بنستخدم المعلومات بالقدر اللازم لتقديم وظائف الموقع وإدارة الحسابات والدعوات. بنطبق إجراءات حماية مناسبة للخدمات المستخدمة، لكن مفيش وسيلة نقل أو تخزين إلكتروني تضمن أمانًا مطلقًا.</p></section>
        <section><h2 className="text-xl font-extrabold text-[#4a2d33]">طلب حذف البيانات</h2><p className="mt-3">تقدر تطلب حذف بيانات حسابك أو بياناتك المرتبطة باستخدام الموقع عن طريق اتباع التعليمات الموجودة في <a className="font-bold text-[#b83b50] underline" href="/data-deletion">صفحة حذف البيانات</a>. هنراجع الطلب وقد نحتاج معلومات كافية للتحقق من ملكيتك للحساب.</p></section>
        <section><h2 className="text-xl font-extrabold text-[#4a2d33]">التواصل والتحديثات</h2><p className="mt-3">لو عندك سؤال عن سياسة الخصوصية أو طريقة التعامل مع بياناتك، تواصل معانا على <a className="font-bold text-[#b83b50] underline" href="mailto:zh.nobii@gmail.com">zh.nobii@gmail.com</a>. ممكن نحدّث السياسة دي لما وظائف الموقع تتغير، وهيظهر تاريخ آخر تحديث هنا.</p></section>
        <p className="border-t border-[#f0dce1] pt-5 text-sm text-[#9a8187]">آخر تحديث: 29 نوفمبر 2026</p>
      </article>
    </main>
  )
}
