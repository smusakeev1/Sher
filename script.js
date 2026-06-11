/* ============================================================
   Шер & Бермет — interactions & animations
   ============================================================ */
(function () {
  "use strict";

  const body = document.body;
  const cover = document.getElementById("cover");
  const openBtn = document.getElementById("openBtn");
  const invite = document.getElementById("invite");

  /* ---- lock scroll until opened ---- */
  body.classList.add("locked");

  /* ============================================================
     1. Open the invitation
     ============================================================ */
  let opened = false;
  function openInvite() {
    if (opened) return;
    opened = true;

    cover.classList.add("is-opening");
    body.classList.remove("locked");
    invite.setAttribute("aria-hidden", "false");

    // small burst of petals on open
    burstPetals();

    setTimeout(() => {
      invite.classList.add("is-visible");
    }, 250);

    setTimeout(() => {
      cover.style.display = "none";
      // trigger reveal check after layout settles
      revealCheck();
    }, 1150);
  }
  openBtn.addEventListener("click", openInvite);

  /* ============================================================
     2. Scroll reveal
     ============================================================ */
  const reveals = Array.from(document.querySelectorAll(".reveal"));
  let observer;

  if ("IntersectionObserver" in window) {
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-in"));
  }

  // also tag hero/photo with .is-in for their custom inner transforms
  function revealCheck() {
    document.querySelectorAll(".hero, .photo-accent").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("is-in");
    });
  }
  window.addEventListener("scroll", revealCheck, { passive: true });

  /* ============================================================
     3. Countdown to 01.08.2026, 17:00 (Bishkek, UTC+6)
     ============================================================ */
  // 2026-08-01T17:00:00+06:00
  const target = new Date("2026-08-01T17:00:00+06:00").getTime();
  const elDays = document.querySelector("[data-days]");
  const elHours = document.querySelector("[data-hours]");
  const elMins = document.querySelector("[data-mins]");
  const elSecs = document.querySelector("[data-secs]");

  function pad(n) { return n < 10 ? "0" + n : "" + n; }

  function tick() {
    const now = Date.now();
    let diff = Math.max(0, target - now);
    const d = Math.floor(diff / 86400000); diff -= d * 86400000;
    const h = Math.floor(diff / 3600000);  diff -= h * 3600000;
    const m = Math.floor(diff / 60000);    diff -= m * 60000;
    const s = Math.floor(diff / 1000);
    if (elDays)  elDays.textContent  = pad(d);
    if (elHours) elHours.textContent = pad(h);
    if (elMins)  elMins.textContent  = pad(m);
    if (elSecs)  elSecs.textContent  = pad(s);
  }
  tick();
  setInterval(tick, 1000);

  /* ============================================================
     4. Floating petals (canvas)
     ============================================================ */
  const canvas = document.getElementById("petals");
  const ctx = canvas.getContext("2d");
  let W, H, petals = [];
  const COLORS = ["#c8b8e0", "#e4d3b6", "#b9bac2", "#f6f1e8"]; // lavender, champagne, silver, ivory
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resize() {
    W = canvas.width = window.innerWidth * devicePixelRatio;
    H = canvas.height = window.innerHeight * devicePixelRatio;
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
  }
  resize();
  window.addEventListener("resize", resize);

  function makePetal(fromTop) {
    return {
      x: Math.random() * W,
      y: fromTop ? -20 * devicePixelRatio : Math.random() * H,
      r: (5 + Math.random() * 7) * devicePixelRatio,
      vy: (0.4 + Math.random() * 0.7) * devicePixelRatio,
      vx: (-0.3 + Math.random() * 0.6) * devicePixelRatio,
      rot: Math.random() * Math.PI * 2,
      vr: -0.02 + Math.random() * 0.04,
      sway: Math.random() * Math.PI * 2,
      color: COLORS[(Math.random() * COLORS.length) | 0],
      alpha: 0.35 + Math.random() * 0.45,
    };
  }

  const COUNT = reduceMotion ? 0 : Math.min(34, Math.round(window.innerWidth / 14));
  for (let i = 0; i < COUNT; i++) petals.push(makePetal(false));

  function drawPetal(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    // simple petal shape
    ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function animate() {
    ctx.clearRect(0, 0, W, H);
    for (const p of petals) {
      p.sway += 0.01;
      p.x += p.vx + Math.sin(p.sway) * 0.4 * devicePixelRatio;
      p.y += p.vy;
      p.rot += p.vr;
      if (p.y > H + 20 * devicePixelRatio) {
        Object.assign(p, makePetal(true));
      }
      drawPetal(p);
    }
    requestAnimationFrame(animate);
  }
  if (!reduceMotion) animate();

  function burstPetals() {
    if (reduceMotion) return;
    for (let i = 0; i < 18; i++) {
      const p = makePetal(true);
      p.x = W * 0.5 + (Math.random() - 0.5) * W * 0.4;
      p.y = H * 0.4;
      p.vy = (0.6 + Math.random() * 1.2) * devicePixelRatio;
      petals.push(p);
    }
    // trim back down after a while
    setTimeout(() => { petals = petals.slice(0, COUNT + 6); }, 6000);
  }
})();
