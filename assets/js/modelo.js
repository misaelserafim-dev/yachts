/* Schaefer Yachts — páginas de modelo: troca das plantas e foto ampliada.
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
