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
  // Sugerencias del buscador: categorías y productos que venden varias tiendas. Se descargan al empezar a escribir.
  const llano = t => " " + String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const U = p => en ? "/en" + p : p, baja = u => fetch(u).then(r => r.ok ? r.json() : null).catch(() => null);
  let datos = null, turno = 0;
  const carga = () => datos || (datos = Promise.all([baja("/datos/resumen.json"), baja("/datos/m-lista.json")]));
  const quita = () => document.querySelectorAll(".sug").forEach(u => u.remove());
  document.addEventListener("input", async e => {
    const i = e.target; if (!i.matches || !i.matches("form.bq input")) return;
    const q = llano(i.value).trim(), yo = ++turno; if (q.length < 2) return quita();
    const [R, ML] = await carga(); if (yo !== turno) return;
    const ws = q.split(" "), casa = t => { const l = llano(t); return ws.every(w => l.includes(" " + w)) }, L = [];
    if (R) R.cats.forEach(c => {
      if (casa(c.es + " " + c.en)) L.push([en ? c.en : c.es, U("/ofertas-" + c.id), en ? "Category" : "Categoría"]);
      c.sub.forEach(x => { if (casa(x.es + " " + x.en)) L.push([en ? x.en : x.es, U("/ofertas-" + c.id) + "?sub=" + x.id, en ? c.en : c.es]) });
    });
    L.splice(4);
    if (ML) for (let k = 0, n = 0; k < ML.items.length && n < 6; k++) {
      const [nom, marca, ci, ch, , p, , tis, id] = ML.items[k]; if (!casa(nom + " " + marca)) continue; n++;
      const eur = (p / 100).toFixed(2);
      L.push([nom, U("/p/" + ML.c[ci] + "/m" + ch + "/" + id + "/" + llano(nom).trim().replace(/ /g, "-").slice(0, 70)), (en ? "from €" + eur + " · " + tis.length + " shops" : "desde " + eur.replace(".", ",") + " € · " + tis.length + " tiendas")]);
    }
    quita(); if (!L.length) return;
    const ul = document.createElement("ul"); ul.className = "sug";
    L.forEach(([t, u, d]) => { const li = document.createElement("li"), a = document.createElement("a"), s = document.createElement("small"); a.href = u; a.textContent = t; s.textContent = d; a.append(s); li.append(a); ul.append(li) });
    i.form.append(ul);
  });
  document.addEventListener("click", e => { if (!e.target.closest("form.bq")) quita() });
  document.addEventListener("keydown", e => { if (e.key === "Escape") quita() });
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
