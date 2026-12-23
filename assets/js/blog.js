/* Schaefer Yachts — blog: filtro por categoria e botão de copiar o link */
(function () {
  "use strict";

  function initFilter() {
    var box = document.querySelector("[data-filtro]");
    if (!box) return;
    var buttons = box.querySelectorAll("button");
    var posts = document.querySelectorAll("[data-categorias]");
    var status = document.querySelector("[data-filtro-msg]");

    box.addEventListener("click", function (event) {
      var button = event.target.closest("button");
      if (!button) return;
      var category = button.value;
      var shown = 0;
      buttons.forEach(function (b) {
        b.setAttribute("aria-pressed", String(b === button));
      });
      posts.forEach(function (post) {
        var match = !category || post.dataset.categorias.split(",").indexOf(category) > -1;
        post.hidden = !match;
        if (match) {
          shown++;
          post.classList.add("is-visible");
        }
      });
      status.textContent = shown + (shown === 1 ? " matéria" : " matérias");
    });
  }

  function initShare() {
    var url = window.location.href.split("#")[0];
    document.querySelectorAll("[data-share]").forEach(function (link) {
      link.href = link.dataset.share + encodeURIComponent(url);
    });

    var copy = document.querySelector("[data-copiar]");
    var msg = document.querySelector("[data-copiar-msg]");
    if (!copy) return;
    copy.addEventListener("click", function () {
      var done = navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject();
      done.then(
        function () { msg.textContent = "Link copiado"; },
        function () { msg.textContent = "Copie o endereço na barra do navegador"; }
      );
      window.setTimeout(function () { msg.textContent = ""; }, 4000);
    });
  }

  initFilter();
  initShare();
})();
