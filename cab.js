// Cabecera y pie comunes: idioma, guardados, buscador, «descargar la app» y rebajas de temporada.
(() => {
  const en = document.documentElement.lang === "en", $ = s => document.querySelector(s);
  if (en) document.querySelectorAll("form.bq").forEach(f => f.setAttribute("action", "/en/"));
  if (en) document.querySelectorAll("[data-en]").forEach(e => { if (e.tagName === "INPUT") e.placeholder = e.dataset.en; else e.textContent = e.dataset.en });
  const base = location.pathname.replace(/^\/en(?=\/|$)/, "") || "/";
  document.querySelectorAll(".top nav a").forEach(a => { const h = a.getAttribute("href").replace(/^\/en/, ""); if (h === base || (h === "/categorias" && base.startsWith("/ofertas-"))) a.setAttribute("aria-current", "page") });
  try { const n = JSON.parse(localStorage.getItem("ubp_guardados") || "[]").length, b = $("#mg b"); if (b && n) { b.textContent = n; b.hidden = false } } catch (e) { }
  document.addEventListener("submit", e => {
    if (!e.target.classList.contains("bq")) return;
    const i = e.target.querySelector("input"), q = i.value.trim();
    if (!q) { e.preventDefault(); i.focus() } else if (q.toLowerCase() === "nocontar") { e.preventDefault(); location.href = "/?nocontar" }
  });
  const m = new Date().getUTCMonth();
  if (m !== 11 && m !== 0) document.querySelectorAll(".rb").forEach(a => a.remove());
  // La web se puede instalar como aplicación; no hay nada en tiendas ni cuentas.
  const b = $("#app"), t = $("#appm");
  if (!b) return;
  if (matchMedia("(display-mode: standalone)").matches || navigator.standalone === true) { b.hidden = true; return }
  let aviso = null;
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); aviso = e; t.hidden = true });
  addEventListener("appinstalled", () => { b.hidden = true });
  b.onclick = async () => {
    if (aviso) { const e = aviso; aviso = null; e.prompt(); const r = await e.userChoice.catch(() => null); if (r && r.outcome === "accepted") b.hidden = true; return }
    const u = navigator.userAgent, dentro = /Pinterest|Instagram|FBAN|FBAV|FB_IAB|Line\/|TikTok|musical_ly|BytedanceWebview|Snapchat|Twitter|; wv\)/.test(u),
      iOS = /iPhone|iPad|iPod/.test(u) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    t.textContent = dentro ? "Estás viendo la web dentro de otra app. Toca el menú (⋮ o …), elige «Abrir en el navegador» y pulsa allí «Descargar la app»." : iOS ? "En iPhone o iPad: pulsa Compartir (a veces está dentro del botón «…»), elige «Añadir a pantalla de inicio» y pulsa «Añadir». Si no te sale, abre la web en Safari." : "Toca el menú del navegador (⋮) y elige «Instalar app» o «Añadir a pantalla de inicio».";
    t.hidden = false;
  };
})();
