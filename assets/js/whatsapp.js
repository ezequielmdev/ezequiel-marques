/**
 * Módulo central de integração com WhatsApp:
 * - Avaliação real de horário comercial no fuso America/Sao_Paulo (sem status online falso)
 * - Abertura explícita de links wa.me após ação do visitante
 * - Vinculação automática dos botões contextuais do site
 */

import { CONFIG } from "./config.js";
import { buildWhatsAppUrl, getContextualMessage } from "./whatsapp-messages.js";
import { ANALYTICS_EVENTS, trackEvent } from "./analytics.js";

/**
 * Avalia o horário comercial configurado em America/Sao_Paulo.
 * Se CONFIG.whatsapp.businessHours for null, retorna status neutro.
 */
export function getBusinessHoursStatus(now = new Date()) {
  const hours = CONFIG.whatsapp.businessHours;
  if (!hours || !Array.isArray(hours.days) || !hours.start || !hours.end) {
    return {
      configured: false,
      isOpen: null,
      message: CONFIG.whatsapp.neutralHoursMessage || "Envie sua mensagem pelo WhatsApp. Responderei assim que possível."
    };
  }

  const timezone = CONFIG.whatsapp.timezone || "America/Sao_Paulo";
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });

  const parts = formatter.formatToParts(now);
  const weekdayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const weekdayStr = parts.find((p) => p.type === "weekday")?.value || "Mon";
  const hourVal = Number(parts.find((p) => p.type === "hour")?.value || 0);
  const minuteVal = Number(parts.find((p) => p.type === "minute")?.value || 0);

  const dayIndex = weekdayMap[weekdayStr] ?? 1;
  const currentMinutes = (hourVal === 24 ? 0 : hourVal) * 60 + minuteVal;

  const [startH, startM] = String(hours.start).split(":").map(Number);
  const [endH, endM] = String(hours.end).split(":").map(Number);
  const startMinutes = startH * 60 + (startM || 0);
  const endMinutes = endH * 60 + (endM || 0);

  const isWithinDay = hours.days.includes(dayIndex);
  const isWithinTime = currentMinutes >= startMinutes && currentMinutes < endMinutes;
  const isOpen = isWithinDay && isWithinTime;

  return {
    configured: true,
    isOpen,
    message: isOpen
      ? (hours.openMessage || "Estamos dentro do horário de atendimento comercial.")
      : (hours.closedMessage || "Você pode enviar sua mensagem normalmente. Responderei assim que possível.")
  };
}

/**
 * Abre o WhatsApp em nova aba somente após clique explícito do visitante.
 */
export function openWhatsAppWithMessage(message, trackingMeta = {}) {
  const url = buildWhatsAppUrl(message);
  trackEvent(ANALYTICS_EVENTS.WHATSAPP_REDIRECT, {
    source: trackingMeta.source || "site",
    flow: trackingMeta.flow || "direct",
    action_type: "redirect_click"
  });
  window.open(url, "_blank", "noopener,noreferrer");
  return url;
}

/**
 * Aplica links contextuais de WhatsApp em todos os elementos [data-wa-context].
 */
export function initContextualWhatsAppLinks() {
  const elements = document.querySelectorAll("[data-wa-context]");
  elements.forEach((el) => {
    const context = el.getAttribute("data-wa-context") || "direct";
    const message = getContextualMessage(context);
    const url = buildWhatsAppUrl(message);

    if (el.tagName === "A") {
      el.setAttribute("href", url);
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
    }

    el.addEventListener("click", (event) => {
      if (el.tagName !== "A") {
        event.preventDefault();
        openWhatsAppWithMessage(message, { source: context, flow: "contextual_button" });
      } else {
        trackEvent(ANALYTICS_EVENTS.WHATSAPP_REDIRECT, {
          source: context,
          flow: "contextual_link",
          action_type: "redirect_click"
        });
      }
    });
  });

  // Atualiza nota neutra / horário na seção de Contato
  const contactHoursEl = document.getElementById("contact-hours-note");
  if (contactHoursEl) {
    contactHoursEl.textContent = getBusinessHoursStatus().message;
  }
}
