const before = ["كروت ورق وتوصيل واحد واحد", "رسايل واتساب مكررة: العنوان فين؟ الساعة كام؟", "مش عارف مين هيحضر ومين لأ", "تعديل أي حاجة معناه إعادة طباعة"]
const after = ["لينك واحد تبعته لكل المعازيم", "الموعد واللوكيشن والعد التنازلي جوه الدعوة", "قايمة حضور بتتحدث لوحدها", "عدّل في أي وقت من غير ما تبعت من جديد"]

/** قسم قبل وبعد في الرئيسية. */
export function BeforeAfter() {
  return (
    <section className="beaf" aria-labelledby="beaf-title">
      <p className="beaf-eyebrow">الفرق واضح</p>
      <h2 id="beaf-title">قبل دعوتي وبعدها</h2>
      <div className="beaf-grid">
        <article className="beaf-card is-before">
          <h3>قبل 😩</h3>
          <ul>{before.map((item) => <li key={item}>{item}</li>)}</ul>
        </article>
        <article className="beaf-card is-after">
          <h3>بعد 😌</h3>
          <div className="beaf-shots">
            <img src="/curtain/pearl-closed.jpg" alt="الدعوة من برّه" loading="lazy" decoding="async" />
            <img src="/curtain/pearl-couple.jpg" alt="الدعوة من جوه" loading="lazy" decoding="async" />
          </div>
          <ul>{after.map((item) => <li key={item}>{item}</li>)}</ul>
        </article>
      </div>
    </section>
  )
}
