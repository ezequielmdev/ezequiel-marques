/**
 * Central Inteligente de Atendimento Comercial — WhatsApp (EM Desenvolvimento Web)
 *
 * Funcionalidades:
 * - Botão flutuante responsivo com tooltip e respeito às áreas seguras mobile
 * - Interface profissional identificada claramente como atendimento automatizado inicial
 * - Fluxos interativos por etapas em JavaScript puro (sem APIs externas de IA)
 * - Opções completas: criar site, landing page, catálogo digital, sistema, planos, orçamento, suporte cliente, outros
 * - Botão Voltar, Avançar/Pular, Reiniciar atendimento, barra de progresso, validação e prévia final
 * - Persistência temporária opcional em sessionStorage (sem dados sensíveis; limpa ao reiniciar)
 * - Redirecionamento ao WhatsApp (wa.me/5551992582525) somente após clique explícito do visitante
 */

import { CONFIG } from "./config.js";
import { ANALYTICS_EVENTS, trackEvent } from "./analytics.js";
import {
  buildWhatsAppUrl,
  formatQuoteMessage,
  formatSupportMessage,
  getContextualMessage
} from "./whatsapp-messages.js";
import { getBusinessHoursStatus } from "./whatsapp.js";
import { formatCurrency, sanitizeMultiline, sanitizeText } from "./validation.js";

const SESSION_KEY = "em_wa_chat_session_v1";

const SEGMENTS = [
  "Barbearia",
  "Clínica",
  "Restaurante",
  "Loja",
  "Academia",
  "Imobiliária",
  "Profissional autônomo",
  "Prestador de serviços",
  "Outro segmento"
];

const SITE_TYPES = [
  "Site institucional",
  "Landing page",
  "Catálogo digital",
  "Site para negócio local",
  "Sistema web personalizado",
  "Ainda estou avaliando"
];

const BUDGET_OPTIONS = [
  "Ainda não sei",
  "Até R$ 500",
  "Entre R$ 500 e R$ 1.000",
  "Entre R$ 1.000 e R$ 2.000",
  "Acima de R$ 2.000",
  "Tenho interesse em um plano mensal"
];

const TIMELINE_OPTIONS = [
  "O quanto antes",
  "Neste mês",
  "Em 1 a 2 meses",
  "Estou apenas planejando"
];

const SUPPORT_TOPICS = [
  "Solicitar atualização do site",
  "Informar um problema técnico",
  "Solicitar alteração de conteúdo",
  "Consultar manutenção",
  "Conversar sobre meu contrato",
  "Outros assuntos"
];

const QUOTE_STEPS = [
  {
    key: "nome",
    question: "Para começar, qual é o seu nome?",
    type: "text",
    placeholder: "Digite seu nome (opcional)",
    optional: true,
    maxLength: 80
  },
  {
    key: "empresa",
    question: "Qual é o nome da sua empresa ou projeto?",
    type: "text",
    placeholder: "Ex.: Barbearia Central",
    optional: true,
    maxLength: 100
  },
  {
    key: "segmento",
    question: "Qual é o segmento do seu negócio?",
    type: "choice",
    options: SEGMENTS,
    grid: true,
    optional: false
  },
  {
    key: "possuiSite",
    question: "Você já possui um site atualmente?",
    type: "choice",
    options: ["Não, será meu primeiro site", "Sim, quero reformular", "Sim, quero um projeto complementar"],
    optional: false
  },
  {
    key: "tipoProjeto",
    question: "Qual tipo de site ou solução deseja desenvolver?",
    type: "choice",
    options: SITE_TYPES,
    grid: true,
    optional: false
  },
  {
    key: "orcamento",
    question: "Qual é seu orçamento aproximado?",
    type: "choice",
    options: BUDGET_OPTIONS,
    optional: false
  },
  {
    key: "prazo",
    question: "Quando pretende iniciar o projeto?",
    type: "choice",
    options: TIMELINE_OPTIONS,
    grid: true,
    optional: true
  },
  {
    key: "informacoes",
    question: "Gostaria de acrescentar alguma informação sobre o projeto?",
    type: "textarea",
    placeholder: "Ex.: referências, páginas desejadas, integração com Instagram ou catálogo...",
    optional: true,
    maxLength: 500
  }
];

function createDefaultState() {
  return {
    view: "menu", // menu | quote | quote_preview | plans | support_topic | support_details | support_preview | other
    stepIndex: 0,
    quote: {
      nome: "",
      empresa: "",
      segmento: "",
      possuiSite: "",
      tipoProjeto: "",
      orcamento: "",
      prazo: "",
      informacoes: ""
    },
    support: {
      assunto: "",
      projeto: "",
      descricao: ""
    },
    otherMessage: ""
  };
}

function loadSessionState() {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    const base = createDefaultState();
    return {
      ...base,
      view: typeof parsed.view === "string" ? parsed.view : "menu",
      stepIndex: Number.isInteger(parsed.stepIndex) ? parsed.stepIndex : 0,
      quote: { ...base.quote, ...(parsed.quote || {}) },
      support: { ...base.support, ...(parsed.support || {}) },
      otherMessage: typeof parsed.otherMessage === "string" ? parsed.otherMessage : ""
    };
  } catch {
    return createDefaultState();
  }
}

function saveSessionState(state) {
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(state));
  } catch {
    // sessionStorage indisponível
  }
}

function clearSessionState() {
  try {
    window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // sessionStorage indisponível
  }
}

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (typeof text === "string") el.textContent = text;
  return el;
}

function createWhatsAppIconSvg() {
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "currentColor");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(svgNS, "path");
  path.setAttribute(
    "d",
    "M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.59 5.95L0 24l6.32-1.66a11.87 11.87 0 0 0 5.74 1.46h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42ZM12.06 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.75.98 1-3.66-.24-.38a9.85 9.85 0 0 1-1.51-5.25c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.89 7c0 5.46-4.44 9.89-9.89 9.89Zm5.42-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.65-2.05-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z"
  );
  svg.appendChild(path);
  return svg;
}

function createCloseSvg() {
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("width", "18");
  svg.setAttribute("height", "18");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("aria-hidden", "true");
  const l1 = document.createElementNS(svgNS, "line");
  l1.setAttribute("x1", "18"); l1.setAttribute("y1", "6"); l1.setAttribute("x2", "6"); l1.setAttribute("y2", "18");
  const l2 = document.createElementNS(svgNS, "line");
  l2.setAttribute("x1", "6"); l2.setAttribute("y1", "6"); l2.setAttribute("x2", "18"); l2.setAttribute("y2", "18");
  svg.append(l1, l2);
  return svg;
}

export function initWhatsAppChat() {
  if (!CONFIG.whatsapp.enabled) return null;

  const root = document.getElementById("wa-widget-root");
  if (!root) return null;

  let state = loadSessionState();
  let isOpen = false;
  let lastFocusedBeforeOpen = null;

  // Estrutura principal da janela de chat
  const chatWin = createEl("section", "wa-chat-window");
  chatWin.id = "wa-chat-window";
  chatWin.setAttribute("role", "dialog");
  chatWin.setAttribute("aria-label", "Central de atendimento comercial Ezequiel Marques");
  chatWin.setAttribute("aria-hidden", "true");

  // Header
  const header = createEl("header", "wa-chat-header");
  const brand = createEl("div", "wa-chat-brand");
  const avatar = createEl("img", "wa-chat-avatar");
  avatar.src = "./favicon.svg";
  avatar.alt = "Logotipo EM";
  avatar.width = 40;
  avatar.height = 40;

  const titleWrap = createEl("div");
  titleWrap.append(
    createEl("div", "wa-chat-title", CONFIG.business.name),
    createEl("div", "wa-chat-subtitle", "Atendimento comercial")
  );
  brand.append(avatar, titleWrap);

  const headerActions = createEl("div", "wa-chat-header-actions");
  const closeBtn = createEl("button", "wa-icon-btn");
  closeBtn.type = "button";
  closeBtn.setAttribute("aria-label", "Fechar central de atendimento");
  closeBtn.appendChild(createCloseSvg());
  headerActions.appendChild(closeBtn);
  header.append(brand, headerActions);

  // Barra de identificação automatizada e horário configurável
  const metaBar = createEl("div", "wa-meta-bar");
  const autoBadge = createEl("span", "wa-auto-badge", "Atendimento automatizado inicial");
  const hoursText = createEl("span", "wa-hours-text", getBusinessHoursStatus().message);
  metaBar.append(autoBadge, hoursText);

  // Barra de progresso
  const progressWrap = createEl("div", "wa-progress-wrap");
  const progressMeta = createEl("div", "wa-progress-meta");
  const progressLabel = createEl("span", "", "Etapa 1 de 8");
  const progressPct = createEl("span", "", "0%");
  progressMeta.append(progressLabel, progressPct);
  const progressTrack = createEl("div", "wa-progress-track");
  const progressFill = createEl("div", "wa-progress-fill");
  progressTrack.appendChild(progressFill);
  progressWrap.append(progressMeta, progressTrack);

  // Corpo dinâmico
  const body = createEl("div", "wa-chat-body");
  body.setAttribute("aria-live", "polite");

  // Rodapé persistente
  const footer = createEl("footer", "wa-chat-footer");
  const footerRow = createEl("div", "wa-footer-row");

  const directBtn = createEl("a", "btn btn--whatsapp wa-direct-link", "Conversar diretamente pelo WhatsApp");
  directBtn.href = buildWhatsAppUrl(getContextualMessage("direct"));
  directBtn.target = "_blank";
  directBtn.rel = "noopener noreferrer";
  directBtn.addEventListener("click", () => {
    trackEvent(ANALYTICS_EVENTS.WHATSAPP_REDIRECT, { source: "chat_footer", flow: "direct", action_type: "redirect_click" });
  });

  const resetBtn = createEl("button", "wa-reset-btn", "Reiniciar");
  resetBtn.type = "button";
  resetBtn.title = "Reiniciar atendimento e limpar dados temporários";
  resetBtn.addEventListener("click", () => {
    clearSessionState();
    state = createDefaultState();
    render();
  });

  footerRow.append(directBtn, resetBtn);
  const disclaimer = createEl(
    "p",
    "wa-disclaimer",
    `WhatsApp oficial: ${CONFIG.whatsapp.displayNumber} • O envio é confirmado por você no aplicativo.`
  );
  footer.append(footerRow, disclaimer);

  chatWin.append(header, metaBar, progressWrap, body, footer);

  // FAB + Tooltip
  const fabWrap = createEl("div", "wa-fab-wrap");
  const tooltip = createEl("div", "wa-tooltip", "Precisa de um site? Fale comigo.");
  tooltip.id = "wa-fab-tooltip";

  const fab = createEl("button", "wa-fab");
  fab.type = "button";
  fab.id = "wa-fab-button";
  fab.setAttribute("aria-label", "Abrir central de atendimento pelo WhatsApp");
  fab.setAttribute("aria-expanded", "false");
  fab.setAttribute("aria-controls", "wa-chat-window");
  fab.setAttribute("aria-describedby", "wa-fab-tooltip");
  fab.appendChild(createWhatsAppIconSvg());

  fabWrap.append(tooltip, fab);
  root.append(chatWin, fabWrap);

  function updateHoursBanner() {
    hoursText.textContent = getBusinessHoursStatus().message;
  }

  function setProgress(visible, current = 0, total = QUOTE_STEPS.length, labelOverride = "") {
    progressWrap.classList.toggle("is-visible", visible);
    if (!visible) return;
    const pct = total > 0 ? Math.round((current / total) * 100) : 0;
    progressLabel.textContent = labelOverride || `Etapa ${Math.min(current + 1, total)} de ${total}`;
    progressPct.textContent = `${pct}%`;
    progressFill.style.width = `${pct}%`;
  }

  function startQuoteFlow(presetType = "") {
    state.view = "quote";
    state.stepIndex = 0;
    if (presetType) {
      state.quote.tipoProjeto = presetType;
    }
    saveSessionState(state);
    trackEvent(ANALYTICS_EVENTS.WHATSAPP_QUOTE_STARTED, { source: "whatsapp_hub", flow: "quote_assistant" });
    render();
  }

  function renderMenu() {
    setProgress(false);
    body.replaceChildren();

    body.appendChild(
      createEl(
        "div",
        "wa-bubble",
        "Olá! Seja bem-vindo à Ezequiel Marques — Desenvolvimento Web. Como posso ajudar seu negócio hoje?"
      )
    );

    const options = [
      {
        label: "Quero criar um site",
        id: "criar-site",
        action: () => {
          trackEvent(ANALYTICS_EVENTS.WHATSAPP_SERVICE_SELECTED, { service_id: "criar-site", flow: "quote" });
          startQuoteFlow("");
        }
      },
      {
        label: "Quero uma landing page",
        id: "landing-page",
        action: () => {
          trackEvent(ANALYTICS_EVENTS.WHATSAPP_SERVICE_SELECTED, { service_id: "landing-page", flow: "quote" });
          startQuoteFlow("Landing page");
        }
      },
      {
        label: "Quero um catálogo digital",
        id: "catalogo-digital",
        action: () => {
          trackEvent(ANALYTICS_EVENTS.WHATSAPP_SERVICE_SELECTED, { service_id: "catalogo-digital", flow: "quote" });
          startQuoteFlow("Catálogo digital");
        }
      },
      {
        label: "Quero um sistema personalizado",
        id: "sistema-personalizado",
        action: () => {
          trackEvent(ANALYTICS_EVENTS.WHATSAPP_SERVICE_SELECTED, { service_id: "sistema-personalizado", flow: "quote" });
          startQuoteFlow("Sistema web personalizado");
        }
      },
      {
        label: "Consultar planos e valores",
        id: "planos",
        action: () => {
          trackEvent(ANALYTICS_EVENTS.WHATSAPP_SERVICE_SELECTED, { service_id: "planos", flow: "plans" });
          state.view = "plans";
          saveSessionState(state);
          render();
        }
      },
      {
        label: "Solicitar orçamento",
        id: "orcamento",
        action: () => {
          trackEvent(ANALYTICS_EVENTS.WHATSAPP_SERVICE_SELECTED, { service_id: "orcamento", flow: "quote" });
          startQuoteFlow("");
        }
      },
      {
        label: "Já sou cliente",
        id: "suporte",
        action: () => {
          trackEvent(ANALYTICS_EVENTS.SUPPORT_WHATSAPP_CLICK, { source: "whatsapp_hub", flow: "support" });
          state.view = "support_topic";
          saveSessionState(state);
          render();
        }
      },
      {
        label: "Outros assuntos",
        id: "outros",
        action: () => {
          trackEvent(ANALYTICS_EVENTS.WHATSAPP_SERVICE_SELECTED, { service_id: "outros", flow: "other" });
          state.view = "other";
          saveSessionState(state);
          render();
        }
      }
    ];

    const list = createEl("div", "wa-options-list");
    options.forEach((opt) => {
      const btn = createEl("button", "wa-option-btn");
      btn.type = "button";
      btn.append(createEl("span", "", opt.label), createEl("span", "", "→"));
      btn.addEventListener("click", opt.action);
      list.appendChild(btn);
    });
    body.appendChild(list);
  }

  function renderQuoteStep() {
    if (!CONFIG.whatsapp.quoteAssistantEnabled) {
      renderMenu();
      return;
    }

    const step = QUOTE_STEPS[state.stepIndex];
    if (!step) {
      state.view = "quote_preview";
      saveSessionState(state);
      renderQuotePreview();
      return;
    }

    setProgress(true, state.stepIndex, QUOTE_STEPS.length);
    body.replaceChildren();

    if (state.quote.tipoProjeto && step.key !== "tipoProjeto" && state.stepIndex === 0) {
      body.appendChild(
        createEl("div", "wa-bubble wa-bubble--user", `Interesse selecionado: ${state.quote.tipoProjeto}`)
      );
    }

    body.appendChild(createEl("div", "wa-bubble", step.question));

    const errorEl = createEl("div", "wa-field-error");
    errorEl.setAttribute("role", "alert");

    const goNext = (value) => {
      state.quote[step.key] = value;
      if (state.stepIndex + 1 >= QUOTE_STEPS.length) {
        state.view = "quote_preview";
        trackEvent(ANALYTICS_EVENTS.WHATSAPP_QUOTE_COMPLETED, { source: "whatsapp_hub", flow: "quote_assistant" });
      } else {
        state.stepIndex += 1;
      }
      saveSessionState(state);
      render();
    };

    const goBack = () => {
      if (state.stepIndex > 0) {
        state.stepIndex -= 1;
      } else {
        state.view = "menu";
      }
      saveSessionState(state);
      render();
    };

    if (step.type === "choice") {
      const wrap = createEl("div", step.grid ? "wa-options-grid" : "wa-options-list");
      step.options.forEach((opt) => {
        const isSelected = state.quote[step.key] === opt;
        const btn = createEl(
          "button",
          `wa-option-btn${step.grid ? " wa-option-btn--compact" : ""}${isSelected ? " is-selected" : ""}`,
          opt
        );
        btn.type = "button";
        btn.addEventListener("click", () => goNext(opt));
        wrap.appendChild(btn);
      });
      body.appendChild(wrap);
      body.appendChild(errorEl);

      const navActions = createEl("div", "wa-step-actions");
      const backBtn = createEl("button", "btn btn--ghost", "Voltar");
      backBtn.type = "button";
      backBtn.addEventListener("click", goBack);
      navActions.appendChild(backBtn);

      if (step.optional || state.quote[step.key]) {
        const nextBtn = createEl(
          "button",
          "btn btn--primary",
          state.quote[step.key] ? "Avançar" : "Pular"
        );
        nextBtn.type = "button";
        nextBtn.addEventListener("click", () => goNext(state.quote[step.key] || "Não informado"));
        navActions.appendChild(nextBtn);
      }
      body.appendChild(navActions);
    } else {
      const fieldWrap = createEl("div", "wa-step-field");
      const input = step.type === "textarea"
        ? createEl("textarea", "wa-textarea")
        : createEl("input", "wa-input");

      if (step.type !== "textarea") input.type = "text";
      input.placeholder = step.placeholder || "";
      input.maxLength = step.maxLength || 200;
      input.value = state.quote[step.key] || "";
      input.setAttribute("aria-label", step.question);

      fieldWrap.append(input, errorEl);
      body.appendChild(fieldWrap);

      const submitTextStep = () => {
        const clean = step.type === "textarea"
          ? sanitizeMultiline(input.value, step.maxLength || 500)
          : sanitizeText(input.value, step.maxLength || 120);

        if (!step.optional && !clean) {
          errorEl.textContent = "Por favor, preencha este campo para continuar.";
          input.focus();
          return;
        }
        goNext(clean);
      };

      if (step.type !== "textarea") {
        input.addEventListener("keydown", (event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            submitTextStep();
          }
        });
      }

      const actions = createEl("div", "wa-step-actions");
      const backBtn = createEl("button", "btn btn--ghost", "Voltar");
      backBtn.type = "button";
      backBtn.addEventListener("click", goBack);

      const skipBtn = step.optional ? createEl("button", "btn btn--secondary", "Pular") : null;
      if (skipBtn) {
        skipBtn.type = "button";
        skipBtn.addEventListener("click", () => goNext(""));
      }

      const nextBtn = createEl(
        "button",
        "btn btn--primary",
        state.stepIndex === QUOTE_STEPS.length - 1 ? "Ver prévia" : "Avançar"
      );
      nextBtn.type = "button";
      nextBtn.addEventListener("click", submitTextStep);

      actions.appendChild(backBtn);
      if (skipBtn) actions.appendChild(skipBtn);
      actions.appendChild(nextBtn);
      body.appendChild(actions);

      setTimeout(() => input.focus(), 30);
    }
  }

  function renderQuotePreview() {
    setProgress(true, QUOTE_STEPS.length, QUOTE_STEPS.length, "Prévia do orçamento pronta");
    body.replaceChildren();

    body.appendChild(
      createEl(
        "div",
        "wa-bubble",
        "Sua solicitação foi organizada. Confira a prévia abaixo e clique no botão verde para abrir o WhatsApp e confirmar o envio."
      )
    );

    const formatted = formatQuoteMessage(state.quote);
    const previewBox = createEl("div", "wa-preview-box", formatted);
    body.appendChild(previewBox);

    const actions = createEl("div", "wa-step-actions");
    const backBtn = createEl("button", "btn btn--ghost", "Voltar e editar");
    backBtn.type = "button";
    backBtn.addEventListener("click", () => {
      state.view = "quote";
      state.stepIndex = QUOTE_STEPS.length - 1;
      saveSessionState(state);
      render();
    });

    const sendLink = createEl("a", "btn btn--whatsapp", "Enviar orçamento no WhatsApp");
    sendLink.href = buildWhatsAppUrl(formatted);
    sendLink.target = "_blank";
    sendLink.rel = "noopener noreferrer";
    sendLink.addEventListener("click", () => {
      trackEvent(ANALYTICS_EVENTS.WHATSAPP_REDIRECT, {
        source: "whatsapp_hub_quote_preview",
        flow: "quote_assistant",
        action_type: "redirect_click"
      });
    });

    actions.append(backBtn, sendLink);
    body.appendChild(actions);
  }

  function renderPlansView() {
    setProgress(false);
    body.replaceChildren();

    const monthlyFormatted = formatCurrency(
      CONFIG.pricing.monthlyStartingPrice,
      CONFIG.pricing.locale,
      CONFIG.pricing.currency
    );

    body.appendChild(
      createEl(
        "div",
        "wa-bubble",
        "Confira um resumo das modalidades comerciais. Condições, escopo e limites são definidos em proposta e contrato:"
      )
    );

    const cards = [
      {
        title: "Plano Projeto Essencial",
        desc: "Desenvolvimento de site profissional responsivo com WhatsApp e SEO básico. Valor sob consulta.",
        msg: getContextualMessage("plan-essencial"),
        id: "essencial"
      },
      {
        title: `Plano Mensal — A partir de ${monthlyFormatted}/mês`,
        desc: "Suporte técnico, manutenção, atualizações conforme limites contratados e acompanhamento do site.",
        msg: getContextualMessage("plan-mensal"),
        id: "mensal"
      },
      {
        title: "Plano Anual",
        desc: "Condições especiais para pagamento antecipado, suporte e manutenção durante a vigência contratada.",
        msg: getContextualMessage("plan-anual"),
        id: "anual"
      }
    ];

    cards.forEach((plan) => {
      const card = createEl("div", "wa-plan-mini");
      card.append(createEl("strong", "", plan.title), createEl("span", "", plan.desc));
      const link = createEl("a", "btn btn--whatsapp btn--sm", "Consultar no WhatsApp");
      link.href = buildWhatsAppUrl(plan.msg);
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.addEventListener("click", () => {
        trackEvent(ANALYTICS_EVENTS.PRICING_WHATSAPP_CLICK, {
          source: "whatsapp_hub_plans",
          plan_id: plan.id,
          action_type: "redirect_click"
        });
      });
      card.appendChild(link);
      body.appendChild(card);
    });

    const backWrap = createEl("div", "wa-step-actions");
    const backBtn = createEl("button", "btn btn--ghost", "Voltar ao menu");
    backBtn.type = "button";
    backBtn.addEventListener("click", () => {
      state.view = "menu";
      saveSessionState(state);
      render();
    });
    backWrap.appendChild(backBtn);
    body.appendChild(backWrap);
  }

  function renderSupportTopic() {
    setProgress(true, 0, 2, "Suporte ao cliente • Etapa 1 de 2");
    body.replaceChildren();

    body.appendChild(
      createEl(
        "div",
        "wa-bubble",
        "Área de atendimento para clientes existentes. Como posso ajudar no seu projeto hoje?"
      )
    );
    body.appendChild(
      createEl(
        "div",
        "wa-bubble wa-bubble--warn",
        "Aviso de segurança: nunca informe senhas, códigos de acesso ou credenciais privadas por aqui."
      )
    );

    const list = createEl("div", "wa-options-list");
    SUPPORT_TOPICS.forEach((topic) => {
      const btn = createEl("button", "wa-option-btn", topic);
      btn.type = "button";
      btn.addEventListener("click", () => {
        state.support.assunto = topic;
        state.view = "support_details";
        saveSessionState(state);
        render();
      });
      list.appendChild(btn);
    });
    body.appendChild(list);

    const actions = createEl("div", "wa-step-actions");
    const backBtn = createEl("button", "btn btn--ghost", "Voltar ao menu");
    backBtn.type = "button";
    backBtn.addEventListener("click", () => {
      state.view = "menu";
      saveSessionState(state);
      render();
    });
    actions.appendChild(backBtn);
    body.appendChild(actions);
  }

  function renderSupportDetails() {
    setProgress(true, 1, 2, "Suporte ao cliente • Etapa 2 de 2");
    body.replaceChildren();

    body.appendChild(createEl("div", "wa-bubble wa-bubble--user", state.support.assunto));
    body.appendChild(
      createEl(
        "div",
        "wa-bubble",
        "Informe o nome do projeto/site e uma breve descrição da sua solicitação (sem enviar senhas ou dados sensíveis)."
      )
    );

    const fieldWrap = createEl("div", "wa-step-field");
    const projInput = createEl("input", "wa-input");
    projInput.type = "text";
    projInput.placeholder = "Nome do projeto ou site";
    projInput.maxLength = 120;
    projInput.value = state.support.projeto || "";

    const descInput = createEl("textarea", "wa-textarea");
    descInput.placeholder = "Descreva brevemente a atualização, dúvida ou problema técnico...";
    descInput.maxLength = 500;
    descInput.value = state.support.descricao || "";

    const err = createEl("div", "wa-field-error");
    err.setAttribute("role", "alert");

    fieldWrap.append(projInput, descInput, err);
    body.appendChild(fieldWrap);

    const actions = createEl("div", "wa-step-actions");
    const backBtn = createEl("button", "btn btn--ghost", "Voltar");
    backBtn.type = "button";
    backBtn.addEventListener("click", () => {
      state.view = "support_topic";
      saveSessionState(state);
      render();
    });

    const nextBtn = createEl("button", "btn btn--primary", "Gerar solicitação");
    nextBtn.type = "button";
    nextBtn.addEventListener("click", () => {
      const projeto = sanitizeText(projInput.value, 120);
      const descricao = sanitizeMultiline(descInput.value, 500);
      if (!projeto) {
        err.textContent = "Informe o nome do seu projeto ou site.";
        projInput.focus();
        return;
      }
      state.support.projeto = projeto;
      state.support.descricao = descricao;
      state.view = "support_preview";
      saveSessionState(state);
      render();
    });

    actions.append(backBtn, nextBtn);
    body.appendChild(actions);
    setTimeout(() => projInput.focus(), 30);
  }

  function renderSupportPreview() {
    setProgress(true, 2, 2, "Solicitação de suporte pronta");
    body.replaceChildren();

    const msg = formatSupportMessage(state.support);
    body.appendChild(createEl("div", "wa-bubble", "Confira sua solicitação de suporte antes de abrir o WhatsApp:"));
    body.appendChild(createEl("div", "wa-preview-box", msg));

    const actions = createEl("div", "wa-step-actions");
    const backBtn = createEl("button", "btn btn--ghost", "Voltar");
    backBtn.type = "button";
    backBtn.addEventListener("click", () => {
      state.view = "support_details";
      saveSessionState(state);
      render();
    });

    const sendLink = createEl("a", "btn btn--whatsapp", "Enviar suporte no WhatsApp");
    sendLink.href = buildWhatsAppUrl(msg);
    sendLink.target = "_blank";
    sendLink.rel = "noopener noreferrer";
    sendLink.addEventListener("click", () => {
      trackEvent(ANALYTICS_EVENTS.SUPPORT_WHATSAPP_CLICK, {
        source: "whatsapp_hub_support_preview",
        flow: "support",
        action_type: "redirect_click"
      });
    });

    actions.append(backBtn, sendLink);
    body.appendChild(actions);
  }

  function renderOtherView() {
    setProgress(false);
    body.replaceChildren();

    body.appendChild(
      createEl(
        "div",
        "wa-bubble",
        "Escreva brevemente o assunto desejado ou clique abaixo para conversar diretamente pelo WhatsApp."
      )
    );

    const textarea = createEl("textarea", "wa-textarea");
    textarea.placeholder = "Digite sua mensagem (opcional)...";
    textarea.maxLength = 400;
    textarea.value = state.otherMessage || "";
    body.appendChild(textarea);

    const sendLink = createEl("a", "btn btn--whatsapp", "Abrir no WhatsApp");
    sendLink.target = "_blank";
    sendLink.rel = "noopener noreferrer";

    const updateOtherHref = () => {
      const clean = sanitizeMultiline(textarea.value, 400);
      state.otherMessage = clean;
      saveSessionState(state);
      const finalMsg = clean
        ? `Olá, Ezequiel! Acessei seu site e gostaria de falar sobre o seguinte assunto:\n\n${clean}`
        : getContextualMessage("direct");
      sendLink.href = buildWhatsAppUrl(finalMsg);
    };
    updateOtherHref();
    textarea.addEventListener("input", updateOtherHref);

    sendLink.addEventListener("click", () => {
      trackEvent(ANALYTICS_EVENTS.WHATSAPP_REDIRECT, { source: "whatsapp_hub_other", flow: "other", action_type: "redirect_click" });
    });

    const actions = createEl("div", "wa-step-actions");
    const backBtn = createEl("button", "btn btn--ghost", "Voltar ao menu");
    backBtn.type = "button";
    backBtn.addEventListener("click", () => {
      state.view = "menu";
      saveSessionState(state);
      render();
    });

    actions.append(backBtn, sendLink);
    body.appendChild(actions);
    setTimeout(() => textarea.focus(), 30);
  }

  function render() {
    updateHoursBanner();
    switch (state.view) {
      case "quote":
        renderQuoteStep();
        break;
      case "quote_preview":
        renderQuotePreview();
        break;
      case "plans":
        renderPlansView();
        break;
      case "support_topic":
        renderSupportTopic();
        break;
      case "support_details":
        renderSupportDetails();
        break;
      case "support_preview":
        renderSupportPreview();
        break;
      case "other":
        renderOtherView();
        break;
      default:
        renderMenu();
        break;
    }
    body.scrollTop = 0;
  }

  function open(initialMode = "") {
    if (!CONFIG.whatsapp.chatEnabled) {
      window.open(buildWhatsAppUrl(getContextualMessage("direct")), "_blank", "noopener,noreferrer");
      return;
    }
    lastFocusedBeforeOpen = document.activeElement;
    isOpen = true;
    chatWin.classList.add("is-open");
    chatWin.setAttribute("aria-hidden", "false");
    fab.setAttribute("aria-expanded", "true");
    fab.setAttribute("aria-label", "Fechar central de atendimento pelo WhatsApp");
    tooltip.classList.remove("is-hint");

    if (initialMode === "orcamento" && state.view === "menu") {
      startQuoteFlow("");
    } else if (initialMode === "suporte") {
      state.view = "support_topic";
      saveSessionState(state);
      render();
    } else {
      render();
    }

    trackEvent(ANALYTICS_EVENTS.WHATSAPP_OPEN, { source: initialMode || "fab", flow: state.view });
    closeBtn.focus();
  }

  function close() {
    isOpen = false;
    chatWin.classList.remove("is-open");
    chatWin.setAttribute("aria-hidden", "true");
    fab.setAttribute("aria-expanded", "false");
    fab.setAttribute("aria-label", "Abrir central de atendimento pelo WhatsApp");
    if (lastFocusedBeforeOpen && typeof lastFocusedBeforeOpen.focus === "function") {
      lastFocusedBeforeOpen.focus();
    }
  }

  fab.addEventListener("click", () => {
    if (isOpen) close();
    else open();
  });

  closeBtn.addEventListener("click", close);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen) {
      close();
    }
  });

  // Vincula botões do site com [data-open-whatsapp-hub]
  document.querySelectorAll("[data-open-whatsapp-hub]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const mode = trigger.getAttribute("data-open-whatsapp-hub") || "";
      open(mode);
    });
  });

  render();

  return { open, close };
}
