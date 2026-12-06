"use client";

import Script from "next/script";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";
import { trackWhatsAppContact } from "@/lib/fbq";
import { siteConfig } from "@/lib/site-config";

const PIXEL_ID = siteConfig.metaPixelId;

/** İlk PageView piksel kodunda atılır; sonraki sayfa geçişlerinde tekrar atılır. */
function PageViewTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    window.fbq?.("track", "PageView");
  }, [pathname, searchParams]);

  return null;
}

/**
 * Sitedeki tüm WhatsApp bağlantılarının (sipariş butonu, sabit buton, alt
 * bilgi, kampanya kartı…) tıklamalarını tek yerden "Contact" olarak bildirir.
 * Bağlantıda data-product-id / data-product-name varsa ürün bilgisi eklenir.
 */
function WhatsAppClickTracker() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      const target = event.target as Element | null;
      const link = target?.closest?.<HTMLAnchorElement>('a[href^="https://wa.me/"]');
      if (!link) return;
      const { productId, productName } = link.dataset;
      trackWhatsAppContact(
        productId && productName ? { id: productId, name: productName } : undefined,
      );
    }
    // Orta tık / yeni sekmede açma da sayılsın.
    document.addEventListener("click", onClick, true);
    document.addEventListener("auxclick", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("auxclick", onClick, true);
    };
  }, []);

  return null;
}

/** Meta (Facebook/Instagram) reklam pikseli. Sitenin herkese açık sayfalarında yüklenir. */
export function MetaPixel() {
  if (!PIXEL_ID) return null;

  return (
    <>
      {/* Yerelde (localhost) açılan sayfalar reklam verisine karışmasın diye piksel yüklenmez. */}
      <Script id="meta-pixel" strategy="afterInteractive">
        {`
var h = location.hostname;
if (!(h === 'localhost' || h === '127.0.0.1' || h === '[::1]' || h.endsWith('.localhost') || h.endsWith('.test'))) {
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${PIXEL_ID}');
fbq('track', 'PageView');
}
        `}
      </Script>
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          height="1"
          width="1"
          style={{ display: "none" }}
          src={`https://www.facebook.com/tr?id=${PIXEL_ID}&ev=PageView&noscript=1`}
          alt=""
        />
      </noscript>
      <Suspense fallback={null}>
        <PageViewTracker />
      </Suspense>
      <WhatsAppClickTracker />
    </>
  );
}
