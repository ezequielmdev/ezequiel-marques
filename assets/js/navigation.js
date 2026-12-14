/**
 * Navegação fixa, scrollspy de seção ativa, menu mobile acessível,
 * acordeão de FAQ e interatividade da linha do tempo do processo.
 */

export function initNavigation() {
  const header = document.getElementById("site-header");
  const menuToggle = document.getElementById("menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  const desktopLinks = Array.from(document.querySelectorAll(".primary-nav .nav-link"));
  const mobileLinks = Array.from(document.querySelectorAll(".mobile-nav .mobile-nav-link"));

  // Alteração discreta do cabeçalho durante a rolagem
  const syncHeaderScroll = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  window.addEventListener("scroll", syncHeaderScroll, { passive: true });
  syncHeaderScroll();

  // Menu Mobile
  function setMobileMenu(open) {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
    menuToggle.setAttribute("aria-label", open ? "Fechar menu de navegação" : "Abrir menu de navegação");
    mobileNav.classList.toggle("is-open", open);
    mobileNav.setAttribute("aria-hidden", open ? "false" : "true");
    document.body.style.overflow = open ? "hidden" : "";
  }

  menuToggle?.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    setMobileMenu(!isOpen);
  });

  // Fechamento automático ao selecionar opção no menu mobile
  mobileNav?.querySelectorAll("a, button").forEach((item) => {
    item.addEventListener("click", () => setMobileMenu(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle?.getAttribute("aria-expanded") === "true") {
      setMobileMenu(false);
      menuToggle.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth >= 1080 && menuToggle?.getAttribute("aria-expanded") === "true") {
      setMobileMenu(false);
    }
  });

  // Identificação da seção atualmente visualizada (Scrollspy)
  const trackedIds = ["inicio", "servicos", "portfolio", "sobre", "planos", "avaliacoes", "contato"];
  const sections = trackedIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function setActiveNav(sectionId) {
    const targetHref = `#${sectionId}`;
    [...desktopLinks, ...mobileLinks].forEach((link) => {
      const isMatch = link.getAttribute("href") === targetHref;
      link.classList.toggle("is-active", isMatch);
      if (isMatch) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  if ("IntersectionObserver" in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveNav(visible[0].target.id);
        }
      },
      {
        rootMargin: "-30% 0px -55% 0px",
        threshold: [0.1, 0.3, 0.6]
      }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  // Linha do tempo interativa (Processo de Desenvolvimento)
  const processSteps = Array.from(document.querySelectorAll("#process-timeline .process-step"));
  processSteps.forEach((step) => {
    const activate = () => {
      processSteps.forEach((s) => s.classList.toggle("is-active", s === step));
    };
    step.addEventListener("click", activate);
    step.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        activate();
      }
    });
  });

  // Acordeão de Perguntas Frequentes (FAQ)
  const faqItems = Array.from(document.querySelectorAll("#faq-list .faq-item"));
  faqItems.forEach((item) => {
    const trigger = item.querySelector(".faq-trigger");
    if (!trigger) return;
    trigger.addEventListener("click", () => {
      const willOpen = !item.classList.contains("is-open");
      faqItems.forEach((other) => {
        other.classList.remove("is-open");
        other.querySelector(".faq-trigger")?.setAttribute("aria-expanded", "false");
      });
      if (willOpen) {
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
  });
}
