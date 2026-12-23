/* Schaefer Yachts — páginas de modelo: cards desenhados pela pena,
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

  /* ---------- Destaques: uma pena desenha cada card ----------
     Traça a moldura, risca a foto (que surge como esboço a tinta e ganha cor)
     e termina com um floreio embaixo do título. Roda uma vez por card.
     Sem JavaScript ou com movimento reduzido, os cards aparecem prontos. */
  var QUILL =
    '<svg class="feature__quill" viewBox="0 0 200 260" aria-hidden="true">' +
    '<defs><linearGradient id="pena-a" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#0a1638"/><stop offset=".55" stop-color="#234487"/><stop offset="1" stop-color="#8fb0e4"/></linearGradient>' +
    '<linearGradient id="pena-b" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#1b3470"/><stop offset=".6" stop-color="#4a74bd"/><stop offset="1" stop-color="#d4e3ff"/></linearGradient></defs>' +
    '<path fill="url(#pena-a)" d="M58 170C46 150 50 124 62 104l5 7c0-20 14-42 32-58l3 9c10-20 38-44 88-58-8 22-22 48-42 74C124 112 92 142 58 170Z"/>' +
    '<path fill="url(#pena-b)" d="M58 170C92 142 128 100 190 4c4 34-4 62-18 84l-9-1c-6 18-20 34-38 46l-7-5c-14 20-36 36-60 42Z"/>' +
    '<path fill="none" stroke="#fff" stroke-opacity=".28" stroke-width=".9" d="M72 156c-8-14-8-30-2-44M88 141c-6-18-2-38 10-56M106 122c-4-20 6-42 24-60M126 98c0-16 12-36 32-54M74 157c16 0 32-8 44-22M92 139c20-2 42-12 56-32M112 116c20-4 42-14 56-34M134 88c16-4 34-14 46-32"/>' +
    '<path fill="none" stroke="#f4ead2" stroke-width="2.4" stroke-linecap="round" d="M58 178C92 136 146 74 188 7"/>' +
    '<path fill="#b9a27a" d="M12 236C30 208 46 188 62 170l6 5C52 194 36 214 20 242Z"/><path fill="none" stroke="#f4ead2" stroke-width="1.4" d="M16 237C32 212 48 192 63 175"/>' +
    '<path fill="#c79a4b" d="M0 260c3-14 8-24 16-34l9 7c-6 11-14 20-25 27Z"/><path stroke="#5d4315" stroke-width="1" d="m3 256 13-18"/></svg>';
  var INK =
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="tinta" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%">' +
    '<feColorMatrix type="saturate" values="0" result="g"/><feGaussianBlur stdDeviation="3.5"/>' +
    '<feComponentTransfer result="n"><feFuncR type="table" tableValues="1 0"/><feFuncG type="table" tableValues="1 0"/><feFuncB type="table" tableValues="1 0"/><feFuncA type="linear" slope="0" intercept="1"/></feComponentTransfer>' +
    '<feBlend in="g" in2="n" mode="color-dodge"/>' +
    // Só os contornos ficam: escurece o traço e pinta de azul-marinho sobre papel
    '<feComponentTransfer><feFuncR type="table" tableValues=".04 .04 .1 .45 1"/><feFuncG type="table" tableValues=".09 .09 .16 .5 1"/><feFuncB type="table" tableValues=".22 .22 .32 .6 1"/></feComponentTransfer></filter></svg>';

  function svgEl(markup) {
    var box = document.createElement("div");
    box.innerHTML = markup;
    return box.firstChild;
  }

  function ease(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  // Ponto a uma fração do caminho feito de retas
  function along(points, p) {
    var total = 0;
    var i;
    var sizes = [];
    for (i = 1; i < points.length; i++) {
      sizes.push(Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
      total += sizes[i - 1];
    }
    var left = total * p;
    for (i = 0; i < sizes.length - 1 && left > sizes[i]; i++) left -= sizes[i];
    var k = sizes[i] ? Math.min(left / sizes[i], 1) : 0;
    return [points[i][0] + (points[i + 1][0] - points[i][0]) * k, points[i][1] + (points[i + 1][1] - points[i][1]) * k];
  }

  function drawFeature(card) {
    var media = card.querySelector(".feature__media");
    var photo = media && media.querySelector("img");
    var swash = card.querySelector(".feature__swash");
    var W = card.offsetWidth;
    var H = card.offsetHeight;
    var swashPath = swash.querySelector("path");
    var swashSize = swashPath.getTotalLength();
    var swashX = swash.getBoundingClientRect().left - card.getBoundingClientRect().left;
    var swashY = swash.getBoundingClientRect().top - card.getBoundingClientRect().top;

    // Moldura
    var frame = svgEl('<svg class="feature__frame" aria-hidden="true"><path pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" d="M.5 .5H' + (W - 0.5) + "V" + (H - 0.5) + 'H.5Z"/></svg>');
    var framePath = frame.firstChild;
    var frameLine = [[0, 0], [W, 0], [W, H], [0, H], [0, 0]];
    var quill = svgEl(QUILL);
    card.append(frame, quill);

    // Foto: esboço e papel por cima, e o vaivém da pena na diagonal
    var hatch = null;
    var ctx, sketch, paper, mw, mh, mx, my, brush;
    if (photo) {
      mw = media.offsetWidth;
      mh = media.offsetHeight;
      mx = media.offsetLeft;
      my = media.offsetTop;
      if (photo.complete && photo.naturalWidth) {
        sketch = new Image();
        sketch.alt = "";
        sketch.className = "feature__sketch";
        sketch.src = photo.currentSrc || photo.src;
        media.append(sketch);
      }
      paper = document.createElement("canvas");
      paper.className = "feature__paper";
      paper.width = mw;
      paper.height = mh;
      media.append(paper);
      ctx = paper.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, mw, mh);
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineCap = "round";

      var passes = 9;
      var step = (mw + mh) / passes;
      brush = step * 0.95;
      hatch = [];
      for (var i = 0; i <= passes; i++) {
        var d = i * step;
        var a = [Math.min(d, mw), Math.max(d - mw, 0)];
        var b = [Math.max(d - mh, 0), Math.min(d, mh)];
        if (i % 2) hatch.push(a, b);
        else hatch.push(b, a);
      }
    }
    // Cerdas do traço: linhas finas de larguras diferentes, para a borda ficar rabiscada
    var hairs = [];
    for (var h = 0; h < 26; h++) hairs.push([(h / 25 - 0.5) * brush, 1.5 + Math.random() * brush * 0.09, Math.random() * 0.02]);

    card.classList.remove("is-waiting");
    card.classList.add("is-drawing");

    var T_FRAME = 1300;
    var T_HOP = 260;
    var T_HATCH = hatch ? 2500 : 0;
    var T_SWASH = 700;
    var t1 = T_FRAME + T_HOP;
    var t2 = t1 + T_HATCH;
    var t3 = t2 + (hatch ? T_HOP : 0);
    var t4 = t3 + T_SWASH;
    var start = null;
    var last = 0;
    var tip = [0, 0];
    var tilt = 0;

    function scratch(from, to) {
      var n = Math.max(1, Math.ceil((to - from) * 160));
      hairs.forEach(function (hair) {
        ctx.lineWidth = hair[1];
        ctx.beginPath();
        for (var k = 0; k <= n; k++) {
          var q = along(hatch, Math.max(0, from + ((to - from) * k) / n - hair[2]));
          // Todos os riscos são na mesma diagonal, então o deslocamento é fixo
          var x = q[0] + hair[0] * 0.707;
          var y = q[1] + hair[0] * 0.707;
          if (k) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        }
        ctx.stroke();
      });
    }

    function hop(from, to, p) {
      var e = ease(p);
      return [from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e - Math.sin(p * Math.PI) * 36];
    }

    function swashAt(p) {
      var q = swashPath.getPointAtLength(swashSize * p);
      return [swashX + q.x, swashY + q.y];
    }

    function render(now) {
      if (start === null) start = now;
      var t = now - start;
      var next;
      var opacity = Math.min(t / 250, 1);

      framePath.style.strokeDashoffset = String(1 - ease(Math.min(t / T_FRAME, 1)));

      var firstHatch = hatch ? [mx + hatch[0][0], my + hatch[0][1]] : swashAt(0);
      if (t < T_FRAME) {
        next = along(frameLine, ease(t / T_FRAME));
      } else if (t < t1) {
        next = hop([0, 0], firstHatch, (t - T_FRAME) / T_HOP);
      } else if (t < t2) {
        var p = (t - t1) / T_HATCH;
        next = along(hatch, p);
        next = [mx + next[0], my + next[1]];
      } else if (t < t3) {
        var end = hatch[hatch.length - 1];
        next = hop([mx + end[0], my + end[1]], swashAt(0), (t - t2) / T_HOP);
      } else {
        next = swashAt(ease(Math.min((t - t3) / T_SWASH, 1)));
        if (t > t4) {
          var out = Math.min((t - t4) / 600, 1);
          next = [next[0] + out * 46, next[1] - out * 60];
          opacity = 1 - out;
          frame.style.opacity = String(1 - out * 0.66);
        }
      }

      if (hatch && t >= t1 && last < 1) {
        var to = Math.min((t - t1) / T_HATCH, 1);
        scratch(last, to);
        last = to;
      }
      if (hatch) {
        // A cor chega enquanto a pena termina; o papel que sobrar some junto
        var color = Math.min(Math.max((t - t1 - T_HATCH * 0.55) / 1500, 0), 1);
        if (sketch) sketch.style.opacity = String(1 - ease(color));
        paper.style.opacity = String(1 - Math.min(Math.max((t - t2) / 500, 0), 1));
      }
      if (t >= t3) {
        swashPath.style.visibility = "";
        swashPath.style.strokeDashoffset = String(1 - ease(Math.min((t - t3) / T_SWASH, 1)));
      }

      // Inclina de leve para o lado do movimento, como a mão de quem escreve
      tilt += (Math.max(-9, Math.min(9, (next[0] - tip[0]) * 0.5)) - tilt) * 0.12;
      tip = next;
      var qh = quill.clientHeight;
      quill.style.transformOrigin = "0 " + qh + "px";
      quill.style.transform = "translate(" + tip[0] + "px," + (tip[1] - qh) + "px) rotate(" + tilt + "deg)";
      quill.style.opacity = String(opacity);

      if (t < t4 + 700) {
        window.requestAnimationFrame(render);
        return;
      }
      quill.remove();
      frame.remove();
      if (sketch) sketch.remove();
      if (paper) paper.remove();
      card.classList.remove("is-drawing");
      card.classList.add("is-drawn");
    }
    window.requestAnimationFrame(render);
  }

  var features = document.querySelectorAll(".feature");
  if (features.length) {
    var animate = "IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    features.forEach(function (card) {
      var title = card.querySelector(".title");
      if (!title) return;
      title.insertAdjacentHTML("afterend", '<svg class="feature__swash" viewBox="0 0 150 22" aria-hidden="true"><path pathLength="1" stroke-dasharray="1 1" d="M2 13C26 3 50 4 70 11s36 9 48 1c8-6 2-12-5-8-8 5 2 15 34 7"/></svg>');
      if (!animate) return;
      Array.prototype.forEach.call(card.querySelectorAll(".feature__text > :not(.feature__swash)"), function (el, i) {
        el.style.setProperty("--n", i);
      });
      card.querySelector(".feature__swash path").style.strokeDashoffset = "1";
      // Escondido até a pena chegar: a ponta redonda do traço deixaria um pontinho
      card.querySelector(".feature__swash path").style.visibility = "hidden";
      card.classList.add("is-waiting");
    });

    if (animate) {
      document.body.append(svgEl(INK));
      var nextStart = 0;
      var featureObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            var card = entry.target;
            featureObserver.unobserve(card);
            // Dois cards na tela: a segunda pena começa um pouco depois
            var wait = Math.max(0, nextStart - performance.now());
            nextStart = performance.now() + wait + 1100;
            var photo = card.querySelector(".feature__media img");
            var begun = false;
            var begin = function () {
              if (begun) return;
              begun = true;
              drawFeature(card);
            };
            window.setTimeout(function () {
              if (!photo || photo.complete) return begin();
              photo.addEventListener("load", begin);
              photo.addEventListener("error", begin);
              window.setTimeout(begin, 2000);
            }, wait);
          });
        },
        { rootMargin: "0px 0px -22% 0px", threshold: 0.12 }
      );
      features.forEach(function (card) {
        if (card.classList.contains("is-waiting")) featureObserver.observe(card);
      });
    }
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
