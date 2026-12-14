/**
 * Utilitários de validação, máscara brasileira e sanitização segura (prevenção de XSS).
 */

/**
 * Remove caracteres de controle e espaços excedentes de uma entrada textual.
 */
export function sanitizeText(value, maxLength = 500) {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

/**
 * Sanitiza texto preservando quebras de linha úteis para descrições.
 */
export function sanitizeMultiline(value, maxLength = 700) {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\r\n/g, "\n")
    .trim()
    .slice(0, maxLength);
}

/**
 * Valida URLs impedindo protocolos perigosos como javascript: ou data:.
 */
export function isSafeUrl(url) {
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("./") || trimmed.startsWith("../") || trimmed.startsWith("#")) {
    return true;
  }
  try {
    const parsed = new URL(trimmed, window.location.origin);
    return ["https:", "http:", "mailto:"].includes(parsed.protocol);
  } catch {
    return false;
  }
}

/**
 * Aplica máscara de telefone/WhatsApp brasileiro: (XX) XXXXX-XXXX ou (XX) XXXX-XXXX.
 */
export function formatBrazilianPhone(raw) {
  const digits = String(raw || "").replace(/\D/g, "").slice(0, 11);
  if (digits.length === 0) return "";
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
}

/**
 * Valida se o telefone brasileiro possui 10 ou 11 dígitos válidos (DDD + número).
 */
export function isValidBrazilianPhone(value) {
  const digits = String(value || "").replace(/\D/g, "");
  if (digits.length !== 10 && digits.length !== 11) return false;
  const ddd = Number(digits.slice(0, 2));
  if (ddd < 11 || ddd > 99) return false;
  if (/^(\d)\1+$/.test(digits)) return false;
  return true;
}

/**
 * Valida formato de e-mail quando preenchido (campo opcional aceita vazio).
 */
export function isValidEmail(value, optional = false) {
  const clean = sanitizeText(value, 120);
  if (!clean) return optional;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean);
}

/**
 * Valida nome mínimo legível.
 */
export function isValidName(value) {
  const clean = sanitizeText(value, 80);
  return clean.length >= 2;
}

/**
 * Formata valor monetário conforme configuração (BRL).
 */
export function formatCurrency(amount, locale = "pt-BR", currency = "BRL") {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(amount);
}
