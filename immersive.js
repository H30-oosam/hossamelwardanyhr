/* ==========================================================================
   Depth layer: gold particle field in the hero + pointer parallax.
   No dependencies, no CDN, respects prefers-reduced-motion, pauses offscreen.
   ========================================================================== */
(function () {
  "use strict";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.getElementById("heroCanvas");
  if (!canvas || reduce) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let w = 0, h = 0, dpr = 1;
  const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
  let nodes = [];
  let raf = null;
  let visible = true;

  const isSmall = () => window.innerWidth < 720;

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = rect.width;
    h = rect.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    build();
  }

  function build() {
    const count = isSmall() ? 26 : Math.min(64, Math.round((w * h) / 26000));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      z: 0.35 + Math.random() * 0.65,          // depth: drives size, speed, opacity
      r: 0.7 + Math.random() * 1.6,
      vx: (Math.random() - 0.5) * 0.14,
      vy: (Math.random() - 0.5) * 0.14,
    }));
  }

  function draw() {
    raf = null;
    if (!visible || document.hidden) return;
    ctx.clearRect(0, 0, w, h);

    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;
    const ox = (pointer.x - 0.5) * 26;
    const oy = (pointer.y - 0.5) * 18;

    // connective lines give the field a quiet 3D structure
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 130) {
          const alpha = (1 - dist / 130) * 0.16 * ((a.z + b.z) / 2);
          ctx.strokeStyle = `rgba(201,162,39,${alpha.toFixed(3)})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(a.x + ox * a.z, a.y + oy * a.z);
          ctx.lineTo(b.x + ox * b.z, b.y + oy * b.z);
          ctx.stroke();
        }
      }
    }

    for (const n of nodes) {
      n.x += n.vx * n.z;
      n.y += n.vy * n.z;
      if (n.x < -20) n.x = w + 20;
      if (n.x > w + 20) n.x = -20;
      if (n.y < -20) n.y = h + 20;
      if (n.y > h + 20) n.y = -20;

      const px = n.x + ox * n.z;
      const py = n.y + oy * n.z;
      const grad = ctx.createRadialGradient(px, py, 0, px, py, n.r * 6);
      grad.addColorStop(0, `rgba(226,196,105,${(0.55 * n.z).toFixed(3)})`);
      grad.addColorStop(1, "rgba(226,196,105,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(px, py, n.r * 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(255,244,214,${(0.75 * n.z).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, n.r * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }

    raf = requestAnimationFrame(draw);
  }

  function start() {
    if (!raf) raf = requestAnimationFrame(draw);
  }

  window.addEventListener("pointermove", (e) => {
    pointer.tx = e.clientX / window.innerWidth;
    pointer.ty = e.clientY / window.innerHeight;
  }, { passive: true });

  window.addEventListener("resize", () => {
    clearTimeout(canvas._t);
    canvas._t = setTimeout(resize, 160);
  }, { passive: true });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) start();
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible) start();
    }, { rootMargin: "120px" }).observe(canvas);
  }

  // scroll depth: hero copy lifts slightly slower than the page (parallax)
  const heroCopy = document.querySelector(".hero-copy");
  const portrait = document.querySelector(".portrait-card");
  if (heroCopy && !reduce) {
    let ticking = false;
    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, 620);
        heroCopy.style.transform = `translate3d(0, ${(y * 0.06).toFixed(1)}px, 0)`;
        if (portrait) portrait.style.setProperty("--parallax", (y * 0.03).toFixed(1) + "px");
        ticking = false;
      });
    }, { passive: true });
  }

  resize();
  start();
})();
