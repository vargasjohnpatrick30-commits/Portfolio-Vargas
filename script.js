// Patrick Vargas — portfolio interactions (no external libraries).
document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;
  const body = document.body;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Hero load-in
  requestAnimationFrame(() => requestAnimationFrame(() => body.classList.add("loaded")));

  /* ---------- Theme toggle ---------- */
  const themeToggle = document.querySelector(".theme-toggle");
  const syncToggle = () => {
    const dark = root.classList.contains("dark");
    themeToggle.setAttribute("aria-pressed", String(dark));
    themeToggle.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
  };
  syncToggle();
  themeToggle.addEventListener("click", () => {
    const dark = !root.classList.contains("dark");
    root.classList.toggle("dark", dark);
    try { localStorage.setItem("portfolio-theme", dark ? "dark" : "light"); } catch (e) {}
    syncToggle();
  });

  /* ---------- Header + mobile menu ---------- */
  const nav = document.querySelector(".nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 20);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const menuToggle = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");
  const setMenu = (open) => {
    navLinks.classList.toggle("open", open);
    body.classList.toggle("menu-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  menuToggle.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));
  navLinks.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  /* ---------- Active nav link ---------- */
  const links = [...navLinks.querySelectorAll("a")];
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${entry.target.id}`));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("main section[id]").forEach((s) => sectionObserver.observe(s));

  /* ---------- Scroll reveal ---------- */
  const reveals = document.querySelectorAll(".reveal");
  const groupCount = new Map();
  reveals.forEach((el) => {
    const n = groupCount.get(el.parentElement) || 0;
    el.style.setProperty("--d", `${Math.min(n * 0.08, 0.4)}s`);
    groupCount.set(el.parentElement, n + 1);
  });
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  reveals.forEach((el) => revealObserver.observe(el));

  /* ---------- Custom cursor + magnetic buttons (mouse only) ---------- */
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (finePointer) {
    const cursor = document.querySelector(".cursor");
    const dot = document.querySelector(".cursor-dot");
    let mx = 0, my = 0, cx = 0, cy = 0;
    window.addEventListener("mousemove", (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px)`;
      body.classList.add("cursor-on");
    });
    document.addEventListener("mouseleave", () => body.classList.remove("cursor-on"));
    const loop = () => {
      cx += (mx - cx) * 0.18; cy += (my - cy) * 0.18;
      cursor.style.transform = `translate(${cx}px, ${cy}px)`;
      requestAnimationFrame(loop);
    };
    loop();
    document.querySelectorAll("a, button, .interest").forEach((el) => {
      el.addEventListener("mouseenter", () => body.classList.add("cursor-hover"));
      el.addEventListener("mouseleave", () => body.classList.remove("cursor-hover"));
    });

    if (!reduceMotion) {
      document.querySelectorAll(".magnetic").forEach((el) => {
        el.style.transition = (getComputedStyle(el).transition || "") + ", translate .4s cubic-bezier(.16,1,.3,1)";
        el.addEventListener("mousemove", (e) => {
          const r = el.getBoundingClientRect();
          const x = (e.clientX - r.left - r.width / 2) * 0.25;
          const y = (e.clientY - r.top - r.height / 2) * 0.25;
          el.style.translate = `${x}px ${y}px`;
        });
        el.addEventListener("mouseleave", () => { el.style.translate = "0 0"; });
      });

      // Subtle parallax on the hero portrait
      const hero = document.querySelector(".hero");
      const portrait = document.querySelector(".hero-portrait img");
      hero.addEventListener("mousemove", (e) => {
        const x = (e.clientX / window.innerWidth - 0.5) * 16;
        const y = (e.clientY / window.innerHeight - 0.5) * 10;
        portrait.style.translate = `${x}px ${y}px`;
      });
    }
  }

  /* ---------- Photo gallery ---------- */
  const imgs = [...document.querySelectorAll(".gallery-img")];
  const dots = [...document.querySelectorAll(".gallery-dots .dot")];
  const count = document.querySelector(".gallery-count strong");
  let current = 0;
  const show = (i) => {
    current = (i + imgs.length) % imgs.length;
    imgs.forEach((img, k) => img.classList.toggle("is-active", k === current));
    dots.forEach((d, k) => { d.classList.toggle("is-active", k === current); d.setAttribute("aria-selected", String(k === current)); });
    count.textContent = String(current + 1).padStart(2, "0");
  };
  document.querySelector(".gallery-card").addEventListener("click", () => show(current + 1));
  document.querySelector(".arrow.next").addEventListener("click", () => show(current + 1));
  document.querySelector(".arrow.prev").addEventListener("click", () => show(current - 1));
  dots.forEach((d, k) => d.addEventListener("click", () => show(k)));

  /* ---------- Interests preview ---------- */
  const preview = document.querySelector(".interest-preview");
  document.querySelectorAll(".interest").forEach((item) => {
    const set = () => {
      preview.textContent = item.dataset.interest;
      preview.classList.add("bump");
      setTimeout(() => preview.classList.remove("bump"), 200);
    };
    item.addEventListener("mouseenter", set);
    item.addEventListener("focus", set);
  });

  /* ---------- Film player ---------- */
  const player = document.querySelector("[data-player]");
  const video = document.getElementById("film-video");
  const overlay = player.querySelector(".play-overlay");
  const play = () => { video.controls = true; video.play().catch(() => {}); };
  overlay.addEventListener("click", play);
  video.addEventListener("play", () => player.classList.add("playing"));
  video.addEventListener("ended", () => {
    player.classList.remove("playing");
    video.controls = false;
    video.load(); // back to the poster
  });
  document.querySelectorAll("[data-seek]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const t = Number(btn.dataset.seek);
      const go = () => { video.currentTime = t; play(); };
      if (video.readyState >= 1) go(); else video.addEventListener("loadedmetadata", go, { once: true });
      player.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  });

  /* ---------- Footer year ---------- */
  document.getElementById("year").textContent = new Date().getFullYear();
});
