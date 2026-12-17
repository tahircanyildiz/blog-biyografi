"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Calling AI web chat: "Tahir'in asistanı" (Calling panelinde Tahir şirketi,
// şablon adı "tahircanyildiz.com"). publicId gizli değildir; sayfaya gömülür.
const WIDGET_SRC = "https://portal.callingai.app/web-chat-widget.js";
const TEMPLATE_PUBLIC_ID = "9ec36859-6fbd-405a-b0b5-99109fb076bf";
const SCRIPT_ID = "callingai-webchat";

/**
 * Sohbet penceresini sayfa yüklendikten sonra, tarayıcı boştayken ekler
 * (next/script "lazyOnload" ile aynı zamanlama). Widget ayarlarını kendi
 * <script> etiketinin data-* özniteliklerinden okur; tema, açılıştaki site
 * temasıyla (themeScript'in <html>'e yazdığı data-theme) eşlenir.
 */
export function WebChat() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin") ?? false;

  useEffect(() => {
    // Admin panelinde sohbet penceresi yüklenmez.
    if (isAdmin || document.getElementById(SCRIPT_ID)) return;

    const inject = () => {
      if (document.getElementById(SCRIPT_ID)) return;
      const script = document.createElement("script");
      script.id = SCRIPT_ID;
      script.src = WIDGET_SRC;
      script.async = true;
      script.dataset.template = TEMPLATE_PUBLIC_ID;
      script.dataset.position = "bottom-right";
      script.dataset.size = "compact";
      script.dataset.language = "tr";
      script.dataset.theme = document.documentElement.dataset.theme === "light" ? "light" : "dark";
      // Çerez izni almadığımız için kaynak (utm/gclid) bilgisi gönderilmez.
      script.dataset.attribution = "off";
      document.body.appendChild(script);
    };

    const whenIdle = () =>
      typeof window.requestIdleCallback === "function"
        ? window.requestIdleCallback(inject)
        : window.setTimeout(inject, 1);

    if (document.readyState === "complete") {
      whenIdle();
    } else {
      window.addEventListener("load", whenIdle, { once: true });
      return () => window.removeEventListener("load", whenIdle);
    }
  }, [isAdmin]);

  return null;
}
