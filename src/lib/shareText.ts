/** الكلام اللي بيروح مع لينك الدعوة لما تتشارك. */
export function shareText(draft: { groom: string; bride: string }, en = false): string {
  return en
    ? `Our joy isn't complete without you 🤍\nWe're waiting for you at our wedding 💍✨\n${draft.groom} & ${draft.bride}`
    : `فرحتنا مش هتكمل غير بيكم 🥹🤍\nمستنيينكم في فرحنا 💍✨\n${draft.groom} و${draft.bride}`
}
