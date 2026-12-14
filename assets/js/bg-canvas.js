/**
 * Fundo Interativo "Web Developer" (Canvas 2D leve e de alta definição):
 * - Rede tecnológica interativa (nós e conexões que reagem suavemente ao mouse)
 * - Trilha sutil de pulsos de dados em malha ortogonal de circuito
 * - Símbolos discretos de código web (</>, { }, =>, <div>, CSS, JS) em profundidade
 * - Pausa automática quando a aba fica inativa e respeita prefers-reduced-motion
 */

export function initDevBackground() {
  const canvas = document.getElementById("dev-bg-canvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  const prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const CODE_TOKENS = [
    "</>",
    "{ }",
    "=>",
    "<div>",
    "const",
    "async",
    "grid",
    "flex",
    "https://",
    "SEO",
    "UI/UX",
    "01",
    "<section>",
    "return"
  ];

  let width = 0;
  let height = 0;
  let dpr = 1;
  let nodes = [];
  let codeParticles = [];
  let pulses = [];
  let animFrameId = null;
  let isPaused = false;

  const pointer = {
    x: -9999,
    y: -9999,
    active: false
  };

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedScene();
  }

  function seedScene() {
    const isMobile = width < 768;
    const nodeCount = isMobile ? 28 : Math.min(62, Math.floor((width * height) / 24000));
    const codeCount = isMobile ? 10 : 20;
    const pulseCount = isMobile ? 3 : 6;

    nodes = Array.from({ length: nodeCount }, () => {
      const speed = 0.22 + Math.random() * 0.34;
      const angle = Math.random() * Math.PI * 2;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 1.3 + Math.random() * 1.9,
        accent: Math.random() > 0.45 ? "56, 189, 248" : "37, 99, 235",
        phase: Math.random() * Math.PI * 2
      };
    });

    codeParticles = Array.from({ length: codeCount }, (_, idx) => ({
      text: CODE_TOKENS[idx % CODE_TOKENS.length],
      x: Math.random() * width,
      y: Math.random() * height,
      vy: -(0.12 + Math.random() * 0.22),
      vx: (Math.random() - 0.5) * 0.1,
      size: isMobile ? 10 + Math.random() * 2 : 11 + Math.random() * 4,
      alpha: 0.065 + Math.random() * 0.095,
      accent: Math.random() > 0.35 ? "56, 189, 248" : "148, 163, 184"
    }));

    const gridStep = 72;
    pulses = Array.from({ length: pulseCount }, () => {
      const horizontal = Math.random() > 0.5;
      return {
        horizontal,
        x: horizontal ? -120 : Math.floor((Math.random() * width) / gridStep) * gridStep,
        y: horizontal ? Math.floor((Math.random() * height) / gridStep) * gridStep : -120,
        speed: 1.2 + Math.random() * 1.5,
        length: 70 + Math.random() * 90,
        alpha: 0.22 + Math.random() * 0.2
      };
    });
  }

  function drawCircuitPulses(animate) {
    const gridStep = 72;
    // Grade arquitetônica ultra sutil no fundo
    ctx.strokeStyle = "rgba(56, 189, 248, 0.032)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= width; x += gridStep) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = 0; y <= height; y += gridStep) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();

    // Pulsos luminosos de dados percorrendo as linhas de circuito
    pulses.forEach((p) => {
      if (animate) {
        if (p.horizontal) {
          p.x += p.speed;
          if (p.x - p.length > width) {
            p.x = -p.length;
            p.y = Math.floor((Math.random() * height) / gridStep) * gridStep;
          }
        } else {
          p.y += p.speed;
          if (p.y - p.length > height) {
            p.y = -p.length;
            p.x = Math.floor((Math.random() * width) / gridStep) * gridStep;
          }
        }
      }

      const grad = p.horizontal
        ? ctx.createLinearGradient(p.x - p.length, p.y, p.x, p.y)
        : ctx.createLinearGradient(p.x, p.y - p.length, p.x, p.y);
      grad.addColorStop(0, "rgba(56, 189, 248, 0)");
      grad.addColorStop(0.7, `rgba(37, 99, 235, ${p.alpha * 0.7})`);
      grad.addColorStop(1, `rgba(56, 189, 248, ${p.alpha})`);

      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      if (p.horizontal) {
        ctx.moveTo(p.x - p.length, p.y);
        ctx.lineTo(p.x, p.y);
      } else {
        ctx.moveTo(p.x, p.y - p.length);
        ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();

      // Ponta brilhante do pulso
      ctx.fillStyle = `rgba(125, 211, 252, ${p.alpha + 0.25})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawCodeParticles(animate) {
    ctx.textBaseline = "middle";
    codeParticles.forEach((cp) => {
      if (animate) {
        cp.x += cp.vx;
        cp.y += cp.vy;
        if (cp.y < -30) {
          cp.y = height + 24;
          cp.x = Math.random() * width;
        }
        if (cp.x < -60) cp.x = width + 40;
        if (cp.x > width + 60) cp.x = -40;
      }

      ctx.font = `600 ${cp.size}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
      ctx.fillStyle = `rgba(${cp.accent}, ${cp.alpha})`;
      ctx.fillText(cp.text, cp.x, cp.y);
    });
  }

  function drawTechNetwork(animate, time) {
    const linkDist = width < 768 ? 115 : 155;
    const pointerDist = 185;

    for (let i = 0; i < nodes.length; i += 1) {
      const n = nodes[i];
      if (animate) {
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
        n.x = Math.max(0, Math.min(width, n.x));
        n.y = Math.max(0, Math.min(height, n.y));
      }

      // Conexões entre nós próximos
      for (let j = i + 1; j < nodes.length; j += 1) {
        const m = nodes[j];
        const dx = n.x - m.x;
        const dy = n.y - m.y;
        const dist = Math.hypot(dx, dy);
        if (dist < linkDist) {
          const opacity = (1 - dist / linkDist) * 0.22;
          ctx.strokeStyle = `rgba(56, 189, 248, ${opacity.toFixed(3)})`;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(m.x, m.y);
          ctx.stroke();
        }
      }

      // Conexão interativa com o cursor do mouse
      if (pointer.active) {
        const dx = n.x - pointer.x;
        const dy = n.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist < pointerDist) {
          const opacity = (1 - dist / pointerDist) * 0.42;
          ctx.strokeStyle = `rgba(56, 189, 248, ${opacity.toFixed(3)})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }
      }

      // Nó brilhante
      const pulseFactor = animate ? 0.65 + 0.35 * Math.sin(time * 0.002 + n.phase) : 0.85;
      ctx.fillStyle = `rgba(${n.accent}, ${(0.52 * pulseFactor).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Halo sutil ao redor do cursor
    if (pointer.active) {
      const aura = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 130);
      aura.addColorStop(0, "rgba(56, 189, 248, 0.09)");
      aura.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(pointer.x, pointer.y, 130, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function renderFrame(time = 0) {
    if (isPaused) return;
    ctx.clearRect(0, 0, width, height);

    drawCircuitPulses(!prefersReduced);
    drawCodeParticles(!prefersReduced);
    drawTechNetwork(!prefersReduced, time);

    if (!prefersReduced) {
      animFrameId = window.requestAnimationFrame(renderFrame);
    }
  }

  // Interação suave com o ponteiro (somente dispositivos com mouse)
  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse") return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
    },
    { passive: true }
  );

  window.addEventListener("pointerleave", () => {
    pointer.active = false;
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      isPaused = true;
      if (animFrameId) window.cancelAnimationFrame(animFrameId);
    } else {
      isPaused = false;
      if (!prefersReduced) {
        animFrameId = window.requestAnimationFrame(renderFrame);
      }
    }
  });

  let resizeTimer = null;
  window.addEventListener(
    "resize",
    () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 140);
    },
    { passive: true }
  );

  resize();
  renderFrame(0);
}
