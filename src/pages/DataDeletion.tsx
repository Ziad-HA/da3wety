import { useEffect } from "react"

export function DataDeletion() {
  useEffect(() => {
    document.title = "حذف البيانات | دعوتي"
    let meta = document.querySelector('meta[name="description"]')
    if (!meta) {
      meta = document.createElement("meta")
      meta.setAttribute("name", "description")
      document.head.appendChild(meta)
    }
    meta.setAttribute("content", "تعرف على طريقة طلب حذف حسابك والبيانات المرتبطة باستخدامك لموقع دعوتي.")
  }, [])

  return (
    <main id="main" className="min-h-[70vh] bg-[#fffdfc]">
      <section className="bg-[#fff5f6] px-4 py-16 text-center">
        <p className="text-sm font-bold text-[#b83b50]">دعوتي</p>
        <h1 className="mt-3 font-display text-4xl text-[#4a2d33] md:text-6xl">حذف البيانات</h1>
        <p className="mx-auto mt-4 max-w-2xl leading-8 text-[#806b70]">تقدر تطلب حذف حسابك والبيانات المرتبطة بيه من خلال الخطوات الموضحة هنا.</p>
      </section>
      <article className="mx-auto max-w-3xl space-y-7 px-4 py-12 leading-8 text-[#665258]">
        <section><h2 className="text-xl font-extrabold text-[#4a2d33]">طريقة تقديم طلب الحذف</h2><ol className="mt-3 list-decimal space-y-2 pr-6"><li>ابعت رسالة إلى <a className="font-bold text-[#b83b50] underline" href="mailto:zh.nobii@gmail.com?subject=طلب%20حذف%20بيانات%20حساب%20دعوتي">zh.nobii@gmail.com</a> بعنوان «طلب حذف بيانات حساب دعوتي».</li><li>اكتب البريد الإلكتروني المستخدم في حساب دعوتي، وطريقة تسجيل الدخول (Google أو Facebook أو البريد الإلكتروني) لو كانت متاحة.</li><li>لو طلبك متعلق بدعوة معينة، أضف رابط الدعوة أو كودها عشان نقدر نحدد البيانات المقصودة.</li><li>هنراجع الطلب وقد نتواصل معاك للتحقق من ملكية الحساب قبل تنفيذ الحذف.</li></ol></section>
        <section><h2 className="text-xl font-extrabold text-[#4a2d33]">إيه اللي ممكن تطلب حذفه؟</h2><p className="mt-3">تقدر تطلب حذف حسابك والبيانات المرتبطة بيه، وبيانات الدعوات أو الردود اللي تخصك. لو هدفك حذف دعوة معينة فقط، وضّح ده في الرسالة بدل طلب حذف الحساب بالكامل.</p></section>
        <section><h2 className="text-xl font-extrabold text-[#4a2d33]">ملاحظات مهمة</h2><p className="mt-3">طلب حذف حسابك من دعوتي لا يعني بالضرورة حذف البيانات التي يحتفظ بها Google أو Meta بصفتهم مزودي تسجيل الدخول؛ لأي بيانات موجودة لديهم، راجع إعدادات الخصوصية والحساب لدى المزود نفسه. قد نحتفظ ببعض المعلومات إذا كان الاحتفاظ بها مطلوبًا للوفاء بالتزام قانوني أو لمعالجة نزاع، وذلك بالقدر اللازم فقط.</p><p className="mt-3">من فضلك ما تبعتش كلمة المرور أو أكواد التحقق أو بيانات مالية سرية في رسالة طلب الحذف.</p></section>
        <p className="border-t border-[#f0dce1] pt-5 text-sm text-[#9a8187]">آخر تحديث: 29 نوفمبر 2026</p>
      </article>
    </main>
  )
}
