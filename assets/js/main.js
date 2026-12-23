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

    // No celular fica só a foto: o vídeo nem é baixado
    var desktop = window.matchMedia("(min-width: 768px)");
    var saveData = navigator.connection && navigator.connection.saveData;

    function play() {
      if (!video.src) video.src = video.dataset.src;
      var attempt = video.play();
      if (attempt && attempt.catch) {
        attempt.catch(function () {
          render(false);
        });
      }
      render(true);
    }

    function sync() {
      if (desktop.matches && !reduceMotion.matches && !saveData) {
        play();
      } else {
        video.pause();
        render(false);
      }
    }

    video.addEventListener("playing", function () {
      video.classList.add("is-playing");
    });

    toggle.addEventListener("click", function () {
      if (video.paused) {
        play();
      } else {
        video.pause();
        render(false);
      }
    });

    desktop.addEventListener("change", sync);
    sync();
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

    // Camadas dos cards: posição em 0, 50 e 100% do percurso na tela.
    // Mesmos valores dos @keyframes sy-card-* do sections.css
    var layers = {
      ".model-card__media img, .model-card__boat": { y: [0, 0, 0], unit: "%", scale: [1.08, 1.06, 1.04] },
      ".model-card__name": { y: [135, 22, 0], unit: "%" },
      ".tile__media img": { y: [-8.7, -2.3, 3.2], unit: "%", scale: [1.24, 1.16, 1.08] }
    };
    var cards = [];
    document.querySelectorAll(".model-card, .tile").forEach(function (card) {
      var parts = [];
      Object.keys(layers).forEach(function (selector) {
        card.querySelectorAll(selector).forEach(function (el) {
          parts.push({ el: el, layer: layers[selector] });
        });
      });
      cards.push({ card: card, parts: parts });
    });

    function at(points, progress) {
      return progress < 0.5
        ? points[0] + (points[1] - points[0]) * progress * 2
        : points[1] + (points[2] - points[1]) * (progress - 0.5) * 2;
    }

    var titles = document.querySelectorAll(".js-parallax-title");
    var ticking = false;

    function update() {
      var vh = window.innerHeight;

      if (heroTitles) {
        // Mesmos valores do @keyframes sy-hero
        var p = Math.min(window.scrollY / (vh * 0.78), 1);
        heroTitles.style.transform = "translateY(" + p * -86 + "vh)";
        heroTitles.style.opacity = String(1 - Math.min(Math.max((p - 0.08) / 0.72, 0), 1));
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

      cards.forEach(function (item) {
        var rect = item.card.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > vh) return;
        var progress = (vh - rect.top) / (vh + rect.height);
        item.parts.forEach(function (part) {
          var l = part.layer;
          part.el.style.transform =
            "translateY(" + at(l.y, progress) + l.unit + ")" + (l.scale ? " scale(" + at(l.scale, progress) + ")" : "");
        });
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
    var modelPage = document.querySelector(".model-hero, .blog-hero, .post-hero");
    var lastY = window.scrollY;
    var ticking = false;

    function update() {
      ticking = false;
      var y = window.scrollY;
      // Na página de modelo o banner sobe com a página: o fundo entra logo, para o menu ser lido sobre o céu
      header.classList.toggle("is-solido", y > (modelPage ? 60 : window.innerHeight * 0.6));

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

  /* ---------- Faixa de números: linhas se desenham e números contam ---------- */
  function initNumbers() {
    var list = document.querySelector("[data-numeros]");
    if (!list) return;
    if (reduceMotion.matches || !("IntersectionObserver" in window)) {
      list.classList.add("is-visible");
      return;
    }

    var items = [];
    list.querySelectorAll("strong").forEach(function (el, i) {
      var match = el.textContent.match(/^(\D*)(\d+)(.*)$/);
      if (match) items.push({ el: el, full: el.textContent, before: match[1], end: Number(match[2]), after: match[3], delay: 250 + i * 150 });
    });

    function count() {
      var start = performance.now();
      (function frame(now) {
        var running = false;
        items.forEach(function (item) {
          var t = Math.min(Math.max((now - start - item.delay) / 1500, 0), 1);
          if (t < 1) running = true;
          item.el.textContent = t === 1 ? item.full : item.before + Math.round(item.end * (1 - Math.pow(1 - t, 3))) + item.after;
        });
        if (running) window.requestAnimationFrame(frame);
      })(start);
    }

    var observer = new IntersectionObserver(
      function (entries) {
        if (!entries[0].isIntersecting) return;
        observer.disconnect();
        list.classList.add("is-visible");
        count();
      },
      { rootMargin: "0px 0px -18% 0px", threshold: 0.3 }
    );
    observer.observe(list);
  }

  /* ---------- Carrossel ----------
     Para usar em outra lista: [data-carousel] > [data-carousel-viewport] > ul > li,
     com um [data-carousel-dots] vazio ao lado (celular). Setas opcionais na mesma
     seção: [data-carousel-prev] e [data-carousel-next]. Opcionais no [data-carousel]:
     data-center (centraliza os itens visíveis) e data-loop (volta ao começo). A biblioteca só é
     baixada quando o primeiro carrossel chega perto da tela. */
  var EMBLA_SRC = "/assets/js/vendor/embla-carousel-8.6.0.umd.js";
  var emblaPromise = null;

  function loadEmbla() {
    if (!emblaPromise) {
      emblaPromise = new Promise(function (resolve, reject) {
        var script = document.createElement("script");
        script.src = EMBLA_SRC;
        script.onload = function () {
          resolve(window.EmblaCarousel);
        };
        script.onerror = reject;
        document.head.appendChild(script);
      });
    }
    return emblaPromise;
  }

  function startCarousel(root, EmblaCarousel) {
    var viewport = root.querySelector("[data-carousel-viewport]");
    var dotsBox = root.querySelector("[data-carousel-dots]");
    // Primeiro desliga o scroll-snap (is-ready), senão ele puxa a rolagem de volta
    root.classList.add("is-ready");
    viewport.scrollLeft = 0;

    // data-center: centraliza o grupo de itens que cabem inteiros na tela
    function centerVisible(viewSize, itemSize) {
      var gap = parseFloat(window.getComputedStyle(viewport.querySelector("li")).marginInlineEnd) || 0;
      var count = Math.max(1, Math.floor((viewSize + gap) / (itemSize + gap)));
      return (viewSize - count * itemSize - (count - 1) * gap) / 2;
    }

    var embla = EmblaCarousel(viewport, {
      align: root.hasAttribute("data-center") ? centerVisible : "start",
      loop: root.hasAttribute("data-loop"),
      duration: reduceMotion.matches ? 0 : 25
    });

    var section = root.closest("section") || root;
    var prev = section.querySelector("[data-carousel-prev]");
    var next = section.querySelector("[data-carousel-next]");
    if (prev && next) {
      prev.addEventListener("click", function () { embla.scrollPrev(); });
      next.addEventListener("click", function () { embla.scrollNext(); });
    }

    function select() {
      var current = embla.selectedScrollSnap();
      Array.prototype.forEach.call(dotsBox.children, function (dot, i) {
        dot.setAttribute("aria-current", String(i === current));
      });
      if (prev && next) {
        prev.disabled = !embla.canScrollPrev();
        next.disabled = !embla.canScrollNext();
        prev.hidden = next.hidden = prev.disabled && next.disabled;
      }
    }

    function build() {
      var total = embla.scrollSnapList().length;
      dotsBox.textContent = "";
      for (var i = 0; i < total; i++) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.className = "carousel__dot";
        dot.setAttribute("aria-label", "Ir para o item " + (i + 1) + " de " + total);
        dot.addEventListener("click", embla.scrollTo.bind(null, i, false));
        dotsBox.appendChild(dot);
      }
      select();
    }

    embla.on("reInit", build).on("select", select);
    build();
  }

  function initCarousels() {
    var roots = document.querySelectorAll("[data-carousel]");
    if (!roots.length || !("IntersectionObserver" in window)) return;

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          observer.unobserve(entry.target);
          loadEmbla().then(startCarousel.bind(null, entry.target)).catch(function () {
            // Sem a biblioteca, a lista continua rolando de lado
          });
        });
      },
      { rootMargin: "800px 0px" }
    );
    roots.forEach(function (root) {
      observer.observe(root);
    });
  }

  /* ---------- Newsletter do rodapé ----------
     Para ativar, coloque o endereço que recebe o e-mail no action do form.
     Sem action, o site avisa que o cadastro ainda não funciona. */
  function initNewsletter() {
    var form = document.querySelector("[data-newsletter]");
    if (!form) return;
    var input = form.querySelector("input");
    var button = form.querySelector("button");
    var msg = form.querySelector("[role=status]");

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var valid = input.value.trim() !== "" && input.checkValidity();
      input.setAttribute("aria-invalid", String(!valid));
      if (!valid) {
        msg.textContent = "Digite um e-mail válido, como nome@exemplo.com.";
        input.focus();
        return;
      }
      var url = form.getAttribute("action");
      if (!url) {
        msg.textContent = "O cadastro ainda não está ativo. Seu e-mail não foi enviado.";
        return;
      }
      button.disabled = true;
      msg.textContent = "Enviando…";
      fetch(url, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
        .then(function (res) {
          if (!res.ok) throw new Error(String(res.status));
          form.reset();
          msg.textContent = "Pronto! Você vai receber as novidades da Schaefer.";
        })
        .catch(function () {
          msg.textContent = "Não deu para enviar agora. Tente de novo em instantes.";
        })
        .then(function () {
          button.disabled = false;
        });
    });
  }

  initLangSelect();
  initNumbers();
  initCarousels();
  initNewsletter();
  initMobileMenu();
  initHeroVideo();
  initParallaxFallback();
  initReveal();
  initHeaderScroll();
  initYear();
})();
