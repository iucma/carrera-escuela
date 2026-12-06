(function () {
  "use strict";

  /* ---------- 1. AÑO AUTOMÁTICO EN EL PIE ---------- */
  document.getElementById("year").textContent = new Date().getFullYear();

  /* ---------- 2. MENÚ MÓVIL ----------
     Abre/cierra el menú y avisa a lectores de pantalla (aria-expanded). */
  var menuBtn = document.getElementById("menuBtn");
  var nav = document.getElementById("nav");
  menuBtn.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  // Al tocar un enlace del menú, se cierra
  nav.addEventListener("click", function (e) {
    if (e.target.tagName === "A") {
      nav.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
    }
  });

  /* ---------- 3. TEMA CLARO / OSCURO ----------
     Sin elección previa se respeta el tema del dispositivo.
     Al pulsar "Tema" se guarda la elección en el navegador (localStorage). */
  var root = document.documentElement;
  try {
    var saved = localStorage.getItem("iucma-theme");
    if (saved) root.setAttribute("data-theme", saved);
  } catch (err) {}
  document.getElementById("themeBtn").addEventListener("click", function () {
    var isDark = root.getAttribute("data-theme") === "dark" ||
      (!root.getAttribute("data-theme") && window.matchMedia("(prefers-color-scheme: dark)").matches);
    var next = isDark ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("iucma-theme", next); } catch (err) {}
  });

  /* ---------- 4. AVISOS: CARRUSEL ----------
     Lee data/noticias.json (lo edita la dirección desde /admin).
     - Solo cuenta los avisos con "publicada" activada.
     - Usa los 5 más recientes y muestra 3 a la vez (1 en móvil), avanzando de uno en uno.
     Ajustes rápidos: */
  var MAX_AVISOS = 5;      // cuántos avisos entran al carrusel
  var INTERVALO  = 7000;   // milisegundos entre cambios (7000 = 7 s)

  var track = document.getElementById("track");
  var ctrl = document.getElementById("ctrl");
  var dots = document.getElementById("dots");
  var items = [], start = 0, timer = null, paused = false;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var wide = window.matchMedia("(min-width: 48rem)");

  function perView() { return Math.min(wide.matches ? 3 : 1, items.length); }

  // "2026-11-29" -> "29 de noviembre de 2026"
  function fecha(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || "");
    if (!m) return s || "";
    return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]))
      .toLocaleDateString("es-MX", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;   // textContent: seguro, no interpreta HTML
    return e;
  }

  // Ventana emergente con el aviso completo
  var dlg = document.getElementById("newsDialog");
  function abrir(n) {
    var img = document.getElementById("dlgImg");
    img.hidden = !n.imagen;
    if (n.imagen) { img.src = n.imagen; img.alt = n.titulo; }
    document.getElementById("dlgDate").textContent = fecha(n.fecha);
    document.getElementById("dlgTitle").textContent = n.titulo;
    document.getElementById("dlgText").textContent = n.texto || "";
    dlg.showModal();
  }
  document.getElementById("dlgClose").addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });

  function render(animar) {
    track.textContent = "";
    var v = perView();
    track.style.setProperty("--n", v);
    for (var k = 0; k < v; k++) {
      (function (n) {
        var card = el("article", "news-card");
        var img = el("img", "thumb" + (n.imagen ? "" : " ph"));
        img.src = n.imagen || "img/logo.png"; img.alt = n.imagen ? n.titulo : ""; img.loading = "lazy";
        var body = el("div", "news-body");
        body.appendChild(el("p", "news-date", fecha(n.fecha)));
        body.appendChild(el("h3", null, n.titulo));
        body.appendChild(el("p", "excerpt", n.texto || ""));
        var more = el("button", "more", "Leer más");
        more.type = "button";
        more.addEventListener("click", function () { abrir(n); });
        body.appendChild(more);
        card.appendChild(img); card.appendChild(body);
        track.appendChild(card);
      })(items[(start + k) % items.length]);
    }
    Array.prototype.forEach.call(dots.children, function (d, i) {
      d.setAttribute("aria-current", String(i === start));
    });
    if (animar && !reduce) { track.classList.remove("fade"); void track.offsetWidth; track.classList.add("fade"); }
  }
  function ir(i, animar) { start = (i + items.length) % items.length; render(animar !== false); }
  function play() {
    stop();
    if (!reduce && !paused && items.length > perView()) timer = setInterval(function () { ir(start + 1); }, INTERVALO);
  }
  function stop() { clearInterval(timer); timer = null; }

  function iniciar() {
    if (!items.length) { track.appendChild(el("p", "empty", "Por el momento no hay avisos publicados.")); track.style.setProperty("--n", 1); return; }
    items.forEach(function (_, i) {
      var d = el("button", "dot"); d.type = "button"; d.setAttribute("aria-label", "Ir al aviso " + (i + 1));
      d.addEventListener("click", function () { ir(i); play(); });
      dots.appendChild(d);
    });
    render(false);
    if (items.length > perView()) {
      ctrl.hidden = false;
      document.getElementById("prev").addEventListener("click", function () { ir(start - 1); play(); });
      document.getElementById("next").addEventListener("click", function () { ir(start + 1); play(); });
      var pb = document.getElementById("pause");
      pb.addEventListener("click", function () {
        paused = !paused; pb.setAttribute("aria-pressed", String(paused));
        pb.textContent = paused ? "Reanudar" : "Pausar"; play();
      });
      var box = document.getElementById("carousel");   // pausa al pasar el cursor o enfocar con teclado
      box.addEventListener("mouseenter", stop); box.addEventListener("mouseleave", play);
      box.addEventListener("focusin", stop);    box.addEventListener("focusout", play);
      wide.addEventListener("change", function () { render(false); play(); });
      play();
    }
  }

  fetch("data/noticias.json")
    .then(function (r) { return r.json(); })
    .then(function (data) {
      items = (data.noticias || [])
        .filter(function (n) { return n.publicada !== false && n.titulo; })
        .sort(function (a, b) { return String(b.fecha).localeCompare(String(a.fecha)); })  // más recientes primero
        .slice(0, MAX_AVISOS);
      iniciar();
    })
    .catch(function () {
      track.appendChild(el("p", "empty", "No se pudieron cargar los avisos. Abre el sitio con Live Server o desde el hosting (no con doble clic)."));
    });

  /* ---------- 5. FORMULARIO DE CONTACTO ----------
     Valida los campos y abre WhatsApp con el mensaje ya escrito.
     Para cambiar el número: edita WHATSAPP (lada país 52 + número, sin espacios).
     Si prefieres correo, se puede cambiar a mailto o a un servicio como Formspree. */
  var WHATSAPP = "529681255163";
  var form = document.getElementById("contactForm");
  var msg = document.getElementById("formMsg");

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var ok = true;
    ["nombre", "mensaje"].forEach(function (id) {
      var f = form.elements[id];
      var valid = f.value.trim() !== "";
      f.classList.toggle("invalid", !valid);
      if (!valid) ok = false;
    });
    msg.className = "form-msg";
    if (!ok) {
      msg.textContent = "Escribe tu nombre y tu mensaje.";
      return;
    }
    var texto = "Hola, soy " + form.nombre.value.trim() +
      ". Me interesa: " + form.interes.value + ".\n" + form.mensaje.value.trim();
    window.open("https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(texto), "_blank", "noopener");
    msg.className = "form-msg ok";
    msg.textContent = "Se abrió WhatsApp con tu mensaje.";
    form.reset();
  });
})();
