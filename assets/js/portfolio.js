/**
 * Portfólio de Projetos:
 * - Carrega dinamicamente de ./data/projetos.json
 * - Filtros por categoria acessíveis
 * - Modal detalhado com alternância entre Mockup Desktop e Mobile
 * - Redirecionamento contextual ao WhatsApp com nome do projeto
 */

import { buildWhatsAppUrl, getContextualMessage } from "./whatsapp-messages.js";
import { ANALYTICS_EVENTS, trackEvent } from "./analytics.js";
import { isSafeUrl } from "./validation.js";

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (typeof text === "string") el.textContent = text;
  return el;
}

export async function initPortfolio() {
  const grid = document.getElementById("portfolio-grid");
  const filterBar = document.getElementById("portfolio-filters");
  const modal = document.getElementById("portfolio-modal");
  const modalClose = document.getElementById("portfolio-modal-close");
  const modalTitle = document.getElementById("portfolio-modal-title");
  const modalBadges = document.getElementById("portfolio-modal-badges");
  const modalImg = document.getElementById("portfolio-modal-img");
  const modalDesc = document.getElementById("portfolio-modal-desc");
  const modalHighlights = document.getElementById("portfolio-modal-highlights");
  const modalTechs = document.getElementById("portfolio-modal-techs");
  const modalExternal = document.getElementById("portfolio-modal-external");
  const modalWhatsapp = document.getElementById("portfolio-modal-whatsapp");
  const mockupTabs = modal ? modal.querySelectorAll("[data-mockup-view]") : [];

  if (!grid) return;

  let projects = [];
  let activeFilter = "todos";
  let currentProject = null;
  let lastFocused = null;

  try {
    const response = await fetch("./data/projetos.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    projects = Array.isArray(data) ? data : [];
  } catch {
    grid.replaceChildren(
      createEl(
        "p",
        "section-subtitle",
        "Não foi possível carregar os projetos no momento. Caso esteja abrindo o arquivo diretamente (file://), utilize um servidor HTTP local conforme instruções do README."
      )
    );
    return;
  }

  function setMockupView(view) {
    if (!currentProject || !modalImg) return;
    const isMobile = view === "mobile";
    const src = isMobile
      ? (currentProject.mockupMobile || currentProject.imagem)
      : (currentProject.mockupDesktop || currentProject.imagem);

    if (isSafeUrl(src)) {
      modalImg.src = src;
    }
    modalImg.alt = `${currentProject.nome} — visualização ${isMobile ? "mobile" : "desktop"}`;

    mockupTabs.forEach((tab) => {
      const selected = tab.getAttribute("data-mockup-view") === view;
      tab.classList.toggle("is-active", selected);
      tab.setAttribute("aria-selected", selected ? "true" : "false");
    });
  }

  function openModal(project) {
    if (!modal) return;
    currentProject = project;
    lastFocused = document.activeElement;

    if (modalTitle) modalTitle.textContent = project.nome || "Projeto";

    if (modalBadges) {
      modalBadges.replaceChildren();
      if (project.categoria) {
        modalBadges.appendChild(createEl("span", "badge badge--category", project.categoria));
      }
      if (project.demonstrativo) {
        modalBadges.appendChild(createEl("span", "badge badge--demo", "Projeto Demonstrativo"));
      }
    }

    if (modalDesc) modalDesc.textContent = project.descricao || project.resumo || "";

    if (modalHighlights) {
      modalHighlights.replaceChildren();
      (project.destaques || []).forEach((item) => {
        modalHighlights.appendChild(createEl("li", "", item));
      });
    }

    if (modalTechs) {
      modalTechs.replaceChildren();
      (project.tecnologias || []).forEach((tech) => {
        modalTechs.appendChild(createEl("span", "tech-pill", tech));
      });
    }

    if (modalExternal) {
      if (project.link && isSafeUrl(project.link)) {
        modalExternal.href = project.link;
        modalExternal.hidden = false;
      } else {
        modalExternal.hidden = true;
      }
    }

    if (modalWhatsapp) {
      const msg = getContextualMessage("portfolio", { projectName: project.nome });
      modalWhatsapp.href = buildWhatsAppUrl(msg);
      modalWhatsapp.onclick = () => {
        trackEvent(ANALYTICS_EVENTS.PORTFOLIO_WHATSAPP_CLICK, {
          source: "portfolio_modal",
          project_id: project.id || "unknown",
          action_type: "redirect_click"
        });
      };
    }

    setMockupView("desktop");
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    modalClose?.focus();
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  function renderCards() {
    grid.replaceChildren();
    const filtered = activeFilter === "todos"
      ? projects
      : projects.filter((p) => p.categoriaId === activeFilter);

    if (filtered.length === 0) {
      grid.appendChild(createEl("p", "section-subtitle", "Nenhum projeto encontrado nesta categoria no momento."));
      return;
    }

    filtered.forEach((project) => {
      const card = createEl("article", "project-card spotlight-card");

      const thumb = createEl("div", "project-thumb");
      const img = createEl("img");
      if (isSafeUrl(project.imagem)) {
        img.src = project.imagem;
      }
      img.alt = `${project.nome} — apresentação do projeto`;
      img.loading = "lazy";
      img.width = 800;
      img.height = 500;
      thumb.appendChild(img);

      const badges = createEl("div", "project-badges");
      if (project.categoria) {
        badges.appendChild(createEl("span", "badge badge--category", project.categoria));
      }
      if (project.demonstrativo) {
        badges.appendChild(createEl("span", "badge badge--demo", "Projeto Demonstrativo"));
      }
      thumb.appendChild(badges);

      const body = createEl("div", "project-body");
      body.append(
        createEl("h3", "project-title", project.nome || "Projeto"),
        createEl("p", "project-desc", project.resumo || project.descricao || "")
      );

      const techList = createEl("div", "tech-list");
      (project.tecnologias || []).forEach((tech) => {
        techList.appendChild(createEl("span", "tech-pill", tech));
      });
      body.appendChild(techList);

      const actions = createEl("div", "project-actions");
      const detailsBtn = createEl("button", "btn btn--secondary btn--sm", "Ver detalhes");
      detailsBtn.type = "button";
      detailsBtn.addEventListener("click", () => openModal(project));

      const waLink = createEl("a", "btn btn--whatsapp btn--sm", "Quero um site como este");
      waLink.href = buildWhatsAppUrl(getContextualMessage("portfolio", { projectName: project.nome }));
      waLink.target = "_blank";
      waLink.rel = "noopener noreferrer";
      waLink.addEventListener("click", () => {
        trackEvent(ANALYTICS_EVENTS.PORTFOLIO_WHATSAPP_CLICK, {
          source: "portfolio_card",
          project_id: project.id || "unknown",
          action_type: "redirect_click"
        });
      });

      actions.append(detailsBtn, waLink);
      body.appendChild(actions);

      card.append(thumb, body);
      grid.appendChild(card);
    });
  }

  filterBar?.addEventListener("click", (event) => {
    const btn = event.target.closest(".filter-btn");
    if (!btn) return;
    activeFilter = btn.getAttribute("data-filter") || "todos";
    filterBar.querySelectorAll(".filter-btn").forEach((b) => {
      const selected = b === btn;
      b.classList.toggle("is-active", selected);
      b.setAttribute("aria-selected", selected ? "true" : "false");
    });
    renderCards();
  });

  mockupTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      setMockupView(tab.getAttribute("data-mockup-view") || "desktop");
    });
  });

  modalClose?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal?.classList.contains("is-open")) {
      closeModal();
    }
  });

  renderCards();
}
