/**
 * Geradores padronizados de mensagens comerciais para o WhatsApp.
 * Todas as mensagens usam codificação segura via encodeURIComponent.
 */

import { CONFIG } from "./config.js";
import { sanitizeMultiline, sanitizeText, formatCurrency } from "./validation.js";

/**
 * Monta o link oficial do WhatsApp (wa.me) com o número centralizado em config.js.
 */
export function buildWhatsAppUrl(message = "") {
  const cleanNumber = String(CONFIG.whatsapp.number || "").replace(/\D/g, "");
  const base = `https://wa.me/${cleanNumber}`;
  const cleanMessage = typeof message === "string" ? message.trim() : "";
  if (!cleanMessage) return base;
  return `${base}?text=${encodeURIComponent(cleanMessage)}`;
}

/**
 * Mensagens contextuais por seção do website.
 */
export function getContextualMessage(contextKey, extra = {}) {
  const monthlyPrice = formatCurrency(
    CONFIG.pricing.monthlyStartingPrice,
    CONFIG.pricing.locale,
    CONFIG.pricing.currency
  );

  const messages = {
    hero: "Olá, Ezequiel! Conheci seu site e gostaria de solicitar um orçamento para desenvolver um projeto web.",
    about: "Olá, Ezequiel! Conheci seu trabalho pelo site e gostaria de conversar sobre um projeto web para meu negócio.",
    process: "Olá, Ezequiel! Vi as etapas do seu processo de desenvolvimento e quero começar meu projeto web.",
    faq: "Olá, Ezequiel! Li as perguntas frequentes no seu site e ainda tenho algumas dúvidas. Podemos conversar?",
    contact: "Olá, Ezequiel! Acessei seu site e gostaria de iniciar uma conversa sobre desenvolvimento web.",
    footer: "Olá, Ezequiel! Vim pelo seu site e gostaria de receber mais informações sobre seus serviços.",
    direct: "Olá, Ezequiel! Acessei seu site e gostaria de conversar diretamente pelo WhatsApp.",
    "service-institucional": "Olá, Ezequiel! Tenho interesse na criação de um site institucional para minha empresa.",
    "service-landing": "Olá, Ezequiel! Gostaria de desenvolver uma landing page para divulgar meus serviços.",
    "plan-essencial": "Olá, Ezequiel! Acessei seu site e tenho interesse no Plano Projeto Essencial. Gostaria de receber uma proposta.",
    "plan-mensal": `Olá, Ezequiel! Acessei seu site e tenho interesse no Plano Mensal a partir de ${monthlyPrice}. Gostaria de entender melhor as condições e os serviços inclusos.`,
    "plan-anual": "Olá, Ezequiel! Gostaria de receber uma proposta para contratação do Plano Anual.",
    support: "Olá, Ezequiel! Já sou cliente e gostaria de solicitar suporte para meu projeto."
  };

  if (contextKey === "portfolio" && extra.projectName) {
    const safeName = sanitizeText(extra.projectName, 120);
    return `Olá, Ezequiel! Vi o projeto ${safeName} no seu portfólio e gostaria de desenvolver um site semelhante para meu negócio.`;
  }

  return messages[contextKey] || messages.direct;
}

/**
 * Formata a mensagem estruturada de solicitação de orçamento (Central ou Formulário).
 */
export function formatQuoteMessage(data = {}) {
  const field = (value, fallback = "Não informado") => {
    const clean = sanitizeText(value || "", 160);
    return clean || fallback;
  };

  const extraInfo = sanitizeMultiline(data.informacoes || data.descricao || "", 700) || "Nenhuma informação adicional.";

  const lines = [
    "SOLICITAÇÃO DE ORÇAMENTO — EM DESENVOLVIMENTO WEB",
    "",
    "Olá, Ezequiel! Acessei seu site e gostaria de solicitar um orçamento.",
    "",
    "Informações do projeto",
    `Nome: ${field(data.nome)}`,
    `Empresa: ${field(data.empresa)}`,
    `Segmento: ${field(data.segmento)}`,
    `Tipo de projeto: ${field(data.tipoProjeto || data.tipo)}`,
    `Possui site atualmente: ${field(data.possuiSite, "Não informado")}`,
    `Orçamento estimado: ${field(data.orcamento, "Ainda não sei")}`,
    `Prazo desejado: ${field(data.prazo, "A definir")}`
  ];

  const phone = sanitizeText(data.whatsapp || "", 24);
  if (phone) {
    lines.push(`WhatsApp para contato: ${phone}`);
  }

  const email = sanitizeText(data.email || "", 120);
  if (email) {
    lines.push(`E-mail: ${email}`);
  }

  lines.push(`Informações adicionais: ${extraInfo}`);
  lines.push("");
  lines.push("Aguardo seu retorno para conversarmos sobre o projeto.");

  return lines.join("\n");
}

/**
 * Formata a mensagem estruturada de suporte para clientes existentes.
 */
export function formatSupportMessage(data = {}) {
  const assunto = sanitizeText(data.assunto || "", 120) || "Atendimento ao cliente";
  const projeto = sanitizeText(data.projeto || "", 120) || "Não informado";
  const descricao = sanitizeMultiline(data.descricao || "", 600) || "Gostaria de conversar sobre minha solicitação.";

  return [
    "SOLICITAÇÃO DE SUPORTE — EM DESENVOLVIMENTO WEB",
    "",
    "Olá, Ezequiel! Já sou cliente e gostaria de solicitar suporte para meu projeto.",
    "",
    `Assunto: ${assunto}`,
    `Projeto / Site: ${projeto}`,
    `Descrição: ${descricao}`,
    "",
    "Aguardo seu retorno."
  ].join("\n");
}
