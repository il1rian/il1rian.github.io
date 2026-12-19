(() => {
  "use strict";

  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(pointer: fine)");

  const readFx = () => {
    try {
      return localStorage.getItem("il1rian-fx");
    } catch {
      return null;
    }
  };

  const writeFx = (value) => {
    try {
      localStorage.setItem("il1rian-fx", value);
    } catch {
      /* private mode / file preview */
    }
  };

  const gif = document.getElementById("hayasaka");
  const fxToggle = document.querySelector(".fx-toggle");
  const fxState = document.querySelector(".fx-toggle__state");
  let fireflies = null;

  const setFx = (on, persist = true) => {
    root.dataset.fx = on ? "on" : "off";
    if (fxToggle) {
      fxToggle.setAttribute("aria-pressed", String(on));
      fxToggle.setAttribute("aria-label", on ? "Turn visual effects off" : "Turn visual effects on");
    }
    if (fxState) fxState.textContent = on ? "ON" : "OFF";

    if (gif) {
      const next = on ? gif.dataset.gif : gif.dataset.poster;
      if (next && gif.getAttribute("src") !== next) gif.setAttribute("src", next);
    }

    if (fireflies) fireflies.setEnabled(on && !reduceMotion.matches);

    if (persist) writeFx(on ? "on" : "off");
  };

  const storedFx = readFx();
  setFx(storedFx ? storedFx === "on" : !reduceMotion.matches, false);

  if (fxToggle) {
    fxToggle.addEventListener("click", () => {
      setFx(root.dataset.fx !== "on");
    });
  }

  /* ---------- clock + year ---------- */

  const clock = document.getElementById("clock");
  const updateClock = () => {
    if (!clock) return;
    const now = new Date();
    try {
      clock.textContent = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Europe/Istanbul",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23"
      }).format(now);
    } catch {
      clock.textContent = now.toLocaleTimeString("en-GB", { hour12: false });
    }
  };

  updateClock();
  window.setInterval(updateClock, 1000);

  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- reveal on load / scroll ---------- */

  const revealEls = Array.from(document.querySelectorAll("[data-reveal]"));

  revealEls.forEach((el) => {
    el.style.setProperty("--d", el.dataset.delay || "0");
    el.classList.add("will-reveal");
  });

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -4% 0px" }
    );

    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  /* ---------- header + scroll progress ---------- */

  const header = document.querySelector(".site-header");
  const progress = document.querySelector(".scroll-progress span");

  const onScroll = () => {
    const y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("is-scrolled", y > 18);

    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(100, (y / max) * 100) : 0;
      progress.style.width = `${pct}%`;
    }
  };

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });

  /* ---------- repo card spotlight ---------- */

  document.querySelectorAll(".repo-card").forEach((card) => {
    card.addEventListener(
      "pointermove",
      (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
        card.style.setProperty("--my", `${event.clientY - rect.top}px`);
      },
      { passive: true }
    );
  });

  /* ---------- holo color toggle ---------- */

  const screen = document.getElementById("holo-screen");
  const hint = document.querySelector(".holo__hint");

  if (screen) {
    screen.addEventListener("click", () => {
      const on = screen.classList.toggle("is-color");
      screen.setAttribute("aria-pressed", String(on));
      if (hint) hint.textContent = on ? "COLOR // ON" : "HOVER / TAP FOR COLOR";
    });
  }

  /* ---------- neon burst ---------- */

  const frame = document.querySelector(".holo__frame");
  const burstBtn = document.querySelector(".holo__burst-btn");
  let burstTimer = 0;

  const burst = () => {
    if (!frame) return;
    frame.classList.remove("is-burst");
    void frame.offsetWidth;
    frame.classList.add("is-burst");
    if (fireflies) fireflies.burst();
    window.clearTimeout(burstTimer);
    burstTimer = window.setTimeout(() => frame.classList.remove("is-burst"), 940);
  };

  if (burstBtn) burstBtn.addEventListener("click", burst);

  window.addEventListener("keydown", (event) => {
    if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
    const tag = event.target instanceof Element ? event.target.tagName : "";
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (event.target instanceof Element && event.target.isContentEditable)) return;
    if (event.key.toLowerCase() === "g") burst();
  });

  /* ---------- holo tilt ---------- */

  const holo = document.querySelector(".holo");

  if (holo && finePointer.matches) {
    holo.addEventListener(
      "pointermove",
      (event) => {
        if (root.dataset.fx !== "on") return;
        const rect = holo.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width - 0.5;
        const py = (event.clientY - rect.top) / rect.height - 0.5;
        holo.style.setProperty("--rx", `${(-py * 2.2).toFixed(2)}deg`);
        holo.style.setProperty("--ry", `${(px * 3.2).toFixed(2)}deg`);
      },
      { passive: true }
    );

    holo.addEventListener("pointerleave", () => {
      holo.style.setProperty("--rx", "0deg");
      holo.style.setProperty("--ry", "0deg");
    });
  }

  /* ---------- custom cursor ---------- */

  const cursor = document.querySelector(".cursor");

  if (cursor && finePointer.matches) {
    let cx = -100;
    let cy = -100;
    let tx = -100;
    let ty = -100;

    window.addEventListener(
      "pointermove",
      (event) => {
        tx = event.clientX;
        ty = event.clientY;
      },
      { passive: true }
    );

    const tick = () => {
      cx += (tx - cx) * 0.22;
      cy += (ty - cy) * 0.22;
      cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
      window.requestAnimationFrame(tick);
    };

    window.requestAnimationFrame(tick);

    document.querySelectorAll("a, button").forEach((el) => {
      el.addEventListener("pointerenter", () => cursor.classList.add("is-hover"));
      el.addEventListener("pointerleave", () => cursor.classList.remove("is-hover"));
    });
  }

  /* ---------- live repo stats ---------- */

  if (location.protocol === "http:" || location.protocol === "https:") {
    document.querySelectorAll("[data-repo]").forEach((card) => {
      const name = card.dataset.repo;
      if (!name) return;

      fetch(`https://api.github.com/repos/il1rian/${name}`, {
        headers: { Accept: "application/vnd.github+json" }
      })
        .then((res) => (res.ok ? res.json() : Promise.reject(new Error("GitHub API unavailable"))))
        .then((data) => {
          const stars = card.querySelector("[data-stars]");
          const forks = card.querySelector("[data-forks]");
          if (stars && Number.isFinite(data.stargazers_count)) {
            stars.textContent = `★ ${data.stargazers_count}`;
          }
          if (forks && Number.isFinite(data.forks_count)) {
            forks.textContent = `⑂ ${data.forks_count}`;
          }
        })
        .catch(() => {
          /* keep the static fallback values */
        });
    });
  }

  /* ---------- interactive neon firefly swarm ---------- */

  const createFireflyField = (canvas) => {
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return { setEnabled() {}, burst() {} };

    const makeSprite = (stops, size = 64) => {
      const sprite = document.createElement("canvas");
      sprite.width = size;
      sprite.height = size;
      const sctx = sprite.getContext("2d");
      if (!sctx) return sprite;
      const grad = sctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      stops.forEach(([offset, color]) => grad.addColorStop(offset, color));
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, size, size);
      return sprite;
    };

    /* glowing fireflies */
    const sprites = [
      makeSprite([
        [0, "rgba(240, 254, 255, 1)"],
        [0.13, "rgba(95, 240, 255, 0.98)"],
        [0.32, "rgba(0, 185, 255, 0.66)"],
        [0.6, "rgba(25, 100, 255, 0.2)"],
        [1, "rgba(30, 95, 255, 0)"]
      ]),
      makeSprite([
        [0, "rgba(215, 240, 255, 1)"],
        [0.13, "rgba(70, 165, 255, 0.98)"],
        [0.34, "rgba(36, 100, 255, 0.6)"],
        [0.62, "rgba(10, 60, 220, 0.18)"],
        [1, "rgba(10, 60, 220, 0)"]
      ])
    ];

    /* hollow neon circles for extra "lots of circles" flavour */
    const ringSprite = makeSprite([
      [0, "rgba(0, 229, 255, 0)"],
      [0.4, "rgba(0, 229, 255, 0)"],
      [0.5, "rgba(90, 242, 255, 0.82)"],
      [0.58, "rgba(0, 190, 255, 0.34)"],
      [0.72, "rgba(0, 110, 255, 0.08)"],
      [1, "rgba(0, 110, 255, 0)"]
    ]);

    /* soft halo under each fish (cheap glow: no canvas shadowBlur needed) */
    const fishHalo = makeSprite([
      [0, "rgba(84, 226, 255, 0.62)"],
      [0.28, "rgba(24, 140, 255, 0.32)"],
      [0.6, "rgba(10, 76, 255, 0.1)"],
      [1, "rgba(8, 60, 255, 0)"]
    ], 96);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let flies = [];
    let fishes = [];
    let targetCount = 0;
    let raf = 0;
    let lastTime = 0;
    let enabled = false;
    let cursorX = -9999;
    let cursorY = -9999;
    let resizeTimer = 0;

    const rand = (min, max) => min + Math.random() * (max - min);

    const makeFly = (x, y) => {
      const roll = Math.random();
      const ring = roll > 0.88;
      const big = !ring && roll > 0.74;
      const angle = Math.random() * Math.PI * 2;
      const speed = rand(0.08, 0.36);
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed - 0.04;

      return {
        x,
        y,
        vx,
        vy,
        bvx: vx,
        bvy: vy,
        ring,
        r: ring ? rand(2.6, 5.2) : big ? rand(2.8, 4.8) : rand(1.05, 2.7),
        alpha: ring ? rand(0.42, 0.78) : big ? rand(0.34, 0.58) : rand(0.66, 1),
        phase: Math.random() * Math.PI * 2,
        twinkle: rand(0.0011, 0.003),
        wander: rand(0.12, 0.36),
        pull: rand(0.016, 0.04),
        sprite: ring ? ringSprite : Math.random() < 0.34 ? sprites[1] : sprites[0]
      };
    };

    const getTargetCount = () => {
      const area = Math.max(1, width * height);
      return Math.round(Math.min(280, Math.max(110, area / 5600)));
    };

    const getFishCount = () => Math.round(Math.min(12, Math.max(6, width / 150)));

    const lerpAngle = (a, b, t) => {
      let diff = b - a;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      return a + diff * Math.min(1, t);
    };

    const makeFish = (x, y) => {
      const heading = Math.random() * Math.PI * 2;
      const baseSpeed = rand(0.48, 0.95);
      const scale = Math.max(24, Math.min(44, width / 34));
      return {
        x,
        y,
        heading,
        speed: baseSpeed,
        baseSpeed,
        size: scale * rand(0.72, 1.12),
        variant: Math.random() < 0.42 ? 1 : 0,
        alpha: rand(0.68, 0.92),
        phase: Math.random() * Math.PI * 2,
        wag: rand(0.012, 0.022),
        turn: rand(-0.00035, 0.00035),
        steerPhase: Math.random() * Math.PI * 2,
        steerRate: rand(0.0005, 0.0011)
      };
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const nextW = Math.max(1, Math.round(rect.width || window.innerWidth));
      const nextH = Math.max(1, Math.round(rect.height || window.innerHeight));
      const ratioX = width > 0 ? nextW / width : 1;
      const ratioY = height > 0 ? nextH / height : 1;

      width = nextW;
      height = nextH;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      targetCount = getTargetCount();

      if (flies.length === 0) {
        for (let i = 0; i < targetCount; i += 1) {
          flies.push(makeFly(Math.random() * width, Math.random() * height));
        }
      } else {
        for (let i = 0; i < flies.length; i += 1) {
          flies[i].x *= ratioX;
          flies[i].y *= ratioY;
        }

        while (flies.length < targetCount) {
          flies.push(makeFly(Math.random() * width, Math.random() * height));
        }

        if (flies.length > targetCount) flies.length = targetCount;
      }

      const fishTarget = getFishCount();

      if (fishes.length === 0) {
        for (let i = 0; i < fishTarget; i += 1) {
          fishes.push(makeFish(rand(width * 0.08, width * 0.92), rand(height * 0.1, height * 0.9)));
        }
      } else {
        for (let i = 0; i < fishes.length; i += 1) {
          fishes[i].x *= ratioX;
          fishes[i].y *= ratioY;
        }

        while (fishes.length < fishTarget) {
          fishes.push(makeFish(rand(width * 0.08, width * 0.92), rand(height * 0.1, height * 0.9)));
        }

        if (fishes.length > fishTarget) fishes.length = fishTarget;
      }
    };

    const kick = (cx, cy, radius, power) => {
      const radiusSq = radius * radius;
      for (let i = 0; i < flies.length; i += 1) {
        const f = flies[i];
        const dx = f.x - cx;
        const dy = f.y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 >= radiusSq || d2 < 0.0001) continue;
        const d = Math.sqrt(d2);
        const force = 1 - d / radius;
        const nx = dx / d;
        const ny = dy / d;
        const push = force * force * power;
        f.vx += (nx * 1.18 - ny * 0.62) * push;
        f.vy += (ny * 1.18 + nx * 0.62) * push;
      }
    };

    const updateFishes = (now, k, dt) => {
      const fishRadius = 205;
      const fishRadiusSq = fishRadius * fishRadius;
      const margin = 120;
      const edge = 28;

      for (let i = 0; i < fishes.length; i += 1) {
        const f = fishes[i];

        f.heading += Math.sin(now * f.steerRate + f.steerPhase) * 0.02 * k + f.turn * k;

        const dirX = Math.cos(f.heading);
        const dirY = Math.sin(f.heading);
        let steerX = 0;
        let steerY = 0;

        if (f.x < margin) steerX += (margin - f.x) / margin;
        else if (f.x > width - margin) steerX -= (f.x - (width - margin)) / margin;
        if (f.y < margin) steerY += (margin - f.y) / margin;
        else if (f.y > height - margin) steerY -= (f.y - (height - margin)) / margin;

        if (steerX !== 0 || steerY !== 0) {
          const target = Math.atan2(steerY + dirY * 0.6, steerX + dirX * 0.6);
          f.heading = lerpAngle(f.heading, target, 0.06 * k);
        }

        /* dart away with a swirl when the cursor swims too close */
        const fdx = f.x - cursorX;
        const fdy = f.y - cursorY;
        const fd2 = fdx * fdx + fdy * fdy;
        if (fd2 < fishRadiusSq && fd2 > 1) {
          const fd = Math.sqrt(fd2);
          const force = 1 - fd / fishRadius;
          const away = Math.atan2(fdy, fdx) + 0.42;
          f.heading = lerpAngle(f.heading, away, (0.1 + force * 0.26) * k);
          f.speed = Math.min(5.4, f.speed + force * 0.55 * k);
          f.x += (fdx / fd) * force * 2.4 * k;
          f.y += (fdy / fd) * force * 2.4 * k;
        }

        f.speed += (f.baseSpeed - f.speed) * 0.028 * k;
        f.x += Math.cos(f.heading) * f.speed * k;
        f.y += Math.sin(f.heading) * f.speed * k;
        f.phase += f.wag * dt * (0.75 + f.speed * 0.35);

        if (f.x < edge) {
          f.x = edge;
          f.heading = lerpAngle(f.heading, 0, 0.75);
        } else if (f.x > width - edge) {
          f.x = width - edge;
          f.heading = lerpAngle(f.heading, Math.PI, 0.75);
        }

        if (f.y < edge) {
          f.y = edge;
          f.heading = lerpAngle(f.heading, Math.PI / 2, 0.75);
        } else if (f.y > height - edge) {
          f.y = height - edge;
          f.heading = lerpAngle(f.heading, -Math.PI / 2, 0.75);
        }
      }
    };

    const drawFish = (f) => {
      const L = f.size;
      const H = L * 0.46;
      const wag = Math.sin(f.phase) * 0.55;
      const grad = ctx.createLinearGradient(0, -H, 0, H);

      if (f.variant === 0) {
        grad.addColorStop(0, "rgba(236, 254, 255, 0.98)");
        grad.addColorStop(0.42, "rgba(92, 228, 255, 0.92)");
        grad.addColorStop(1, "rgba(22, 105, 255, 0.82)");
      } else {
        grad.addColorStop(0, "rgba(188, 244, 255, 0.98)");
        grad.addColorStop(0.45, "rgba(56, 174, 255, 0.92)");
        grad.addColorStop(1, "rgba(34, 72, 255, 0.84)");
      }

      /* soft neon halo under the fish */
      const haloSize = L * 2.9;
      ctx.globalAlpha = f.alpha * 0.92;
      ctx.drawImage(fishHalo, f.x - haloSize * 0.5, f.y - haloSize * 0.5, haloSize, haloSize);

      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.heading);
      ctx.globalAlpha = f.alpha;
      ctx.lineJoin = "round";

      /* forked tail */
      ctx.fillStyle = f.variant === 0 ? "rgba(46, 196, 255, 0.8)" : "rgba(64, 140, 255, 0.8)";
      ctx.beginPath();
      ctx.moveTo(-L * 0.34, 0);
      ctx.quadraticCurveTo(-L * 0.54, -H * 0.2 + wag * H * 0.16, -L * 0.82, -H * 0.72 + wag * H * 0.5);
      ctx.quadraticCurveTo(-L * 0.66, -H * 0.16 + wag * H * 0.2, -L * 0.58, wag * H * 0.14);
      ctx.quadraticCurveTo(-L * 0.66, H * 0.16 + wag * H * 0.2, -L * 0.82, H * 0.72 + wag * H * 0.5);
      ctx.quadraticCurveTo(-L * 0.54, H * 0.2 + wag * H * 0.16, -L * 0.34, 0);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = Math.max(1.2, L * 0.075);
      ctx.strokeStyle = "rgba(40, 190, 255, 0.28)";
      ctx.stroke();

      /* dorsal fin */
      ctx.beginPath();
      ctx.moveTo(L * 0.1, -H * 0.56);
      ctx.quadraticCurveTo(-L * 0.02, -H * 1.35, -L * 0.24, -H * 0.84);
      ctx.quadraticCurveTo(-L * 0.14, -H * 0.56, -L * 0.16, -H * 0.44);
      ctx.closePath();
      ctx.fill();

      /* belly fin */
      ctx.beginPath();
      ctx.moveTo(L * 0.02, H * 0.5);
      ctx.quadraticCurveTo(-L * 0.08, H * 1.02, -L * 0.22, H * 0.68);
      ctx.quadraticCurveTo(-L * 0.14, H * 0.46, -L * 0.14, H * 0.36);
      ctx.closePath();
      ctx.fill();

      /* body */
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(L * 0.58, 0);
      ctx.bezierCurveTo(L * 0.34, -H * 0.94, -L * 0.12, -H * 0.8, -L * 0.4, -H * 0.12);
      ctx.quadraticCurveTo(-L * 0.46, 0, -L * 0.4, H * 0.12);
      ctx.bezierCurveTo(-L * 0.12, H * 0.8, L * 0.34, H * 0.94, L * 0.58, 0);
      ctx.closePath();
      ctx.fill();

      /* neon rim: wide soft aura + crisp bright edge */
      ctx.lineWidth = L * 0.13;
      ctx.strokeStyle = "rgba(0, 198, 255, 0.22)";
      ctx.stroke();
      ctx.lineWidth = Math.max(0.8, L * 0.032);
      ctx.strokeStyle = "rgba(196, 250, 255, 0.72)";
      ctx.stroke();

      /* side fin */
      ctx.fillStyle = "rgba(200, 250, 255, 0.58)";
      ctx.beginPath();
      ctx.ellipse(L * 0.12, H * 0.18, L * 0.15, H * 0.22, 0.55 + wag * 0.25, 0, Math.PI * 2);
      ctx.fill();

      /* eye */
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "rgba(2, 24, 62, 0.9)";
      ctx.beginPath();
      ctx.arc(L * 0.36, -H * 0.16, Math.max(1.3, L * 0.062), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(240, 254, 255, 0.96)";
      ctx.beginPath();
      ctx.arc(L * 0.372, -H * 0.185, Math.max(0.55, L * 0.026), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const renderFishes = () => {
      for (let i = 0; i < fishes.length; i += 1) drawFish(fishes[i]);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "lighter";
    };

    const frame = (now) => {
      raf = 0;
      if (!enabled || document.hidden) return;

      if (!lastTime) lastTime = now;
      const dt = Math.min(34, Math.max(8, now - lastTime));
      lastTime = now;
      const k = dt / 16.667;

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";

      const radius = Math.min(250, Math.max(150, Math.min(width, height) * 0.27));
      const radiusSq = radius * radius;
      const linkDist = 76;
      const linkDistSq = linkDist * linkDist;

      /* moving fireflies */
      for (let i = 0; i < flies.length; i += 1) {
        const f = flies[i];

        const dx = f.x - cursorX;
        const dy = f.y - cursorY;
        const d2 = dx * dx + dy * dy;

        if (d2 < radiusSq && d2 > 0.0001) {
          const d = Math.sqrt(d2);
          const force = 1 - d / radius;
          const nx = dx / d;
          const ny = dy / d;
          const push = force * force * 1.6;

          /* shove away from the cursor with a clockwise electric swirl */
          f.vx += (nx * 1.2 - ny * 0.68) * push * k;
          f.vy += (ny * 1.2 + nx * 0.68) * push * k;
        }

        f.vx += (f.bvx - f.vx) * f.pull * k;
        f.vy += (f.bvy - f.vy) * f.pull * k;

        f.phase += f.twinkle * dt;
        f.vx += Math.cos(f.phase * 1.7) * f.wander * 0.036 * k;
        f.vy += Math.sin(f.phase * 1.3) * f.wander * 0.036 * k;

        const speed = Math.hypot(f.vx, f.vy);
        if (speed > 8.5) {
          const scale = 8.5 / speed;
          f.vx *= scale;
          f.vy *= scale;
        }

        f.x += f.vx * k;
        f.y += f.vy * k;

        const pad = 38;
        if (f.x < -pad) f.x = width + pad;
        else if (f.x > width + pad) f.x = -pad;
        if (f.y < -pad) f.y = height + pad;
        else if (f.y > height + pad) f.y = -pad;
      }

      updateFishes(now, k, dt);

      /* electric swarm threads near the cursor */
      ctx.lineWidth = 0.7;
      for (let i = 0; i < flies.length; i += 1) {
        const a = flies[i];
        for (let j = i + 1; j < flies.length; j += 1) {
          const b = flies[j];
          const lx = a.x - b.x;
          const ly = a.y - b.y;
          const ld2 = lx * lx + ly * ly;
          if (ld2 >= linkDistSq) continue;

          const mx = (a.x + b.x) * 0.5 - cursorX;
          const my = (a.y + b.y) * 0.5 - cursorY;
          const md = Math.hypot(mx, my);
          const boost = Math.max(0, 1 - md / (radius * 1.35));
          const closeness = 1 - Math.sqrt(ld2) / linkDist;
          const shimmer = 0.72 + 0.28 * Math.sin(a.phase + b.phase + now * 0.0016);
          const alpha = closeness * (0.07 + boost * 0.52) * shimmer;
          if (alpha < 0.035) continue;

          ctx.strokeStyle = `rgba(70, 226, 255, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      /* glowing blue fish roaming like fireflies */
      renderFishes();

      /* glowing circles */
      for (let i = 0; i < flies.length; i += 1) {
        const f = flies[i];
        const twinkle = 0.68 + 0.32 * Math.sin(f.phase);
        const size = f.r * (f.ring ? 11 : 8.6);
        ctx.globalAlpha = Math.min(1, f.alpha * twinkle);
        ctx.drawImage(f.sprite, f.x - size * 0.5, f.y - size * 0.5, size, size);
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      raf = window.requestAnimationFrame(frame);
    };

    const start = () => {
      if (!enabled || raf || document.hidden) return;
      lastTime = 0;
      raf = window.requestAnimationFrame(frame);
    };

    const stop = () => {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
      lastTime = 0;
      ctx.clearRect(0, 0, width, height);
    };

    const setEnabled = (on) => {
      const next = Boolean(on);
      if (next === enabled) {
        if (next && !raf) start();
        return;
      }
      enabled = next;
      if (enabled) {
        resize();
        start();
      } else {
        stop();
      }
    };

    const burst = () => {
      if (!enabled) return;
      const cx = width * 0.5;
      const cy = height * 0.48;
      const radius = Math.max(width, height) * 0.62;
      kick(cx, cy, radius, 11);

      const radiusSq = radius * radius;
      for (let i = 0; i < fishes.length; i += 1) {
        const f = fishes[i];
        const dx = f.x - cx;
        const dy = f.y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 >= radiusSq || d2 < 1) continue;
        f.heading = Math.atan2(dy, dx) + rand(-0.35, 0.35);
        f.speed = rand(4.3, 5.6);
      }
    };

    const onPointerMove = (event) => {
      cursorX = event.clientX;
      cursorY = event.clientY;
    };

    const onPointerLeave = () => {
      cursorX = -9999;
      cursorY = -9999;
    };

    const onPointerEnd = (event) => {
      if (event.pointerType !== "mouse") onPointerLeave();
    };

    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resize();
        if (enabled && !raf && !document.hidden) start();
      }, 120);
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (raf) window.cancelAnimationFrame(raf);
        raf = 0;
        lastTime = 0;
      } else if (enabled && !raf) {
        start();
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerEnd, { passive: true });
    window.addEventListener("pointercancel", onPointerLeave, { passive: true });
    document.documentElement.addEventListener("mouseleave", onPointerLeave);
    window.addEventListener("blur", onPointerLeave);
    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return { setEnabled, burst };
  };

  const fireflyCanvas = document.getElementById("fireflies");
  if (fireflyCanvas) {
    fireflies = createFireflyField(fireflyCanvas);
    fireflies.setEnabled(root.dataset.fx === "on" && !reduceMotion.matches);
  }
})();
