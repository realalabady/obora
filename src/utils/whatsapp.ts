// wa.me يريد الرقم الدولي بأرقام فقط: "055 612 2411" أو "+966556122411" → "966556122411".
// فارغ = لا رقم مضبوط في الإعدادات، فيُخفى زر واتساب.
export const toWhatsAppNumber = (phone: string | undefined): string =>
  (phone || "")
    .replace(/\D/g, "")
    .replace(/^00/, "")
    .replace(/^0/, "966");

export const whatsAppLink = (phone: string | undefined): string => {
  const n = toWhatsAppNumber(phone);
  return n ? `https://wa.me/${n}` : "";
};
