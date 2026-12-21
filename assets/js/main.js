/* ==========================================================================
   Schaefer Yachts — comportamento da página
   Sem dependências. Cada bloco é independente e só roda se o
   elemento existir na página.
   ========================================================================== */
(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("js");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Seletor de idioma (padrão disclosure) ---------- */
  function initLangSelect() {
    var lang = document.querySelector("[data-lang]");
    if (!lang) return;

    var button = lang.querySelector("[data-lang-button]");
    var menu = lang.querySelector("[data-lang-menu]");
    var links = menu.querySelectorAll("a");

    function open() {
      menu.hidden = false;
      button.setAttribute("aria-expanded", "true");
    }

    function close(returnFocus) {
      menu.hidden = true;
      button.setAttribute("aria-expanded", "false");
      if (returnFocus) button.focus();
    }

    button.addEventListener("click", function () {
      if (menu.hidden) {
        open();
        links[0].focus();
      } else {
        close(false);
      }
    });

    // Setas para navegar, Esc para fechar
    menu.addEventListener("keydown", function (event) {
      var items = Array.prototype.slice.call(links);
      var index = items.indexOf(document.activeElement);

      if (event.key === "ArrowDown") {
        event.preventDefault();
        items[(index + 1) % items.length].focus();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        items[(index - 1 + items.length) % items.length].focus();
      } else if (event.key === "Home") {
        event.preventDefault();
        items[0].focus();
      } else if (event.key === "End") {
        event.preventDefault();
        items[items.length - 1].focus();
      } else if (event.key === "Escape") {
        close(true);
      }
    });

    button.addEventListener("keydown", function (event) {
      if (event.key === "ArrowDown" && menu.hidden) {
        event.preventDefault();
        open();
        links[0].focus();
      } else if (event.key === "Escape") {
        close(false);
      }
    });

    // Fecha ao clicar fora ou ao sair com Tab
    document.addEventListener("click", function (event) {
      if (!lang.contains(event.target)) close(false);
    });

    lang.addEventListener("focusout", function (event) {
      if (event.relatedTarget && !lang.contains(event.relatedTarget)) close(false);
    });
  }

  /* ---------- Menu do celular ---------- */
  function initMobileMenu() {
    var nav = document.querySelector("[data-nav]");
    var openBtn = document.querySelector("[data-nav-open]");
    var closeBtn = document.querySelector("[data-nav-close]");
    if (!nav || !openBtn || !closeBtn) return;

    function setOpen(isOpen) {
      nav.classList.toggle("is-open", isOpen);
      openBtn.setAttribute("aria-expanded", String(isOpen));
      document.body.style.overflow = isOpen ? "hidden" : "";
      if (isOpen) {
        closeBtn.focus();
      } else {
        openBtn.focus();
      }
    }

    openBtn.addEventListener("click", function () {
      setOpen(true);
    });

    closeBtn.addEventListener("click", function () {
      setOpen(false);
    });

    nav.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) setOpen(false);
    });

    // Um link do menu leva a uma âncora: fecha o painel
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a") && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        openBtn.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      }
    });
  }

  /* ---------- Vídeo do hero: pausa e movimento reduzido ---------- */
  function initHeroVideo() {
    var video = document.querySelector("[data-hero-video]");
    var toggle = document.querySelector("[data-video-toggle]");
    if (!video || !toggle) return;

    var label = toggle.querySelector("[data-video-label]");
    var iconPause = toggle.querySelector("[data-icon-pause]");
    var iconPlay = toggle.querySelector("[data-icon-play]");

    function render(isPlaying) {
      toggle.setAttribute("aria-pressed", String(!isPlaying));
      label.textContent = isPlaying ? "Pausar vídeo de fundo" : "Reproduzir vídeo de fundo";
      iconPause.style.display = isPlaying ? "" : "none";
      iconPlay.style.display = isPlaying ? "none" : "";
    }

    if (reduceMotion.matches) {
      video.removeAttribute("autoplay");
      video.pause();
      render(false);
    } else {
      var attempt = video.play();
      if (attempt && attempt.catch) {
        attempt.catch(function () {
          render(false);
        });
      }
      render(true);
    }

    toggle.addEventListener("click", function () {
      if (video.paused) {
        video.play();
        render(true);
      } else {
        video.pause();
        render(false);
      }
    });
  }

  /* ---------- Parallax: fallback para navegadores sem scroll-driven animations ---------- */
  function initParallaxFallback() {
    if (reduceMotion.matches) return;
    if (window.CSS && CSS.supports && CSS.supports("animation-timeline: view()")) return;

    var heroTitles = document.querySelector(".hero__titles");
    var heroMedia = document.querySelector(".hero__media");
    var heroDim = document.querySelector(".hero__dim");
    var scrollCue = document.querySelector(".scroll-cue");
    var rows = document.querySelectorAll(".gallery__row");
    var items = [];

    document.querySelectorAll(".showcase").forEach(function (panel) {
      var name = panel.querySelector(".showcase__name");
      var boat = panel.querySelector(".showcase__boat");
      items.push({ panel: panel, name: name, boat: boat });
    });

    var cards = [];
    document.querySelectorAll(".model-card, .tile").forEach(function (card) {
      cards.push({
        card: card,
        photos: card.querySelectorAll("img"),
        name: card.querySelector(".model-card__name")
      });
    });

    var titles = document.querySelectorAll(".js-parallax-title");
    var ticking = false;

    function update() {
      var vh = window.innerHeight;

      if (heroTitles) {
        var p = Math.min(window.scrollY / (vh * 0.22), 1);
        heroTitles.style.transform = "translateY(" + p * -60 + "px)";
        heroTitles.style.opacity = String(1 - p);
        heroTitles.style.visibility = p >= 1 ? "hidden" : "";
      }

      if (heroMedia) {
        var m = Math.min(window.scrollY / vh, 1);
        heroMedia.style.transform = "scale(" + (1.02 + m * 0.12) + ")";
        if (heroDim) heroDim.style.opacity = String(Math.min(window.scrollY / (vh * 0.45), 1) * 0.9);
        if (scrollCue) scrollCue.style.opacity = String(Math.max(0, 1 - window.scrollY / (vh * 0.12)));
      }

      rows.forEach(function (row, i) {
        var rect = row.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > vh) return;
        var progress = (vh - rect.top) / (vh + rect.height);
        var x = i % 2 === 0 ? -22 * progress : -14 + 22 * progress;
        row.style.transform = "translateX(" + x + "%)";
      });

      items.forEach(function (item) {
        var rect = item.panel.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > vh) return;
        // 0 quando o painel entra por baixo, 1 quando sai por cima
        var progress = (vh - rect.top) / (vh + rect.height);
        if (item.name) item.name.style.transform = "translateX(" + (9 - progress * 18) + "%)";
        if (item.boat) item.boat.style.transform = "translateY(" + (60 - progress * 120) + "px)";
      });

      // Mesmos valores de sy-card-boat, sy-card-photo e sy-card-name no sections.css
      cards.forEach(function (item) {
        var rect = item.card.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > vh) return;
        var progress = (vh - rect.top) / (vh + rect.height);
        // Foto e recorte da lancha andam juntos
        item.photos.forEach(function (photo) {
          photo.style.transform = item.name
            ? "scale(" + (1.24 - progress * 0.22) + ")"
            : "scale(" + (1.24 - progress * 0.16) + ") translateY(" + (-7 + progress * 10) + "%)";
        });
        if (item.name) item.name.style.transform = "translateY(" + (14 - progress * 18) + "%)";
      });

      titles.forEach(function (title) {
        var rect = title.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > vh) return;
        var progress = (vh - rect.top) / (vh + rect.height);
        title.style.transform = "translateY(" + (36 - progress * 72) + "px)";
      });

      ticking = false;
    }

    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          window.requestAnimationFrame(update);
          ticking = true;
        }
      },
      { passive: true }
    );

    update();
  }

  /* ---------- Revelação dos textos ao entrar na tela ---------- */
  function initReveal() {
    var items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    if (reduceMotion.matches || !("IntersectionObserver" in window)) {
      items.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.15 }
    );

    items.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ---------- Cabeçalho: some ao descer, volta ao subir ---------- */
  function initHeaderScroll() {
    var header = document.querySelector(".site-header");
    if (!header) return;
    var nav = document.querySelector("[data-nav]");
    var langMenu = document.querySelector("[data-lang-menu]");
    var lastY = window.scrollY;
    var ticking = false;

    function update() {
      ticking = false;
      var y = window.scrollY;
      header.classList.toggle("is-solido", y > window.innerHeight * 0.6);

      var d = y - lastY;
      if (Math.abs(d) < 6) return;
      lastY = y;

      var jump = Math.abs(d) > 300; // clique numa âncora: mantém visível
      var menuOpen = (nav && nav.classList.contains("is-open")) || (langMenu && !langMenu.hidden);
      var hide = y > 60 && d > 0 && !jump && !menuOpen && !header.contains(document.activeElement);
      header.classList.toggle("is-escondido", hide);
    }

    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          window.requestAnimationFrame(update);
          ticking = true;
        }
      },
      { passive: true }
    );

    // Sempre aparece quando algo dentro dele recebe foco pelo teclado
    header.addEventListener("focusin", function () {
      header.classList.remove("is-escondido");
    });

    update();
  }

  /* ---------- Ano no rodapé ---------- */
  function initYear() {
    var year = document.querySelector("[data-year]");
    if (year) year.textContent = String(new Date().getFullYear());
  }

  initLangSelect();
  initMobileMenu();
  initHeroVideo();
  initParallaxFallback();
  initReveal();
  initHeaderScroll();
  initYear();
})();
