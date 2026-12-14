/**
 * Formulário Inteligente de Orçamento (Seção dedicada).
 * - Máscara brasileira de WhatsApp
 * - Validação rigorosa de campos obrigatórios e e-mail opcional
 * - Barra de progresso e prévia em tempo real
 * - Redirecionamento transparente ao WhatsApp 5551992582525 (sem simular envio de e-mail/banco)
 */

import {
  formatBrazilianPhone,
  isValidBrazilianPhone,
  isValidEmail,
  isValidName,
  sanitizeMultiline,
  sanitizeText
} from "./validation.js";
import { buildWhatsAppUrl, formatQuoteMessage } from "./whatsapp-messages.js";
import { ANALYTICS_EVENTS, trackEvent } from "./analytics.js";

export function initQuoteForm() {
  const form = document.getElementById("quote-form");
  if (!form) return;

  const fields = {
    nome: document.getElementById("qf-nome"),
    empresa: document.getElementById("qf-empresa"),
    whatsapp: document.getElementById("qf-whatsapp"),
    email: document.getElementById("qf-email"),
    segmento: document.getElementById("qf-segmento"),
    tipo: document.getElementById("qf-tipo"),
    orcamento: document.getElementById("qf-orcamento"),
    prazo: document.getElementById("qf-prazo"),
    descricao: document.getElementById("qf-descricao"),
    privacidade: document.getElementById("qf-privacidade")
  };

  const errors = {
    nome: document.getElementById("err-nome"),
    empresa: document.getElementById("err-empresa"),
    whatsapp: document.getElementById("err-whatsapp"),
    email: document.getElementById("err-email"),
    segmento: document.getElementById("err-segmento"),
    tipo: document.getElementById("err-tipo"),
    descricao: document.getElementById("err-descricao"),
    privacidade: document.getElementById("err-privacidade")
  };

  const progressFill = document.getElementById("quote-progress-fill");
  const progressLabel = document.getElementById("quote-progress-label");
  const progressBar = document.getElementById("quote-progress-bar");
  const previewBox = document.getElementById("quote-message-preview");
  const resetBtn = document.getElementById("qf-reset");

  function setFieldError(key, message) {
    const input = fields[key];
    const errEl = errors[key];
    if (errEl) errEl.textContent = message || "";
    if (input) {
      input.classList.toggle("is-invalid", Boolean(message));
      input.setAttribute("aria-invalid", message ? "true" : "false");
    }
  }

  function getFormData() {
    return {
      nome: sanitizeText(fields.nome?.value || "", 80),
      empresa: sanitizeText(fields.empresa?.value || "", 100),
      whatsapp: sanitizeText(fields.whatsapp?.value || "", 20),
      email: sanitizeText(fields.email?.value || "", 120),
      segmento: sanitizeText(fields.segmento?.value || "", 80),
      tipo: sanitizeText(fields.tipo?.value || "", 80),
      orcamento: sanitizeText(fields.orcamento?.value || "", 80),
      prazo: sanitizeText(fields.prazo?.value || "", 80),
      descricao: sanitizeMultiline(fields.descricao?.value || "", 700),
      possuiSite: "A confirmar no atendimento"
    };
  }

  function updateProgressAndPreview() {
    const data = getFormData();
    const checks = [
      Boolean(data.nome),
      Boolean(data.empresa),
      isValidBrazilianPhone(data.whatsapp),
      Boolean(data.segmento),
      Boolean(data.tipo),
      Boolean(data.descricao),
      Boolean(fields.privacidade?.checked)
    ];
    const filled = checks.filter(Boolean).length;
    const pct = Math.round((filled / checks.length) * 100);

    if (progressFill) progressFill.style.width = `${pct}%`;
    if (progressLabel) progressLabel.textContent = `${pct}%`;
    if (progressBar) progressBar.setAttribute("aria-valuenow", String(pct));

    if (previewBox) {
      previewBox.textContent = formatQuoteMessage(data);
    }
  }

  function validateField(key) {
    switch (key) {
      case "nome":
        if (!isValidName(fields.nome.value)) {
          setFieldError("nome", "Informe seu nome (mínimo 2 caracteres).");
          return false;
        }
        setFieldError("nome", "");
        return true;

      case "whatsapp":
        if (!isValidBrazilianPhone(fields.whatsapp.value)) {
          setFieldError("whatsapp", "Informe um número de WhatsApp válido com DDD.");
          return false;
        }
        setFieldError("whatsapp", "");
        return true;

      case "email":
        if (!isValidEmail(fields.email.value, true)) {
          setFieldError("email", "Informe um endereço de e-mail válido ou deixe em branco.");
          return false;
        }
        setFieldError("email", "");
        return true;

      case "segmento":
        if (!fields.segmento.value) {
          setFieldError("segmento", "Selecione o segmento do seu negócio.");
          return false;
        }
        setFieldError("segmento", "");
        return true;

      case "tipo":
        if (!fields.tipo.value) {
          setFieldError("tipo", "Selecione o tipo de projeto desejado.");
          return false;
        }
        setFieldError("tipo", "");
        return true;

      case "privacidade":
        if (!fields.privacidade.checked) {
          setFieldError("privacidade", "Confirme a concordância com a Política de Privacidade para prosseguir.");
          return false;
        }
        setFieldError("privacidade", "");
        return true;

      default:
        return true;
    }
  }

  // Máscara em tempo real para o campo de WhatsApp
  fields.whatsapp?.addEventListener("input", (event) => {
    event.target.value = formatBrazilianPhone(event.target.value);
    if (errors.whatsapp?.textContent) validateField("whatsapp");
    updateProgressAndPreview();
  });

  // Atualização contínua da prévia e limpeza de erros
  Object.entries(fields).forEach(([key, el]) => {
    if (!el || key === "whatsapp") return;
    const evtName = el.tagName === "SELECT" || el.type === "checkbox" ? "change" : "input";
    el.addEventListener(evtName, () => {
      if (errors[key]?.textContent) validateField(key);
      updateProgressAndPreview();
    });
    el.addEventListener("blur", () => {
      if (["nome", "whatsapp", "email", "segmento", "tipo"].includes(key)) {
        validateField(key);
      }
    });
  });

  resetBtn?.addEventListener("click", () => {
    form.reset();
    Object.keys(errors).forEach((key) => setFieldError(key, ""));
    updateProgressAndPreview();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const requiredKeys = ["nome", "whatsapp", "email", "segmento", "tipo", "privacidade"];
    let firstInvalid = null;

    requiredKeys.forEach((key) => {
      const ok = validateField(key);
      if (!ok && !firstInvalid) {
        firstInvalid = fields[key];
      }
    });

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const message = formatQuoteMessage(getFormData());
    const url = buildWhatsAppUrl(message);

    trackEvent(ANALYTICS_EVENTS.WHATSAPP_QUOTE_COMPLETED, { source: "quote_form", flow: "form" });
    trackEvent(ANALYTICS_EVENTS.WHATSAPP_REDIRECT, { source: "quote_form", flow: "form", action_type: "redirect_click" });

    window.open(url, "_blank", "noopener,noreferrer");
  });

  updateProgressAndPreview();
}
