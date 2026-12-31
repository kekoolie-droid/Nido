// Cupones pegados a cada producto, como hace precioreal con la oferta que los lleva.
// Se leen de /cupones (lo que se apunte allí sale solo). Aquí solo están las condiciones de cada código.
const CUP = new Map();
const REGLA = {
  AWFAV10: { extra: " en perfumes de autor" }, "8%EBIKE": { solo: /bicicleta|e-?bike/i }, "15%GT2": { solo: /\bGT2\b/i }, "40GT2": { solo: /\bGT2\b/i }, "15%S4": { solo: /\bS4\b/i },
  ELIGE50: { solo: /^(?=.*compromiso)(?=.*diamante)/i }, ATLAS15: { solo: /\bATLAS\b/i }, ER10TH: { solo: /12,8 ?V.*100 ?Ah/i }, JVCG: { solo: /24 ?V.*314 ?Ah/i },
  CL10: { extra: " para nuevos clientes" }, CT3WELCOME: { extra: " de bienvenida" }, original10: { extra: " en la primera compra" },
  DEALUP35: { rebaja: true, extra: " extra", hasta: "2026-12-31T14:31:00+01:00" },
  MH8H25ES: { no: true }, IMPACT2026: { no: true }, GPXM20: { no: true }, "AWTOP-8": { no: true }
};
// La tienda de un enlace: el número de anunciante y, si no, el dominio.
function claveT(u) {
  u = String(u || "");
  let m = /awin1\.com\S*?[?&](?:awinmid|m)=(\d+)/.exec(u); if (m) return "aw" + m[1];
  m = /tradedoubler\.com\/click\?\S*?p[=(](\d+)/.exec(u); if (m) return "td" + m[1];
  try { return new URL(u).hostname.replace(/^www\./, "") } catch (e) { return "" }
}
const euros = t => +String(t).replace(/\./g, "").replace(",", ".");
function leeCupones(texto) {
  CUP.clear();
  if (!texto) return;
  const hoy = new Date().toISOString().slice(0, 10), doc = new DOMParser().parseFromString(texto, "text/html");
  doc.querySelectorAll("section").forEach(s => {
    const go = s.querySelector("article.k a[href]"), h = s.querySelector("h2");
    if (!go || !h) return;
    const lista = [];
    s.querySelectorAll("article.k").forEach(k => {
      if (!(k.dataset.fin >= hoy) && k.dataset.fin) return;
      const tit = (k.querySelector("b") || {}).textContent || "", p = k.querySelector("p"), todo = tit + " " + (p ? p.textContent : "");
      const nota = (k.querySelector("small") || {}).textContent || "", base = { tit, nota, p, tienda: h.textContent, go: (k.querySelector("a[href]") || go).getAttribute("href") };
      const minimo = /(?:a partir de|pedidos de|desde)\s*([\d.,]+)\s*€/i.exec(tit), num = /(\d+(?:,\d+)?)\s?([%€])/.exec(tit);
      // Códigos por marca (p. ej. «Puma: PUMA5»): cada uno solo en los productos de su marca.
      if (/por marca/i.test(tit) && num) {
        k.querySelectorAll("code").forEach(c => {
          const marca = ((c.previousSibling || {}).textContent || "").replace(/^[\s.·,;]+|[\s:]+$/g, "").split(/[.·,;]\s*/).pop();
          if (marca) lista.push({ ...base, code: c.textContent.trim(), marca: marca.toLowerCase(), pct: euros(num[1]), min: 0 });
        });
        return;
      }
      const bot = k.querySelector("[data-c]");
      if (!bot) { if (/^envío gratis/i.test(tit) && minimo) lista.push({ ...base, envio: true, min: euros(minimo[1]) }); return }
      const code = bot.dataset.c, r = REGLA[code];
      // Un código nuevo sin condiciones apuntadas solo se pega si dice claramente que vale para toda la tienda.
      if (!r && !/en todo|toda la web|toda la colecci[oó]n|tienda online|€ de descuento/i.test(todo) && !/^\d+\s?% de descuento$/i.test(tit.trim())) return;
      if (!num || (r && r.no) || (r && r.hasta && Date.now() > Date.parse(r.hasta))) return;
      lista.push({ ...base, code, ...(num[2] === "%" ? { pct: euros(num[1]) } : { eur: euros(num[1]) }), min: minimo ? euros(minimo[1]) : 0, ...(r || {}) });
    });
    if (lista.length) CUP.set(claveT(go.getAttribute("href")), lista);
  });
}
// El cupón que más ahorra en este producto, entre los que de verdad le valen.
function mejorCupon(x) {
  const l = CUP.get(claveT(x.l));
  if (!l) return null;
  const vale = l.filter(c => +x.p >= c.min && (!c.solo || c.solo.test(x.n)) && (!c.marca || String(x.b || "").toLowerCase() === c.marca) && (!c.rebaja || x.o));
  const ahorro = c => c.envio ? 0 : c.pct ? x.p * c.pct / 100 : c.eur;
  return vale.sort((a, b) => ahorro(b) - ahorro(a))[0] || null;
}
const rotulo = c => c.envio ? "Envío gratis desde " + c.min + " €" : "Cupón −" + (c.pct ? String(c.pct).replace(".", ",") + " %" : c.eur + " €") + (c.extra || "") + (c.marca ? " extra" : "");
function copia(b, code) {
  const vuelve = b.innerHTML, ok = () => { b.textContent = "¡Copiado!"; setTimeout(() => b.innerHTML = vuelve, 1800) };
  if (navigator.clipboard) navigator.clipboard.writeText(code).then(ok, () => { b.textContent = code }); else b.textContent = code;
}
// La etiqueta del cupón en la tarjeta: se toca y copia el código.
function etiqueta(x) {
  const c = mejorCupon(x);
  if (!c) return null;
  if (c.envio) return el("span", "cpn sin", rotulo(c));
  const b = el("button", "cpn"); b.type = "button";
  b.append(el("span", "", rotulo(c)), el("code", "", c.code));
  b.title = c.tit + ". " + c.nota; b.setAttribute("aria-label", rotulo(c) + ": copiar el código " + c.code);
  b.onclick = e => { e.preventDefault(); e.stopPropagation(); copia(b, c.code) };
  return b;
}
// En la vista rápida, además, las condiciones tal como están en /cupones.
function ficha_cupon(x) {
  const c = mejorCupon(x), e = etiqueta(x);
  if (!e) return null;
  const d = el("div", "cpn-f"), resto = c.p ? [...c.p.childNodes].filter(n => n.nodeType === 3).pop() : null;
  const t = resto ? resto.textContent.replace(/^[\s.]+/, "").trim() : "";
  d.append(e, el("small", "", c.tit));
  if (t.length > 3 && !c.marca && !/^código$/i.test(t)) d.append(el("small", "", t));
  d.append(el("small", "", c.nota.replace(" Condiciones en la tienda.", "")), el("small", "", "Condiciones en la tienda."));
  return d;
}
