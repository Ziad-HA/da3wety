/**
 * تنبيه تليجرام بالطلب الجديد. اختياري: لو TELEGRAM_BOT_TOKEN و TELEGRAM_CHAT_ID مش متظبطين مبيعملش حاجة.
 * أي فشل هنا مبيأثرش على تسجيل الطلب.
 */
export async function notifyOwner(text: string): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim()
  const chat = process.env.TELEGRAM_CHAT_ID?.trim()
  if (!token || !chat) return
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chat, text }),
      signal: AbortSignal.timeout(3000),
    })
    if (!res.ok) console.error("notify", res.status)
  } catch (error) {
    console.error("notify", error)
  }
}
