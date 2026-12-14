/**
 * Seção de Avaliações Reais do Google:
 * - Suporta provedor configurado via config.js: "manual" (avaliacoes.json), "trustindex" ou "elfsight"
 * - Carregamento sob demanda de widgets externos (IntersectionObserver)
 * - Carrossel horizontal completo (setas, toque, teclado, indicadores, expansão "Leia mais")
 * - Nunca inventa notas, avaliações ou quantidade de clientes
 * - Exibe estado vazio profissional enquanto não houver integração configurada
 */

import { CONFIG } from "./config.js";
import { isSafeUrl } from "./validation.js";
import { buildWhatsAppUrl, getContextualMessage } from "./whatsapp-messages.js";

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (typeof text === "string") el.textContent = text;
  return el;
}

function createStarsRow(rating = 5) {
  const wrap = createEl("span", "stars-row");
  wrap.setAttribute("aria-label", `${rating} de 5 estrelas`);
  const svgNS = "http://www.w3.org/2000/svg";
  const rounded = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));

  for (let i = 1; i <= 5; i += 1) {
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    if (i > rounded) svg.setAttribute("class", "star-empty");
    const path = document.createElementNS(svgNS, "path");
    path.setAttribute(
      "d",
      "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
    );
    svg.appendChild(path);
    wrap.appendChild(svg);
  }
  return wrap;
}

function createInitials(name = "Cliente") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "C";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function initGoogleReviews() {
  const moduleRoot = document.getElementById("google-reviews-module");
  const ratingDisplay = document.getElementById("reviews-rating-display");
  const ctaContainer = document.getElementById("reviews-cta-buttons");
  const contentArea = document.getElementById("reviews-content-area");

  if (!moduleRoot || !contentArea) return;

  const {
    reviewUrl,
    businessUrl,
    reviewsWidgetId,
    reviewsProvider
  } = CONFIG.google;

  // Renderiza botões de ação do Google conforme URLs configuradas
  function renderHeaderActions() {
    if (!ctaContainer) return;
    ctaContainer.replaceChildren();

    if (businessUrl && isSafeUrl(businessUrl)) {
      const allBtn = createEl("a", "btn btn--secondary btn--sm", "Ver todas as avaliações no Google");
      allBtn.href = businessUrl;
      allBtn.target = "_blank";
      allBtn.rel = "noopener noreferrer";
      ctaContainer.appendChild(allBtn);
    }

    if (reviewUrl && isSafeUrl(reviewUrl)) {
      const rateBtn = createEl("a", "btn btn--primary btn--sm", "Avaliar meu trabalho no Google");
      rateBtn.href = reviewUrl;
      rateBtn.target = "_blank";
      rateBtn.rel = "noopener noreferrer";
      ctaContainer.appendChild(rateBtn);
    }
  }

  function renderEmptyState(customMessage = "") {
    if (ratingDisplay) {
      ratingDisplay.replaceChildren(
        createEl("span", "reviews-count", "Integração oficial com o Perfil da Empresa no Google pronta para ativação")
      );
    }

    const box = createEl("div", "reviews-empty");

    const iconWrap = createEl("div", "reviews-empty-icon");
    const googleImg = createEl("img");
    googleImg.src = "./assets/icons/google-g.svg";
    googleImg.alt = "Google";
    googleImg.width = 28;
    googleImg.height = 28;
    googleImg.loading = "lazy";
    iconWrap.appendChild(googleImg);

    const title = createEl("h3", "", "Avaliações reais do Google serão exibidas aqui");
    const desc = createEl(
      "p",
      "",
      customMessage ||
        "Por compromisso com transparência, não exibimos avaliações fictícias. Assim que o Perfil da Empresa no Google e o provedor de avaliações estiverem configurados em config.js, os depoimentos reais aparecerão automaticamente neste carrossel."
    );

    const actions = createEl("div", "reviews-actions");
    actions.style.justifyContent = "center";

    if (reviewUrl && isSafeUrl(reviewUrl)) {
      const rateBtn = createEl("a", "btn btn--primary btn--sm", "Avaliar meu trabalho no Google");
      rateBtn.href = reviewUrl;
      rateBtn.target = "_blank";
      rateBtn.rel = "noopener noreferrer";
      actions.appendChild(rateBtn);
    }

    if (businessUrl && isSafeUrl(businessUrl)) {
      const viewBtn = createEl("a", "btn btn--secondary btn--sm", "Ver todas as avaliações no Google");
      viewBtn.href = businessUrl;
      viewBtn.target = "_blank";
      viewBtn.rel = "noopener noreferrer";
      actions.appendChild(viewBtn);
    }

    const waBtn = createEl("a", "btn btn--whatsapp btn--sm", "Falar sobre meu projeto no WhatsApp");
    waBtn.href = buildWhatsAppUrl(getContextualMessage("contact"));
    waBtn.target = "_blank";
    waBtn.rel = "noopener noreferrer";
    actions.appendChild(waBtn);

    box.append(iconWrap, title, desc, actions);
    contentArea.replaceChildren(box);
  }

  function renderCarousel(reviews, media, total) {
    if (ratingDisplay) {
      ratingDisplay.replaceChildren();
      if (typeof media === "number" && media > 0) {
        ratingDisplay.append(
          createEl("span", "reviews-score", media.toFixed(1).replace(".", ",")),
          createStarsRow(media)
        );
      }
      if (typeof total === "number" && total > 0) {
        ratingDisplay.appendChild(
          createEl("span", "reviews-count", `Baseado em ${total} ${total === 1 ? "avaliação real" : "avaliações reais"} no Google`)
        );
      }
    }

    const wrap = createEl("div", "reviews-carousel-wrap");
    const track = createEl("div", "reviews-track");
    track.setAttribute("role", "region");
    track.setAttribute("aria-label", "Carrossel de avaliações reais do Google");
    track.tabIndex = 0;

    reviews.forEach((rev) => {
      const card = createEl("article", "review-card");

      const head = createEl("div", "review-card-head");
      const author = createEl("div", "review-author");

      if (rev.foto && isSafeUrl(rev.foto)) {
        const avatarImg = createEl("img", "review-avatar");
        avatarImg.src = rev.foto;
        avatarImg.alt = `Foto pública de ${rev.nome || "cliente"}`;
        avatarImg.loading = "lazy";
        avatarImg.width = 42;
        avatarImg.height = 42;
        author.appendChild(avatarImg);
      } else {
        author.appendChild(createEl("div", "review-avatar", createInitials(rev.nome)));
      }

      const meta = createEl("div");
      meta.append(
        createEl("div", "review-name", rev.nome || "Cliente Google"),
        createEl("div", "review-date", rev.data || "")
      );
      author.appendChild(meta);
      head.appendChild(author);

      const stars = createStarsRow(rev.estrelas || 5);

      const textBody = createEl("p", "review-text", rev.texto || "");
      const isLong = String(rev.texto || "").length > 175;
      let readMoreBtn = null;

      if (isLong) {
        textBody.classList.add("is-clamped");
        readMoreBtn = createEl("button", "review-read-more", "Leia mais");
        readMoreBtn.type = "button";
        readMoreBtn.setAttribute("aria-expanded", "false");
        readMoreBtn.addEventListener("click", () => {
          const expanded = !textBody.classList.contains("is-clamped");
          textBody.classList.toggle("is-clamped", expanded);
          readMoreBtn.textContent = expanded ? "Leia mais" : "Mostrar menos";
          readMoreBtn.setAttribute("aria-expanded", expanded ? "false" : "true");
        });
      }

      const foot = createEl("div", "review-card-foot");
      const source = createEl("span", "review-source");
      const gIcon = createEl("img");
      gIcon.src = "./assets/icons/google-g.svg";
      gIcon.alt = "Google";
      gIcon.width = 14;
      gIcon.height = 14;
      gIcon.loading = "lazy";
      source.append(gIcon, createEl("span", "", "Publicado no Google"));
      foot.appendChild(source);

      card.append(head, stars, textBody);
      if (readMoreBtn) card.appendChild(readMoreBtn);
      card.appendChild(foot);
      track.appendChild(card);
    });

    const controls = createEl("div", "carousel-controls");
    const dotsWrap = createEl("div", "carousel-dots");
    const arrows = createEl("div", "carousel-arrows");

    const prevBtn = createEl("button", "carousel-arrow", "←");
    prevBtn.type = "button";
    prevBtn.setAttribute("aria-label", "Avaliação anterior");

    const nextBtn = createEl("button", "carousel-arrow", "→");
    nextBtn.type = "button";
    nextBtn.setAttribute("aria-label", "Próxima avaliação");

    arrows.append(prevBtn, nextBtn);

    const dots = reviews.map((_, idx) => {
      const dot = createEl("button", `carousel-dot${idx === 0 ? " is-active" : ""}`);
      dot.type = "button";
      dot.setAttribute("aria-label", `Ir para avaliação ${idx + 1}`);
      dot.addEventListener("click", () => {
        const cardWidth = track.firstElementChild ? track.firstElementChild.getBoundingClientRect().width + 18 : 340;
        track.scrollTo({ left: idx * cardWidth, behavior: "smooth" });
      });
      dotsWrap.appendChild(dot);
      return dot;
    });

    const scrollStep = (dir) => {
      const cardWidth = track.firstElementChild ? track.firstElementChild.getBoundingClientRect().width + 18 : 340;
      track.scrollBy({ left: dir * cardWidth, behavior: "smooth" });
    };

    prevBtn.addEventListener("click", () => scrollStep(-1));
    nextBtn.addEventListener("click", () => scrollStep(1));

    track.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        scrollStep(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        scrollStep(-1);
      }
    });

    const syncIndicators = () => {
      const cardWidth = track.firstElementChild ? track.firstElementChild.getBoundingClientRect().width + 18 : 340;
      const activeIdx = Math.max(0, Math.min(reviews.length - 1, Math.round(track.scrollLeft / cardWidth)));
      dots.forEach((d, idx) => d.classList.toggle("is-active", idx === activeIdx));
      prevBtn.disabled = track.scrollLeft <= 4;
      nextBtn.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    };

    track.addEventListener("scroll", syncIndicators, { passive: true });
    window.addEventListener("resize", syncIndicators);

    controls.append(dotsWrap, arrows);
    wrap.append(track, controls);
    contentArea.replaceChildren(wrap);
    setTimeout(syncIndicators, 60);
  }

  function loadExternalWidget(provider, widgetId) {
    const safeId = String(widgetId || "").trim();
    if (!safeId || !/^[a-zA-Z0-9_-]{4,80}$/.test(safeId)) {
      renderEmptyState("ID do widget de avaliações inválido. Verifique GOOGLE_REVIEWS_WIDGET_ID em assets/js/config.js.");
      return;
    }

    const mountWidget = () => {
      contentArea.replaceChildren();
      const holder = createEl("div");

      if (provider === "trustindex") {
        const script = document.createElement("script");
        script.defer = true;
        script.async = true;
        script.src = `https://cdn.trustindex.io/loader.js?${encodeURIComponent(safeId)}`;
        script.onerror = () => {
          renderEmptyState("Não foi possível carregar o widget externo do Trustindex no momento. Consulte as avaliações diretamente no Google.");
        };
        holder.appendChild(script);
      } else if (provider === "elfsight") {
        const div = createEl("div", `elfsight-app-${safeId}`);
        div.setAttribute("data-elfsight-app-lazy", "");
        const script = document.createElement("script");
        script.src = "https://static.elfsight.com/platform/platform.js";
        script.async = true;
        script.onerror = () => {
          renderEmptyState("Não foi possível carregar o widget externo do Elfsight no momento. Consulte as avaliações diretamente no Google.");
        };
        holder.append(div, script);
      }

      contentArea.appendChild(holder);
      if (ratingDisplay) {
        ratingDisplay.replaceChildren(createEl("span", "reviews-count", "Widget oficial de avaliações do Google"));
      }
    };

    // Carregamento sob demanda para preservar performance (Lighthouse)
    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            obs.disconnect();
            mountWidget();
          }
        },
        { rootMargin: "200px 0px" }
      );
      obs.observe(moduleRoot);
    } else {
      mountWidget();
    }
  }

  async function loadManualReviews() {
    try {
      const res = await fetch("./data/avaliacoes.json");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const list = Array.isArray(data.avaliacoes) ? data.avaliacoes : [];
      if (list.length === 0) {
        renderEmptyState();
        return;
      }
      const total = typeof data.total === "number" && data.total > 0 ? data.total : list.length;
      const media = typeof data.media === "number" && data.media > 0
        ? data.media
        : list.reduce((acc, item) => acc + (Number(item.estrelas) || 5), 0) / list.length;
      renderCarousel(list, media, total);
    } catch {
      renderEmptyState("Não foi possível carregar o arquivo de avaliações no momento.");
    }
  }

  renderHeaderActions();

  const provider = String(reviewsProvider || "").toLowerCase().trim();
  if ((provider === "trustindex" || provider === "elfsight") && reviewsWidgetId) {
    loadExternalWidget(provider, reviewsWidgetId);
  } else if (provider === "manual") {
    loadManualReviews();
  } else {
    renderEmptyState();
  }
}
