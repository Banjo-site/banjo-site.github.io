(() => {
  "use strict";

  const APP_STORE_URL = "https://apps.apple.com/us/app/banjo-ai/id6756633069";
  const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.banjosite.banjo";
  const CODE_PATTERN = /^[A-Z0-9_-]{8,64}$/;
  const params = new URLSearchParams(window.location.search);
  const rawCode = params.get("code");
  const code = typeof rawCode === "string" ? rawCode.trim().toUpperCase() : "";
  const validCode = CODE_PATTERN.test(code);
  const userAgent = navigator.userAgent || "";
  const isAndroid = /android/i.test(userAgent);
  const isIos = /iphone|ipad|ipod/i.test(userAgent);
  const isEmbedded = /FBAN|FBAV|Instagram|GSA|Gmail|Line\/|MicroMessenger/i.test(userAgent);
  const isSpanish = (navigator.language || "").toLowerCase().startsWith("es");

  const copy = isSpanish
    ? {
        brandSubtitle: "COACH DE VIDA CON IA",
        eyebrow: "ESTÁS INVITADO",
        heading: "Construye una vida que se sienta tuya.",
        description: "Alguien que conoces te invitó a descubrir Banjo, un coach de vida con IA que te ayuda a vivir con más claridad e intención.",
        invalid: "Este código de invitación no es válido, pero aún puedes descubrir Banjo abajo.",
        openApp: "Abrir Banjo",
        appStore: "Descargar en App Store",
        googlePlay: "Disponible en Google Play",
        browserHint: "Si Banjo no se abre aquí, abre esta página en tu navegador o usa el botón de la tienda correspondiente.",
      }
    : {
        brandSubtitle: "AI LIFE COACH",
        eyebrow: "YOU’RE INVITED",
        heading: "Build a life that feels like yours.",
        description: "Someone you know invited you to discover Banjo, an AI life coach that helps you live with more clarity and intention.",
        invalid: "This invitation code is not valid, but you can still discover Banjo below.",
        openApp: "Open Banjo",
        appStore: "Download on the App Store",
        googlePlay: "Get it on Google Play",
        browserHint: "If Banjo does not open here, open this page in your browser or use the appropriate store button.",
      };

  document.documentElement.lang = isSpanish ? "es" : "en";
  document.querySelectorAll("[data-copy]").forEach((element) => {
    const value = copy[element.dataset.copy];
    if (value) element.textContent = value;
  });

  const invalidMessage = document.querySelector("[data-invalid]");
  if (invalidMessage) invalidMessage.hidden = validCode;

  const openApp = document.querySelector(".open-app");
  if (openApp) {
    openApp.href = validCode
      ? `myapp://invite/${encodeURIComponent(code)}`
      : "myapp://";
  }

  const browserHint = document.querySelector("[data-browser-hint]");
  if (browserHint) browserHint.hidden = !isEmbedded;

  if (!isEmbedded && (isIos || isAndroid)) {
    const storeUrl = isIos ? APP_STORE_URL : PLAY_STORE_URL;
    window.setTimeout(() => window.location.replace(storeUrl), 900);
  }
})();
