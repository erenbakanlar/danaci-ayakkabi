/**
 * Meta Pixel olay yardımcıları. Piksel yüklenmemişse (yerel geliştirme,
 * reklam engelleyici) sessizce hiçbir şey yapmaz.
 */

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

/** Ürün sayfası açıldığında. */
export function trackViewContent(product: {
  /** Ürün kodu (sitede slug) */
  id: string;
  name: string;
  /** Kadın / Erkek / Büyük Numara */
  category?: string;
  /** TL; 0 veya boşsa gönderilmez */
  price?: number;
}) {
  window.fbq?.("track", "ViewContent", {
    content_ids: [product.id],
    content_name: product.name,
    content_category: product.category,
    content_type: "product",
    ...(product.price ? { value: product.price, currency: "TRY" } : {}),
  });
}

/** WhatsApp bağlantısına tıklandığında. Reklam kampanyası bu olaya göre optimize edilir. */
export function trackWhatsAppContact(product?: { id: string; name: string }) {
  window.fbq?.("track", "Contact", {
    content_name: product?.name ?? "Genel WhatsApp",
    ...(product ? { content_ids: [product.id] } : {}),
  });
}
