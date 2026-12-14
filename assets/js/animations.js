/**
 * Animações leves de entrada, barra de progresso de leitura e
 * iluminação interativa (spotlight) nos cards respeitando prefers-reduced-motion.
 */

export function initAnimations() {
  const prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Barra de progresso de rolagem no topo
  const progressBar = document.getElementById("scroll-progress-bar");
  if (progressBar) {
    const updateProgress = () => {
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)) : 0;
      progressBar.style.width = `${pct.toFixed(2)}%`;
    };
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });
    updateProgress();
  }

  // 2. Revelação suave das seções e cards ao rolar
  const elements = Array.from(document.querySelectorAll(".reveal"));
  if (elements.length > 0) {
    if (prefersReduced || !("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("is-visible"));
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.08,
          rootMargin: "0px 0px -30px 0px"
        }
      );

      elements.forEach((el) => observer.observe(el));
    }
  }

  // 3. Iluminação sutil acompanhando o cursor em cards (desktop com mouse, respeitando reduced-motion)
  const hasFinePointer =
    window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (!prefersReduced && hasFinePointer) {
    // Adiciona suporte automático também para cards estáticos (diferenciais, processo, contato)
    document
      .querySelectorAll(".differential-card, .process-step, .contact-info-card")
      .forEach((el) => el.classList.add("spotlight-card"));

    document.addEventListener(
      "pointermove",
      (event) => {
        const card = event.target.closest?.(".spotlight-card");
        if (!card) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
        card.style.setProperty("--my", `${event.clientY - rect.top}px`);
      },
      { passive: true }
    );
  }
}
