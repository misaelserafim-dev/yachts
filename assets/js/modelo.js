/* Schaefer Yachts — páginas de modelo: linha dos destaques,
   troca das plantas e foto ampliada.
   Sem JavaScript, as plantas aparecem todas, uma embaixo da outra. */
(function () {
  "use strict";

  /* ---------- Parallax do banner, onde o CSS não faz sozinho ---------- */
  var scene = document.querySelector(".model-hero__scene");
  var heroName = document.querySelector(".model-hero__name");
  if (
    scene && heroName &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !(window.CSS && CSS.supports && CSS.supports("animation-timeline: scroll()"))
  ) {
    // Mesmos valores dos @keyframes sy-model-scene e sy-model-name
    var moveBanner = function () {
      var p = Math.min(Math.max(window.scrollY / window.innerHeight, 0), 1);
      scene.style.translate = "0 " + p * 30 + "vh";
      scene.style.scale = String(1 + p * 0.08);
      heroName.style.translate = "-50% " + p * 26 + "vh";
    };
    window.addEventListener("scroll", function () { window.requestAnimationFrame(moveBanner); }, { passive: true });
    moveBanner();
  }

  /* ---------- Destaques: uma linha contínua, puxada por uma caneta-tinteiro ----------
     Desce pela esquerda do primeiro item, cruza por baixo, desce pela direita do
     segundo, e assim por diante. A caneta acompanha a rolagem e nunca volta; cada
     item aparece enquanto ela desce ao lado dele.
     Com movimento reduzido, a linha já vem pronta e sem caneta. */
  var PEN =
    '<svg class="features__pen" viewBox="0 0 60 560" preserveAspectRatio="none" aria-hidden="true"><defs>' +
    '<linearGradient id="cx-corpo"><stop offset="0" stop-color="#050506"/><stop offset=".2" stop-color="#1c1d21"/><stop offset=".3" stop-color="#8d9098"/><stop offset=".37" stop-color="#26272c"/><stop offset=".7" stop-color="#08080a"/><stop offset=".92" stop-color="#34363c"/><stop offset="1" stop-color="#0b0b0d"/></linearGradient>' +
    '<linearGradient id="cx-bico"><stop offset="0" stop-color="#0c0c0e"/><stop offset=".34" stop-color="#5d6068"/><stop offset=".5" stop-color="#1b1c20"/><stop offset=".78" stop-color="#b9bcc4"/><stop offset="1" stop-color="#2a2b30"/></linearGradient>' +
    '<linearGradient id="cx-aro"><stop offset="0" stop-color="#3b3d43"/><stop offset=".3" stop-color="#eceef2"/><stop offset=".55" stop-color="#6b6e76"/><stop offset="1" stop-color="#2a2b30"/></linearGradient>' +
    '<clipPath id="cx-recorte"><path d="M8 20C8 6 18 0 30 0s22 6 22 20v352H8Z"/></clipPath></defs>' +
    // Corpo preto, com veios perolados discretos
    '<path fill="url(#cx-corpo)" d="M8 20C8 6 18 0 30 0s22 6 22 20v352H8Z"/>' +
    '<g clip-path="url(#cx-recorte)" fill="none" stroke="#c9ccd6" stroke-linecap="round"><path stroke-opacity=".3" stroke-width="6" d="M4 60c18 8 16 30 34 34s20 26 8 40M50 170c-16 4-12 26-28 34S6 236 20 250M56 290c-14 0-14 20-30 26s-12 26-2 34"/><path stroke-opacity=".5" stroke-width="1.6" d="M40 30c-10 14 8 24-2 40s-22 18-18 34M12 130c14 4 10 22 26 30s6 28 14 38M44 226c-12 8 2 22-10 34s-20 12-16 28M46 330c-10 4-8 20-20 26"/></g>' +
    '<path fill="#fff" fill-opacity=".3" d="M17 20c0-6 2-10 5-12v358h-5Z"/>' +
    // Aro, empunhadura e anéis
    '<path fill="url(#cx-aro)" d="M7 370h46v5H7Z"/>' +
    '<path fill="url(#cx-corpo)" d="M11 375h38c0 26-7 44-7 66H18c0-22-7-40-7-66Z"/>' +
    '<rect fill="url(#cx-corpo)" x="14" y="440" width="32" height="6" rx="3"/><rect fill="url(#cx-corpo)" x="13" y="447" width="34" height="7" rx="3.5"/>' +
    // Bico de aço escuro, com fenda e respiro
    '<path fill="url(#cx-bico)" d="M18 454h24c1 22 2 32-1 44-4 18-9 34-10 60l-1 2-1-2c-1-26-6-42-10-60-3-12-2-22-1-44Z"/>' +
    '<path stroke="#050506" stroke-width="1" d="M30 502v56"/><circle cx="30" cy="500" r="2.6" fill="#050506"/></svg>';

  function initFeatureLine() {
    var section = document.querySelector(".features");
    var list = section && section.querySelector(".features__list");
    var cards = list ? Array.prototype.slice.call(list.querySelectorAll(".feature")) : [];
    if (!cards.length) return;

    var box = document.createElement("div");
    box.innerHTML = '<svg class="features__line" aria-hidden="true"><path/></svg>' + PEN;
    var line = box.children[0];
    var pen = box.children[1];
    var path = line.firstChild;
    var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Trechos da linha: { x1, y1, x2, y2, from, size, card }; card só nos que descem
    var parts = [];
    var total = 0;
    var width = 0;
    var lean = 0;
    var done = 0;

    function measure() {
      var share = total ? done / total : 0;
      var gap = parseFloat(getComputedStyle(list).rowGap) || 0;
      width = list.clientWidth;
      var pad = parseFloat(getComputedStyle(list).paddingLeft) || 0;
      // A linha corre por fora do conteúdo, sem sair da tela no celular
      var margin = list.getBoundingClientRect().left + pad;
      var off = Math.min(32, margin / 2);
      var sides = [pad - off, width - pad + off];
      parts = [];
      total = 0;
      var y = cards[0].offsetTop;
      var d = "M" + sides[0] + " " + y;
      function add(x1, y1, x2, y2, card) {
        var size = Math.abs(x2 - x1) + Math.abs(y2 - y1);
        parts.push({ x1: x1, y1: y1, x2: x2, y2: y2, from: total, size: size, card: card, texts: card ? Array.prototype.slice.call(card.querySelectorAll(".feature__text > *")) : [] });
        total += size;
        d += "L" + x2 + " " + y2;
      }
      cards.forEach(function (card, i) {
        var x = sides[i % 2];
        var end = card.offsetTop + card.offsetHeight + gap / 2;
        add(x, y, x, end, card);
        add(x, end, sides[(i + 1) % 2], end, null);
        y = end;
      });
      path.setAttribute("d", d);
      path.style.strokeDasharray = total + " " + total;
      done = share * total;
      // Sem espaço à direita do conteúdo, a caneta deita para dentro da tela
      var room = document.documentElement.clientWidth - (list.getBoundingClientRect().right - pad);
      lean = room < 250 ? -1 : 1;
    }

    // Até onde a linha vai quando a rolagem está na altura y (dentro da lista)
    function reach(y) {
      var size = 0;
      for (var i = 0; i < parts.length; i++) {
        var part = parts[i];
        if (y < part.y1) break;
        size = part.from + part.size;
        if (part.card) {
          // Espera o item entrar na tela e então desce de uma vez: nunca para no meio da foto
          var photo = part.card.querySelector(".feature__media") || part.card;
          if (y < photo.offsetTop + photo.offsetHeight * 0.3) return part.from;
          var stop = photo.offsetTop + photo.offsetHeight;
          if (part.card.offsetHeight < window.innerHeight * 0.8) stop = part.card.offsetTop + part.card.offsetHeight;
          size = part.from + Math.min(Math.max(y, stop) - part.y1, part.size);
        }
        if (y < part.y2) break;
      }
      return size;
    }

    var speed = 0;
    var last = 0;
    var running = false;
    var rest = 0;

    function paint() {
      path.style.strokeDashoffset = String(total - done);
      var tip = parts[0];
      parts.forEach(function (part) {
        if (done >= part.from) tip = part;
        if (!part.card) return;
        var photo = part.card.querySelector(".feature__media") || part.card;
        var p = (part.y1 + done - part.from - photo.offsetTop) / photo.offsetHeight;
        p = Math.min(Math.max(p, 0), 1);
        part.card.style.setProperty("--p", p.toFixed(4));
        // Cada título e parágrafo aparece quando a caneta passa na altura dele
        part.texts.forEach(function (el) {
          if (part.y1 + done - part.from > el.offsetTop + Math.min(el.offsetHeight / 2, 40)) el.classList.add("is-on");
        });
        if (p === 1) part.card.classList.add("is-done");
      });
      var k = tip.size ? Math.min((done - tip.from) / tip.size, 1) : 0;
      var x = tip.x1 + (tip.x2 - tip.x1) * k;
      var y = tip.y1 + (tip.y2 - tip.y1) * k;
      var angle = lean > 0 ? 46 : 40 - 80 * (x / width);
      pen.style.transform = "translate(" + (x - pen.clientWidth / 2) + "px," + (y - pen.clientHeight) + "px) rotate(" + angle + "deg)";
    }

    function frame(now) {
      var dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      var top = list.getBoundingClientRect().top;
      var target = reach(window.innerHeight * 0.74 - top);
      // Quem pula para baixo não espera a linha do que já passou
      done = Math.max(done, reach(-top - 120));
      var left = target - done;
      if (left > 0.5) {
        var want = Math.min(Math.max(left * 2.6, 90), Math.max(1150, left * 0.8));
        speed += (want - speed) * Math.min(dt * 7, 1);
        done = Math.min(done + speed * dt, target);
      } else {
        speed = 0;
      }
      paint();
      if (left > 0.5) {
        pen.classList.add("is-on");
        window.requestAnimationFrame(frame);
        return;
      }
      running = false;
      // Parada, a caneta sai de cima da foto e do texto; volta quando a linha andar
      window.clearTimeout(rest);
      rest = window.setTimeout(function () {
        if (!running) pen.classList.remove("is-on");
      }, done >= total ? 150 : 700);
    }

    function wake() {
      if (running || done >= total) return;
      running = true;
      last = performance.now();
      window.requestAnimationFrame(frame);
    }

    list.append(line);
    measure();
    if (still) return;

    list.append(pen);
    section.classList.add("is-live");
    paint();
    wake();
    window.addEventListener("scroll", wake, { passive: true });
    if ("ResizeObserver" in window) {
      new ResizeObserver(function () {
        measure();
        paint();
        wake();
      }).observe(list);
    }
  }
  initFeatureLine();

  /* ---------- Plantas ---------- */
  var plans = document.querySelector("[data-plans]");
  if (plans) {
    var buttons = plans.querySelectorAll("[data-plan]");
    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        buttons.forEach(function (other) {
          var active = other === button;
          other.setAttribute("aria-pressed", String(active));
          document.getElementById(other.dataset.plan).classList.toggle("is-active", active);
        });
      });
    });
  }

  /* ---------- Foto ampliada ---------- */
  var viewer = document.querySelector("[data-viewer]");
  var shots = Array.prototype.slice.call(document.querySelectorAll("[data-shot]"));
  if (!viewer || !viewer.showModal || !shots.length) return;

  var img = viewer.querySelector("[data-viewer-img]");
  var count = viewer.querySelector("[data-viewer-count]");
  var current = 0;

  function show(index) {
    current = (index + shots.length) % shots.length;
    var shot = shots[current];
    // Tira a foto anterior na hora, para não ficar parada enquanto a nova baixa
    img.removeAttribute("src");
    img.src = shot.dataset.shot;
    img.alt = shot.querySelector("img").alt;
    count.textContent = current + 1 + " / " + shots.length;
  }

  shots.forEach(function (shot, i) {
    shot.addEventListener("click", function () {
      show(i);
      viewer.showModal();
      document.body.style.overflow = "hidden";
    });
  });

  viewer.querySelector("[data-viewer-prev]").addEventListener("click", function () { show(current - 1); });
  viewer.querySelector("[data-viewer-next]").addEventListener("click", function () { show(current + 1); });
  viewer.querySelector("[data-viewer-close]").addEventListener("click", function () { viewer.close(); });

  viewer.addEventListener("click", function (event) {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") show(current - 1);
    if (event.key === "ArrowRight") show(current + 1);
  });
  viewer.addEventListener("close", function () {
    document.body.style.overflow = "";
    shots[current].focus({ preventScroll: true });
  });

  // Arrastar para o lado no celular
  var startX = null;
  viewer.addEventListener("touchstart", function (event) {
    startX = event.touches.length === 1 ? event.touches[0].clientX : null;
  }, { passive: true });
  viewer.addEventListener("touchend", function (event) {
    if (startX === null) return;
    var d = event.changedTouches[0].clientX - startX;
    if (Math.abs(d) > 50) show(current + (d < 0 ? 1 : -1));
    startX = null;
  });
})();
