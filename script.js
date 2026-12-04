/* ============================================================
   Essential Odontologia — script.js
   Menu, navbar com destaque deslizante, serviços e hero
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- 1. Menu mobile ---------- */
  const navbar = document.getElementById("navbar");
  const menuBtn = document.getElementById("menu-btn");
  const mobileMenu = document.getElementById("mobile-menu");

  const setMenu = (open) => {
    mobileMenu.classList.toggle("open", open);
    document.body.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  };

  menuBtn.addEventListener("click", () => {
    setMenu(!mobileMenu.classList.contains("open"));
  });
  navbar.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && mobileMenu.classList.contains("open")) {
      setMenu(false);
      menuBtn.focus();
    }
  });
  // Se a tela crescer com o menu aberto, libera a rolagem
  window.matchMedia("(min-width: 1021px)").addEventListener("change", (e) => {
    if (e.matches) setMenu(false);
  });

  /* ---------- 2. Navbar: barra flutuante e seção atual ---------- */
  const navLinks = document.getElementById("navLinks");
  const pill = document.getElementById("navPill");
  const links = [...navLinks.querySelectorAll("a")];
  const targets = links.map((a) => document.querySelector(a.getAttribute("href")));
  let current = null;

  const movePill = (link) => {
    pill.style.opacity = link ? "1" : "0";
    if (!link) return;
    pill.style.width = `${link.offsetWidth}px`;
    pill.style.transform = `translateX(${link.offsetLeft}px)`;
  };

  const onScroll = () => {
    navbar.classList.toggle("scrolled", window.scrollY > 24);

    // Seção que cruza o primeiro terço da tela
    const line = window.innerHeight * 0.35;
    const index = targets.findIndex((section) => {
      const { top, bottom } = section.getBoundingClientRect();
      return top <= line && bottom > line;
    });
    const next = links[index] || null;
    if (next === current) return;
    current?.removeAttribute("aria-current");
    next?.setAttribute("aria-current", "true");
    current = next;
    movePill(current);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => movePill(current));
  document.fonts?.ready.then(() => movePill(current));

  links.forEach((link) => {
    link.addEventListener("pointerenter", () => movePill(link));
    link.addEventListener("focus", () => movePill(link));
    link.addEventListener("blur", () => movePill(current));
  });
  navLinks.addEventListener("pointerleave", () => movePill(current));

  /* ---------- 3. Serviços: ilustração acompanha o item em foco ---------- */
  const stage = document.getElementById("serviceStage");
  const cards = [...document.querySelectorAll(".service-card")];
  const drawings = cards.map((card) => {
    const svg = card.querySelector("svg").cloneNode(true);
    // comprimento 1 permite ao CSS "desenhar" cada traço
    svg.querySelectorAll("path:not(.dt)").forEach((path) => path.setAttribute("pathLength", "1"));
    stage.append(svg);
    return svg;
  });

  const showService = (index) => {
    cards.forEach((card, i) => card.classList.toggle("active", i === index));
    drawings.forEach((svg, i) => svg.classList.toggle("on", i === index));
  };
  showService(0);

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) showService(cards.indexOf(entry.target));
        });
      },
      { rootMargin: "-42% 0px -57% 0px" }
    );
    cards.forEach((card) => observer.observe(card));
  }
  if (finePointer) {
    cards.forEach((card, i) => card.addEventListener("pointerenter", () => showService(i)));
  }

  /* ---------- 4. Hero: profundidade sutil ao mover o mouse ---------- */
  const heroVisual = document.getElementById("heroVisual");
  if (finePointer && !reducedMotion) {
    document.getElementById("home").addEventListener("pointermove", (e) => {
      heroVisual.style.setProperty("--px", ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3));
    });
  }

  /* ---------- 5. Ano atual no rodapé ---------- */
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
});
