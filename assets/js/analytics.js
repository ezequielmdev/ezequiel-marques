/**
 * Monitoramento opcional de conversões (GA4 / GTM).
 *
 * Regras de privacidade:
 * - Não carrega rastreadores sem CONFIG.analytics.enabled = true E consentimento explícito.
 * - Nunca envia nomes, telefones, e-mails, mensagens ou qualquer dado pessoal (PII).
 * - Diferencia cliques de redirecionamento ao WhatsApp de mensagens efetivamente enviadas
 *   (no site estático só é possível medir o clique/redirecionamento).
 */

import { CONFIG } from "./config.js";
import { hasAnalyticsConsent } from "./consent.js";

export const ANALYTICS_EVENTS = Object.freeze({
  WHATSAPP_OPEN: "whatsapp_open",
  WHATSAPP_SERVICE_SELECTED: "whatsapp_service_selected",
  WHATSAPP_QUOTE_STARTED: "whatsapp_quote_started",
  WHATSAPP_QUOTE_COMPLETED: "whatsapp_quote_completed",
  WHATSAPP_REDIRECT: "whatsapp_redirect",
  PORTFOLIO_WHATSAPP_CLICK: "portfolio_whatsapp_click",
  PRICING_WHATSAPP_CLICK: "pricing_whatsapp_click",
  SUPPORT_WHATSAPP_CLICK: "support_whatsapp_click"
});

const ALLOWED_PARAM_KEYS = new Set([
  "source",
  "category",
  "service_id",
  "plan_id",
  "project_id",
  "flow",
  "step",
  "action_type"
]);

let scriptInjected = false;

function loadAnalyticsScripts() {
  if (scriptInjected || !CONFIG.analytics.enabled || !hasAnalyticsConsent()) return;

  const measurementId = String(CONFIG.analytics.measurementId || "").trim();
  const gtmId = String(CONFIG.analytics.gtmId || "").trim();

  if (measurementId && /^G-[A-Z0-9]+$/i.test(measurementId)) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function gtag() {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", measurementId, {
      anonymize_ip: true,
      allow_google_signals: false
    });

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    document.head.appendChild(script);
    scriptInjected = true;
  } else if (gtmId && /^GTM-[A-Z0-9]+$/i.test(gtmId)) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`;
    document.head.appendChild(script);
    scriptInjected = true;
  }
}

function sanitizeEventParams(params = {}) {
  const safe = {};
  Object.entries(params).forEach(([key, value]) => {
    if (!ALLOWED_PARAM_KEYS.has(key)) return;
    if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
      safe[key] = typeof value === "string" ? value.slice(0, 80) : value;
    }
  });
  // Deixa explícito que é clique de intenção/redirecionamento, não confirmação de envio no WhatsApp
  safe.measurement_scope = "client_interaction_only";
  return safe;
}

export function trackEvent(eventName, params = {}) {
  if (!Object.values(ANALYTICS_EVENTS).includes(eventName)) return;
  if (!CONFIG.analytics.enabled || !hasAnalyticsConsent()) return;

  const safeParams = sanitizeEventParams(params);

  if (typeof window.gtag === "function") {
    window.gtag("event", eventName, safeParams);
  } else if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({ event: eventName, ...safeParams });
  }
}

export function initAnalytics() {
  if (CONFIG.analytics.enabled && hasAnalyticsConsent()) {
    loadAnalyticsScripts();
  }
  window.addEventListener("em:consent-updated", (event) => {
    if (event.detail?.analytics) {
      loadAnalyticsScripts();
    }
  });
}
