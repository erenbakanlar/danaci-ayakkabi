"use client";

import { useEffect } from "react";
import { trackViewContent } from "@/lib/fbq";

/** Ürün sayfasında bir kez ViewContent olayı gönderir. Ekrana bir şey basmaz. */
export function TrackViewContent({
  id,
  name,
  category,
  price,
}: {
  id: string;
  name: string;
  category?: string;
  price?: number;
}) {
  useEffect(() => {
    trackViewContent({ id, name, category, price });
  }, [id, name, category, price]);

  return null;
}
