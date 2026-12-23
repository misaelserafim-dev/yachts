/* Schaefer Yachts — páginas de modelo: linha dos destaques e desenho da planta,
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

  /* ---------- Caneta-tinteiro ---------- */
  var PEN =
    '<svg class="pen" viewBox="0 0 60 560" preserveAspectRatio="none" aria-hidden="true"><defs>' +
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

  var canAnimate = "IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function addPen(parent) {
    var box = document.createElement("div");
    box.innerHTML = PEN;
    var pen = box.firstChild;
    parent.append(pen);
    return {
      // Encosta a ponta do bico em x, y (dentro do elemento pai)
      at: function (x, y, angle) {
        pen.style.transform = "translate(" + (x - pen.clientWidth / 2) + "px," + (y - pen.clientHeight) + "px) rotate(" + angle + "deg)";
        pen.classList.add("is-on");
      },
      leave: function () {
        pen.classList.remove("is-on");
        window.setTimeout(function () { pen.remove(); }, 400);
      }
    };
  }

  function ease(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  // Chama step(0..1) a cada quadro; step pode devolver false para parar
  function play(ms, step, end) {
    var start = null;
    window.requestAnimationFrame(function frame(now) {
      if (start === null) start = now;
      var t = Math.min((now - start) / ms, 1);
      if (step(t) === false) return;
      if (t < 1) window.requestAnimationFrame(frame);
      else if (end) end();
    });
  }

  /* ---------- Destaques: a linha sai do lado do texto e, ao encostar na foto, a foto abre ---------- */
  if (canAnimate) {
    var featureObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var card = entry.target;
          featureObserver.unobserve(card);
          var title = card.querySelector(".title");
          var pads = getComputedStyle(card.querySelector(".feature__text"));
          var toLeft = !card.matches(":nth-child(even)");
          var base = card.getBoundingClientRect();
          var box = title.getBoundingClientRect();
          var from = (toLeft ? box.right : box.left) - base.left;
          var to = (toLeft ? box.left - parseFloat(pads.paddingLeft) : box.right + parseFloat(pads.paddingRight)) - base.left;
          var y = box.bottom - base.top;
          var pen = addPen(card);
          play(1100, function (t) {
            var e = ease(t);
            title.style.setProperty("--l", e.toFixed(4));
            // Inclinada para o lado de onde vem, para não cobrir a foto nem sair da tela
            pen.at(from + (to - from) * e, y, toLeft ? 46 : -46);
          }, function () {
            card.classList.remove("is-waiting");
            pen.leave();
          });
        });
      },
      { rootMargin: "0px 0px -28% 0px", threshold: 0.15 }
    );
    document.querySelectorAll(".feature").forEach(function (card) {
      var title = card.querySelector(".title");
      if (!title || card.getBoundingClientRect().bottom < 0) return;
      title.style.setProperty("--l", "0");
      card.classList.add("is-waiting");
      featureObserver.observe(card);
    });
  }

  /* ---------- Layout: a caneta desenha a planta ----------
     Só na figura com data-traco (SVG com os traços na mesma moldura da imagem,
     o contorno do casco primeiro). Sem o arquivo, a planta aparece normal. */
  var traced = document.querySelector(".plans__fig[data-traco]");

  function drawPlan(fig, svg) {
    var layer = document.createElement("div");
    layer.className = "plans__draw";
    layer.setAttribute("aria-hidden", "true");
    layer.append(svg);
    var paths = Array.prototype.slice.call(svg.querySelectorAll("path"));
    var strokes = paths.map(function (path) {
      var size = path.getTotalLength();
      path.setAttribute("pathLength", "1");
      path.style.strokeDasharray = "1 1";
      path.style.strokeDashoffset = "1";
      path.style.visibility = "hidden";
      return { path: path, size: size };
    });
    fig.append(layer);
    fig.classList.add("is-drawing");

    function finish() {
      layer.remove();
      fig.classList.remove("is-drawing", "is-colored");
    }

    function set(stroke, t) {
      if (t <= 0) return;
      stroke.path.style.visibility = "";
      stroke.path.style.strokeDashoffset = String(1 - Math.min(t, 1));
    }

    return function start() {
      var pen = addPen(layer);
      var scale = layer.clientWidth / 1192;
      // Traço fino em qualquer tamanho de tela
      svg.style.strokeWidth = String((scale < 0.5 ? 0.6 : 1) / scale);
      // A caneta faz o casco e as linhas principais; os detalhes surgem junto, da popa para a proa
      var main = strokes.slice(1, 15);
      var rest = strokes.slice(15);
      var sum = main.reduce(function (all, stroke) { return all + stroke.size; }, 0);
      var tip = null;

      function hold(stroke, t, follow) {
        var q = stroke.path.getPointAtLength(stroke.size * t);
        // Suaviza os saltos entre um traço e outro
        tip = tip ? [tip[0] + (q.x - tip[0]) * follow, tip[1] + (q.y - tip[1]) * follow] : [q.x, q.y];
        pen.at(tip[0] * scale, tip[1] * scale, 40);
      }

      function active() {
        if (fig.classList.contains("is-active")) return true;
        finish(); // trocou de planta no meio do desenho
        return false;
      }

      play(2600, function (t) {
        if (!active()) return false;
        set(strokes[0], ease(t));
        hold(strokes[0], ease(t), 1);
      }, function () {
        play(3000, function (t) {
          if (!active()) return false;
          var done = t * sum;
          main.forEach(function (stroke) {
            var k = done / stroke.size;
            if (k > 0) {
              set(stroke, k);
              if (k <= 1 || t === 1) hold(stroke, Math.min(k, 1), 0.75);
            }
            done -= stroke.size;
          });
          rest.forEach(function (stroke, i) {
            set(stroke, (t - (i / rest.length) * 0.75) / 0.25);
          });
        }, function () {
          pen.leave();
          play(1500, function (t) {
            if (!active()) return false;
            fig.style.setProperty("--cor", ease(t).toFixed(4));
          }, function () {
            fig.classList.add("is-colored");
            window.setTimeout(finish, 950);
          });
        });
      });
    };
  }

  if (traced && canAnimate && window.fetch) {
    var loadPlan = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      loadPlan.disconnect();
      fetch(traced.dataset.traco)
        .then(function (response) {
          if (!response.ok) throw new Error(response.status);
          return response.text();
        })
        .then(function (text) {
          var svg = new DOMParser().parseFromString(text, "image/svg+xml").documentElement;
          // Se a planta já está à vista ou foi trocada, não esconde para desenhar
          if (svg.nodeName !== "svg" || !traced.classList.contains("is-active") || traced.getBoundingClientRect().top < window.innerHeight * 0.6) return;
          var start = drawPlan(traced, document.importNode(svg, true));
          var seen = new IntersectionObserver(function (list) {
            if (!list[0].isIntersecting) return;
            seen.disconnect();
            start();
          }, { threshold: 0.6 });
          seen.observe(traced);
        })
        .catch(function () {});
    }, { rootMargin: "1200px 0px" });
    loadPlan.observe(traced);
  }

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
