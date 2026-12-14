/**
 * Ponto de entrada principal — EM | Ezequiel Marques Desenvolvimento Web
 * Aplica configurações centralizadas, renderiza serviços e planos via JSON e inicializa todos os módulos.
 */

import { CONFIG } from "./config.js";
import { initNavigation } from "./navigation.js";
import { initAnimations } from "./animations.js";
import { initDevBackground } from "./bg-canvas.js";
import { initPortfolio } from "./portfolio.js";
import { initGoogleReviews } from "./reviews.js";
import { initContextualWhatsAppLinks } from "./whatsapp.js";
import { initWhatsAppChat } from "./whatsapp-chat.js";
import { initQuoteForm } from "./quote-form.js";
import { initConsentManager } from "./consent.js";
import { initAnalytics, ANALYTICS_EVENTS, trackEvent } from "./analytics.js";
import { buildWhatsAppUrl } from "./whatsapp-messages.js";
import { formatCurrency, isSafeUrl } from "./validation.js";

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (typeof text === "string") el.textContent = text;
  return el;
}

function createServiceIcon(name) {
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.9");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");

  const paths = {
    building: [
      "M3 21h18",
      "M5 21V7l8-4v18",
      "M19 21V11l-6-4",
      "M9 9v.01",
      "M9 12v.01",
      "M9 15v.01",
      "M9 18v.01"
    ],
    target: [
      "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z",
      "M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12z",
      "M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"
    ],
    grid: [
      "M3 3h7v7H3z",
      "M14 3h7v7h-7z",
      "M14 14h7v7h-7z",
      "M3 14h7v7H3z"
    ],
    store: [
      "M3 9l2-5h14l2 5",
      "M3 9v1a3 3 0 0 0 6 0V9",
      "M9 9v1a3 3 0 0 0 6 0V9",
      "M15 9v1a3 3 0 0 0 6 0V9",
      "M5 13v8h14v-8"
    ],
    code: [
      "M16 18l6-6-6-6",
      "M8 6l-6 6 6 6"
    ],
    wrench: [
      "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"
    ],
    search: [
      "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z",
      "M21 21l-4.35-4.35"
    ],
    plug: [
      "M12 22v-5",
      "M9 8V2",
      "M15 8V2",
      "M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8h12z"
    ]
  };

  (paths[name] || paths.code).forEach((d) => {
    const p = document.createElementNS(svgNS, "path");
    p.setAttribute("d", d);
    svg.appendChild(p);
  });

  return svg;
}

function createCheckSvg() {
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2.2");
  svg.setAttribute("aria-hidden", "true");
  const p = document.createElementNS(svgNS, "path");
  p.setAttribute("d", "M20 6L9 17l-5-5");
  svg.appendChild(p);
  return svg;
}

/**
 * Aplica dados públicos centralizados de config.js em toda a interface.
 */
function applyGlobalConfig() {
  // Ano dinâmico no rodapé
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Número de exibição do WhatsApp
  document.querySelectorAll("[data-config-wa-display]").forEach((el) => {
    el.textContent = CONFIG.whatsapp.displayNumber;
  });

  // Links sociais
  document.querySelectorAll('[data-social-link="instagram"]').forEach((el) => {
    if (isSafeUrl(CONFIG.social.instagram)) {
      el.setAttribute("href", CONFIG.social.instagram);
    }
  });
  document.querySelectorAll('[data-social-link="github"]').forEach((el) => {
    if (isSafeUrl(CONFIG.social.github)) {
      el.setAttribute("href", CONFIG.social.github);
    }
  });

  // E-mail comercial (exibido apenas quando preenchido em config.js)
  const email = String(CONFIG.business.email || "").trim();
  if (email) {
    const contactEmailItem = document.getElementById("contact-email-item");
    const contactEmailLink = document.getElementById("contact-email-link");
    if (contactEmailItem && contactEmailLink) {
      contactEmailLink.href = `mailto:${email}`;
      contactEmailLink.textContent = email;
      contactEmailItem.hidden = false;
    }

    const footerEmailItem = document.getElementById("footer-email-item");
    const footerEmailLink = document.getElementById("footer-email-link");
    if (footerEmailItem && footerEmailLink) {
      footerEmailLink.href = `mailto:${email}`;
      footerEmailLink.textContent = email;
      footerEmailItem.hidden = false;
    }
  }

  // Perfil da Empresa no Google no rodapé (exibido apenas quando configurado)
  if (CONFIG.google.businessUrl && isSafeUrl(CONFIG.google.businessUrl)) {
    const footerGoogleItem = document.getElementById("footer-google-item");
    const footerGoogleLink = document.getElementById("footer-google-link");
    if (footerGoogleItem && footerGoogleLink) {
      footerGoogleLink.href = CONFIG.google.businessUrl;
      footerGoogleItem.hidden = false;
    }
  }
}

/**
 * Renderiza os 8 serviços a partir de ./data/servicos.json.
 */
async function initServices() {
  const grid = document.getElementById("services-grid");
  if (!grid) return;

  try {
    const res = await fetch("./data/servicos.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const services = await res.json();
    if (!Array.isArray(services)) return;

    grid.replaceChildren();
    services.forEach((srv, idx) => {
      const card = createEl("article", "service-card spotlight-card");

      const top = createEl("div");
      const headRow = createEl("div", "service-head-row");
      const iconBox = createEl("div", "service-icon");
      iconBox.appendChild(createServiceIcon(srv.icone));
      const indexTag = createEl("span", "service-index", String(idx + 1).padStart(2, "0"));
      headRow.append(iconBox, indexTag);

      top.append(
        headRow,
        createEl("h3", "service-title", srv.titulo || ""),
        createEl("p", "service-desc", srv.descricao || "")
      );

      if (srv.destaque) {
        top.appendChild(createEl("span", "service-tag", srv.destaque));
      }

      const cta = createEl("a", "btn btn--sm service-cta");
      cta.href = buildWhatsAppUrl(srv.mensagemWhatsapp || "");
      cta.target = "_blank";
      cta.rel = "noopener noreferrer";
      cta.append(createEl("span", "", "Solicitar orçamento"), createEl("span", "", "→"));
      cta.addEventListener("click", () => {
        trackEvent(ANALYTICS_EVENTS.WHATSAPP_SERVICE_SELECTED, {
          source: "services_section",
          service_id: srv.id || "service",
          action_type: "redirect_click"
        });
      });

      card.append(top, cta);
      grid.appendChild(card);
    });
  } catch {
    grid.replaceChildren(
      createEl(
        "p",
        "section-subtitle",
        "Não foi possível carregar os serviços. Utilize um servidor HTTP local ao abrir o projeto localmente."
      )
    );
  }
}

/**
 * Renderiza os 3 planos comerciais + tabela comparativa a partir de ./data/planos.json e config.js.
 */
async function initPlans() {
  const grid = document.getElementById("plans-grid");
  const tbody = document.getElementById("plans-comparison-body");
  if (!grid) return;

  try {
    const res = await fetch("./data/planos.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const plans = await res.json();
    if (!Array.isArray(plans)) return;

    grid.replaceChildren();

    plans.forEach((plan) => {
      const card = createEl("article", `plan-card spotlight-card${plan.destaque ? " plan-card--featured" : ""}`);

      const top = createEl("div");
      if (plan.selo) {
        top.appendChild(createEl("span", "plan-badge", plan.selo));
      }
      top.append(
        createEl("h3", "plan-name", plan.nome || ""),
        createEl("p", "plan-subtitle", plan.subtitulo || "")
      );

      const priceBox = createEl("div", "plan-price-box");
      let customWaMsg = plan.mensagemWhatsapp || "";

      if (plan.precoConfig && typeof CONFIG.pricing[plan.precoConfig] === "number") {
        const formatted = formatCurrency(
          CONFIG.pricing[plan.precoConfig],
          CONFIG.pricing.locale,
          CONFIG.pricing.currency
        );
        if (plan.precoPrefixo) {
          priceBox.appendChild(createEl("span", "plan-price-prefix", plan.precoPrefixo));
        }
        const priceEl = createEl("div", "plan-price", formatted);
        if (plan.precoSufixo) {
          priceEl.appendChild(createEl("span", "plan-price-suffix", ` ${plan.precoSufixo}`));
        }
        priceBox.appendChild(priceEl);
        customWaMsg = `Olá, Ezequiel! Acessei seu site e tenho interesse no ${plan.nome} a partir de ${formatted}. Gostaria de entender melhor as condições e os serviços inclusos.`;
      } else {
        priceBox.appendChild(createEl("div", "plan-price", plan.precoTexto || "Valor sob consulta"));
      }

      if (plan.periodicidade) {
        priceBox.appendChild(createEl("span", "plan-period", plan.periodicidade));
      }
      top.appendChild(priceBox);

      const list = createEl("ul", "plan-features");
      (plan.beneficios || []).forEach((benefit) => {
        const li = createEl("li");
        li.append(createCheckSvg(), createEl("span", "", benefit));
        list.appendChild(li);
      });
      top.appendChild(list);

      const cta = createEl(
        "a",
        `btn ${plan.destaque ? "btn--whatsapp" : "btn--secondary"} btn--full`,
        plan.botaoTexto || "Solicitar proposta"
      );
      cta.href = buildWhatsAppUrl(customWaMsg);
      cta.target = "_blank";
      cta.rel = "noopener noreferrer";
      cta.addEventListener("click", () => {
        trackEvent(ANALYTICS_EVENTS.PRICING_WHATSAPP_CLICK, {
          source: "plans_section",
          plan_id: plan.id || "plan",
          action_type: "redirect_click"
        });
      });

      card.append(top, cta);
      grid.appendChild(card);
    });

    if (tbody && plans.length === 3) {
      tbody.replaceChildren();
      const rows = [
        ["Desenvolvimento", "desenvolvimento"],
        ["Design responsivo", "responsivo"],
        ["Integração com WhatsApp", "whatsapp"],
        ["SEO técnico", "seo"],
        ["Manutenção", "manutencao"],
        ["Suporte técnico", "suporte"],
        ["Atualizações", "atualizacoes"]
      ];

      rows.forEach(([label, key]) => {
        const tr = createEl("tr");
        tr.appendChild(createEl("td", "", label));
        plans.forEach((plan) => {
          tr.appendChild(createEl("td", "", plan.comparativo?.[key] || "Conforme contrato"));
        });
        tbody.appendChild(tr);
      });
    }
  } catch {
    grid.replaceChildren(
      createEl(
        "p",
        "section-subtitle",
        "Não foi possível carregar os planos no momento."
      )
    );
  }
}

document.addEventListener("DOMContentLoaded", () => {
  applyGlobalConfig();
  initConsentManager();
  initAnalytics();
  initNavigation();
  initContextualWhatsAppLinks();
  initWhatsAppChat();
  initQuoteForm();
  initServices();
  initPortfolio();
  initPlans();
  initGoogleReviews();
  initDevBackground();
  initAnimations();
});
