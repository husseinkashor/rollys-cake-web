import { siteConfig } from "../data/siteConfig.js";

export function formatCurrency(value) {
  if (!value) return "يحدد بعد مراجعة الطلب";
  return `${new Intl.NumberFormat("ar-EG").format(value)} ج`;
}

export function buildWhatsAppUrl(message = siteConfig.whatsappFallbackText) {
  const number = siteConfig.whatsappNumber.replace(/\D/g, "");
  const baseUrl = number ? `https://wa.me/${number}` : "https://wa.me/";
  return `${baseUrl}?text=${encodeURIComponent(message)}`;
}

export function getProductLabel(productTypes, value) {
  return productTypes.find((type) => type.value === value)?.label || value;
}
