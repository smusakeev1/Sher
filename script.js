/* ============================================================
   Шер & Бермет — interactions, animations & music
   ============================================================ */
(function () {
  "use strict";

  const body = document.body;
  const envelope = document.getElementById("envelope");
  const invite = document.getElementById("invite");
  const musicBtn = document.getElementById("musicBtn");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  body.classList.add("locked");

  /* ============================================================
     1. YouTube background music (embedded official player)
        https://www.youtube.com/watch?v=YpYQh7eQULc
     ============================================================ */
  const YT_ID = "YpYQh7eQULc";
  let ytPlayer = null, ytReady = false, wantPlay = false;

  (function loadYT() {
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(tag);
  })();

  window.onYouTubeIframeAPIReady = function () {
    ytPlayer = new YT.Player("ytplayer", {
      videoId: YT_ID,
      playerVars: {
        autoplay: 0, controls: 0, loop: 1, playlist: YT_ID,
        modestbranding: 1, playsinline: 1, rel: 0, fs: 0, disablekb: 1,
      },
      events: {
        onReady: function () {
          ytReady = true;
          ytPlayer.setVolume(45);
          if (wantPlay) startMusic();
        },
        onStateChange: function (e) {
          if (e.data === YT.PlayerState.PLAYING) musicBtn.classList.add("is-playing");
          else musicBtn.classList.remove("is-playing");
        },
      },
    });
  };

  function startMusic() {
    wantPlay = true;
    if (ytReady && ytPlayer) {
      try { ytPlayer.unMute(); ytPlayer.playVideo(); } catch (e) {}
      musicBtn.hidden = false;
    }
  }
  function toggleMusic() {
    if (!ytReady || !ytPlayer) return;
    const state = ytPlayer.getPlayerState();
    if (state === YT.PlayerState.PLAYING) ytPlayer.pauseVideo();
    else { ytPlayer.unMute(); ytPlayer.playVideo(); }
  }
  musicBtn.addEventListener("click", toggleMusic);

  /* ============================================================
     2. Open the envelope
     ============================================================ */
  let opened = false;
  function openInvite() {
    if (opened) return;
    opened = true;

    startMusic();                      // user gesture -> audio allowed
    burstPetals();
    envelope.classList.add("is-opening");
    body.classList.remove("locked");
    invite.setAttribute("aria-hidden", "false");

    // after seal breaks + flap lifts, draw the letter away and reveal
    setTimeout(() => {
      envelope.classList.add("is-out");
      invite.classList.add("is-visible");
    }, 1250);

    setTimeout(() => {
      envelope.style.display = "none";
      window.scrollTo(0, 0);
      revealCheck();
    }, 2600);
  }
  envelope.addEventListener("click", openInvite);
  envelope.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openInvite(); }
  });

  /* ============================================================
     3. Scroll reveal
     ============================================================ */
  const reveals = Array.from(document.querySelectorAll(".reveal"));
  let observer;
  if ("IntersectionObserver" in window) {
    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.16, rootMargin: "0px 0px -8% 0px" });
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-in"));
  }

  function revealCheck() {
    document.querySelectorAll(".hero, .photo-accent").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("is-in");
    });
  }
  window.addEventListener("scroll", revealCheck, { passive: true });

  /* ============================================================
     4. Countdown to 01.08.2026, 17:00 (Bishkek, UTC+6)
     ============================================================ */
  const target = new Date("2026-08-01T17:00:00+06:00").getTime();
  const elDays = document.querySelector("[data-days]");
  const elHours = document.querySelector("[data-hours]");
  const elMins = document.querySelector("[data-mins]");
  const elSecs = document.querySelector("[data-secs]");
  const pad = (n) => (n < 10 ? "0" + n : "" + n);

  function tick() {
    let diff = Math.max(0, target - Date.now());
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
     5. Floating petals (canvas)
     ============================================================ */
  const canvas = document.getElementById("petals");
  const ctx = canvas.getContext("2d");
  let W, H, petals = [];
  const COLORS = ["#c8b8e0", "#e4d3b6", "#b9bac2", "#f6f1e8"]; // lavender, champagne, silver, ivory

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
      vy: (0.35 + Math.random() * 0.6) * devicePixelRatio,
      vx: (-0.3 + Math.random() * 0.6) * devicePixelRatio,
      rot: Math.random() * Math.PI * 2,
      vr: -0.02 + Math.random() * 0.04,
      sway: Math.random() * Math.PI * 2,
      color: COLORS[(Math.random() * COLORS.length) | 0],
      alpha: 0.3 + Math.random() * 0.4,
    };
  }

  const COUNT = reduceMotion ? 0 : Math.min(30, Math.round(window.innerWidth / 16));
  for (let i = 0; i < COUNT; i++) petals.push(makePetal(false));

  function drawPetal(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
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
      if (p.y > H + 20 * devicePixelRatio) Object.assign(p, makePetal(true));
      drawPetal(p);
    }
    requestAnimationFrame(animate);
  }
  if (!reduceMotion) animate();

  function burstPetals() {
    if (reduceMotion) return;
    for (let i = 0; i < 20; i++) {
      const p = makePetal(true);
      p.x = W * 0.5 + (Math.random() - 0.5) * W * 0.5;
      p.y = H * 0.42;
      p.vy = (0.6 + Math.random() * 1.3) * devicePixelRatio;
      petals.push(p);
    }
    setTimeout(() => { petals = petals.slice(0, COUNT + 8); }, 7000);
  }
})();
