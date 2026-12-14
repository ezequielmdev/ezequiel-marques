/**
 * Gerenciamento de consentimento e preferências de cookies (LGPD).
 * Só exibe banner automaticamente quando analytics estiver habilitado em config.js.
 */

import { CONFIG } from "./config.js";

const CONSENT_STORAGE_KEY = "em_privacy_consent_v1";

export function getConsentPreferences() {
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return {
      essential: true,
      analytics: Boolean(parsed.analytics),
      updatedAt: parsed.updatedAt || null
    };
  } catch {
    return null;
  }
}

export function hasAnalyticsConsent() {
  if (!CONFIG.analytics.enabled) return false;
  const prefs = getConsentPreferences();
  return Boolean(prefs && prefs.analytics);
}

function saveConsentPreferences(analyticsAllowed) {
  const payload = {
    essential: true,
    analytics: Boolean(analyticsAllowed),
    updatedAt: new Date().toISOString()
  };
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Armazenamento indisponível (ex.: modo privado restrito)
  }
  window.dispatchEvent(new CustomEvent("em:consent-updated", { detail: payload }));
  return payload;
}

export function initConsentManager() {
  const banner = document.getElementById("consent-banner");
  const bannerAccept = document.getElementById("consent-banner-accept");
  const bannerDecline = document.getElementById("consent-banner-decline");

  const modal = document.getElementById("consent-modal");
  const openBtn = document.getElementById("open-consent-preferences");
  const closeBtn = document.getElementById("consent-modal-close");
  const saveBtn = document.getElementById("consent-save-btn");
  const rejectBtn = document.getElementById("consent-reject-btn");
  const toggle = document.getElementById("consent-analytics-toggle");
  const statusEl = document.getElementById("consent-analytics-status");

  let lastFocused = null;

  const hideBanner = () => {
    if (banner) banner.classList.remove("is-visible");
  };

  const openModal = () => {
    if (!modal) return;
    lastFocused = document.activeElement;
    const prefs = getConsentPreferences();
    if (toggle) {
      toggle.checked = Boolean(prefs && prefs.analytics);
      toggle.disabled = !CONFIG.analytics.enabled;
    }
    if (statusEl) {
      statusEl.textContent = CONFIG.analytics.enabled
        ? "Métricas anônimas de cliques e navegação (sem envio de nomes, telefones ou mensagens pessoais)."
        : "Atualmente nenhum rastreador externo está ativo. Apenas o funcionamento essencial do site está em uso.";
    }
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    closeBtn?.focus();
  };

  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  };

  // Exibe banner somente se analytics estiver ativado em config.js e o usuário ainda não tiver escolhido
  if (CONFIG.analytics.enabled && (CONFIG.analytics.measurementId || CONFIG.analytics.gtmId)) {
    const existing = getConsentPreferences();
    if (!existing && banner) {
      banner.classList.add("is-visible");
    }
  }

  bannerAccept?.addEventListener("click", () => {
    saveConsentPreferences(true);
    hideBanner();
  });

  bannerDecline?.addEventListener("click", () => {
    saveConsentPreferences(false);
    hideBanner();
  });

  openBtn?.addEventListener("click", openModal);
  closeBtn?.addEventListener("click", closeModal);

  modal?.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal?.classList.contains("is-open")) {
      closeModal();
    }
  });

  saveBtn?.addEventListener("click", () => {
    saveConsentPreferences(Boolean(toggle && !toggle.disabled && toggle.checked));
    hideBanner();
    closeModal();
  });

  rejectBtn?.addEventListener("click", () => {
    if (toggle) toggle.checked = false;
    saveConsentPreferences(false);
    hideBanner();
    closeModal();
  });
}
