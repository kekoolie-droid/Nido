// Un Buen Precio: todas las páginas de productos. Una plantilla y una vista por dirección.
"use strict";
const EN = document.documentElement.lang === "en", T = (es, en) => EN ? en : es, U = p => EN ? "/en" + p : p;
const RUTA = location.pathname.replace(/^\/en(?=\/|$)/, "").replace(/\.html$/, "") || "/";
const Q = new URLSearchParams(location.search);
const num = n => n.toLocaleString(EN ? "en-GB" : "es-ES", { useGrouping: "always" });
const eur = v => { const s = (+v).toFixed(2); return EN ? "€" + s : s.replace(".", ",") + " €" };
const pc = x => x.o ? Math.round((1 - x.p / x.o) * 100) : 0;
const el = (n, cl, t) => { const e = document.createElement(n); if (cl) e.className = cl; if (t != null) e.textContent = t; return e };
const link = (cl, href, t) => { const a = el("a", cl, t); a.href = href; return a };
// las categorías avanzan solas y en bucle (Keko, 31-12); se paran con el ratón encima, al tocarlas o con el teclado
function carrusel(t) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const n = t.children.length;
  [...t.children].forEach(a => { const b = a.cloneNode(true); b.setAttribute("aria-hidden", "true"); b.tabIndex = -1; t.append(b) });
  t.classList.add("gira");
  let x = 0, quieto = false, espera = 0, antes = performance.now();
  ["pointerenter", "touchstart", "focusin"].forEach(e => t.addEventListener(e, () => quieto = true, { passive: true }));
  ["pointerleave", "touchend", "touchcancel", "focusout"].forEach(e => t.addEventListener(e, () => quieto = false, { passive: true }));
  const paso = ahora => {
    if (!t.isConnected) return;
    const dt = Math.max(0, Math.min(ahora - antes, 50)), vuelta = t.children[n].offsetLeft - t.children[0].offsetLeft; antes = ahora;
    if (Math.abs(t.scrollLeft - x) > 2) { x = t.scrollLeft; espera = ahora + 1500 }  // lo ha movido la persona
    else if (!quieto && ahora > espera && vuelta > 0) { x = (x + dt * .035) % vuelta; t.scrollLeft = x }
    requestAnimationFrame(paso);
  };
  requestAnimationFrame(t0 => { antes = t0; requestAnimationFrame(paso) });
}
const afil = (cl, href, t) => { const a = link(cl, href, t); a.target = "_blank"; a.rel = "sponsored noopener"; return a };
const llano = t => " " + String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const slug = t => llano(t).trim().replace(/ /g, "-");
const huella = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return (h >>> 0).toString(36) };
const json = u => fetch(u).then(r => r.ok ? r.json() : null).catch(() => null);
const una = f => { let p; return () => p || (p = f()) };
const vigente = d => d && !(Date.now() - new Date(d.fecha) > 7 * 864e5);
const fecha = f => f.split("-").reverse().join("/");
const $v = document.getElementById("v"), $h = document.getElementById("h1"), $s = document.getElementById("sub"), $m = document.getElementById("migas");

const ICO = { "zapatillas": "M3 17h18v-3c-4 0-6-1-8-4l-3 2-2-4-5 2z", "ropa-deportiva": "M8 4l4 2 4-2 5 4-3 3-2-1v10H8V10l-2 1-3-3z", "moda-urbana": "M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2", "running": "M13 5h.01M7 21l3-6 3 2v4M10 15l1-6-4 2v3M11 9l3 3h4", "joyeria": "M6 3h12l3 6-9 12L3 9zM3 9h18", "perfumes": "M9 3h6M10 3v4M14 3v4M7 10a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3v11H7z", "belleza-y-hogar": "M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z", "salud": "M12 20s-8-5-8-11a4 4 0 0 1 8-2 4 4 0 0 1 8 2c0 6-8 11-8 11z", "movilidad-electrica": "M13 2L4 14h7l-1 8 9-12h-7z", "electronica": "M4 5h16v11H4zM9 20h6M12 16v4", "gaming": "M7 8h10a4 4 0 0 1 4 4l-1 6a2 2 0 0 1-4 0l-1-2H9l-1 2a2 2 0 0 1-4 0l-1-6a4 4 0 0 1 4-4zM8 11v3M6.5 12.5h3", "electrodomesticos": "M6 3h12v18H6zM6 9h12M9 6h.01M12 15a3 3 0 1 0 .01 0", "muebles-y-hogar": "M4 12V8h16v4M3 12h18v5H3zM5 17v3M19 17v3", "juguetes-y-bebe": "M12 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM6 21a6 6 0 0 1 12 0z", "mascotas": "M7 11a2 2 0 1 1 .01 0M17 11a2 2 0 1 1 .01 0M10 7a2 2 0 1 1 .01 0M14 7a2 2 0 1 1 .01 0M12 12c-3 0-5 3-5 5s2 3 5 2c3 1 5 0 5-2s-2-5-5-5z", "gourmet": "M7 3v8a2 2 0 0 0 4 0V3M9 3v18M17 3c-2 2-3 5-3 9h3zM17 12v9", "neumaticos": "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM12 8a4 4 0 1 0 .01 0M12 3v5M12 16v5M3 12h5M16 12h5", "otros": "M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8" };
const AMZ = { "zapatillas": "zapatillas", "ropa-deportiva": "ropa deportiva", "moda-urbana": "ropa urbana", "running": "running", "joyeria": "joyería", "perfumes": "perfumes", "belleza-y-hogar": "cosmética y cuidado personal", "salud": "glucómetro y tiras reactivas", "movilidad-electrica": "patinete eléctrico", "electronica": "electrónica", "gaming": "gaming", "electrodomesticos": "pequeño electrodoméstico", "muebles-y-hogar": "muebles de hogar", "juguetes-y-bebe": "juguetes y bebé", "mascotas": "accesorios para mascotas", "gourmet": "té gourmet", "neumaticos": "neumáticos de coche" };
// Categoría de un artículo que no la trae (catálogos de la raíz): la misma regla que _normas/indexa.py.
const CAT = { Sinocare: "Salud", isinwheel: "Movilidad eléctrica", Omara: "Joyería" };
for (const m of "Reebok Nike Skechers Adidas Puma Mizuno Hummel Joma Trespass Acerbis Peak_Mountain".split(" ")) CAT[m.replace("_", " ")] = "d";

/* Datos */
const resumen = una(() => json("/datos/resumen.json"));
let CMP = null, PRE = null; const POR = new Map();
const extras = una(() => Promise.all([json("/comparar.json"), json("/precios.json"), fetch("/cupones").then(r => r.ok ? r.text() : "").catch(() => "")]).then(([d, p, cup]) => {
  leeCupones(cup);
  if (vigente(d)) { CMP = d; d.items.forEach(it => it.o.forEach(o => POR.set(o.l, it))) }
  if (vigente(p)) PRE = p;
}));
const archivo = (cs, ref) => /^m/.test(ref) ? "/datos/m-" + cs + "-" + ref.slice(1) + ".json" : /^c/.test(ref) ? "/catalogo" + (ref === "c1" ? "" : "2") + ".json" : /^o/.test(ref) ? "/ofertas" + (ref === "o1" ? "" : ref.slice(1)) + ".json" : "/datos/" + cs + "-" + ref + ".json";
const CACHE = new Map();
const trozo = u => CACHE.get(u) || CACHE.set(u, json(u).then(d => { if (!d) CACHE.delete(u); return d || { items: [] } })).get(u);
// Productos que venden varias tiendas: van en datos/m-* como listas cortas [nombre, marca, foto, precio, antes, tiendas, EAN, enlace, diferencia, tienda más barata].
const enlace = c => { if (c.startsWith("http")) return c; const [m, i] = c.split("."); return "https://www.awin1.com/pclick.php?p=" + i + "&a=3203207&m=" + m };
function deModelo(a, d, cs, ref) {
  const [n, b, i, p, o, tis, id, cod, dif, tm, ev] = a;
  return { n, b, i, l: enlace(cod), p: p / 100, o: o ? o / 100 : undefined, t: d.t[tm], ts: tis.map(j => d.t[j]), k: tis.length, id, dif: dif[0] / 100, cat: d.cat, c: cs, r: ref, ev };
}
const ident = y => Array.isArray(y) ? y[6] : huella(y.l);
// Un artículo tal como viene en los catálogos → con tienda, marca, categoría y dónde está.
function prepara(x, d, cs, ref) {
  if (Array.isArray(x)) return deModelo(x, d, cs, ref);
  const lista = (d.tienda || "cada tienda"), t = x.t || (lista.includes(",") || lista === "cada tienda" ? x.b : lista);
  let cat = x.cat;
  if (!cs) { cat = cat || CAT[x.b] || CAT[t] || "Otros"; if (cat === "d") cat = /zapatilla|sneaker|\bbotas?\b/i.test(x.n) ? "Zapatillas" : "Ropa deportiva" }
  return { ...x, t, b: x.b || t, cat: cat || x.cat, c: cs || slug(cat), r: ref };
}

/* Piezas comunes */
const serie = l => { const s = PRE && PRE.p[huella(l)]; return s ? s.map((p, i) => [i, p, PRE.dias[i]]).filter(v => v[1] != null) : [] };
function dicho(x, sinHistorial) {
  const s = sinHistorial ? [] : serie(x.l);
  if (s.length > 1) {
    const hoy = s[s.length - 1][1], ayer = s[s.length - 2][1], ps = s.map(v => v[1]);
    if (hoy < ayer - .005) return T("↘ Ha bajado ", "↘ Down ") + eur(ayer - hoy);
    if (s.length >= 7 && hoy <= Math.min(...ps) + .005 && Math.max(...ps) > hoy + .005) return T("↘ Mínimo en " + s.length + " días", "↘ " + s.length + "-day low");
  }
  if (x.k > 1 && x.dif >= .5) return T("Hasta " + eur(x.dif) + " menos según la tienda", "Up to " + eur(x.dif) + " less depending on the shop");
  return x.o ? T("Ahorras ", "You save ") + eur(x.o - x.p) : "";
}
// Días en que hemos visto el precio, como [número de día, precio, fecha]. «ev» lo pone la actualización diaria en cada producto.
const diaDe = n => new Date(Date.UTC(2026, 11, 1) + n * 864e5).toISOString().slice(0, 10);
function visto(x, hoy) {
  const e = x.ev;
  if (e === undefined) { const s = serie(x.l); return s.length > 1 ? s : PRE && PRE.p[huella(x.l)] ? [] : null }
  if (!e) return [];
  const s = typeof e === "number" ? [[e, +x.p]] : e.filter((v, i) => !(i % 2)).map((d, i) => [d, e[2 * i + 1] / 100]);
  const out = s.map(([d, p]) => [d - s[0][0], p, diaDe(d)]);
  const n = hoy ? Math.round((new Date(hoy) - new Date(out[0][2])) / 864e5) : 0;
  if (n > out[out.length - 1][0]) out.push([n, out[out.length - 1][1], hoy]);
  return out;
}
// La evolución en pequeño de una tarjeta: dibujo y cifra. Sin historial no se dibuja ninguna línea.
function evolucion(x) {
  const s = visto(x);
  if (!s) return null;
  const e = el("span", "ev");
  if (!s.length) { e.textContent = T("Sin historial todavía", "No price history yet"); return e }
  const antes = s[0][1], hoy = x.ev === undefined ? s[s.length - 1][1] : +x.p, ps = [...s.map(v => v[1]), hoy], mn = Math.min(...ps), mx = Math.max(...ps), dif = hoy - antes;
  const desde = s[0][2].slice(8, 10) + "/" + s[0][2].slice(5, 7), n = s[s.length - 1][0] + 1, Y = p => mx - mn < .005 ? 10 : 3 + 12 * (mx - p) / (mx - mn);
  let t = "M1 " + Y(antes);
  s.slice(1).forEach(([d, p]) => t += "H" + (1 + 40 * d / n) + "V" + Y(p));
  t += "H41V" + Y(hoy) + "H43";
  if (dif < -.005) e.classList.add("baja"); else if (dif > .005) e.classList.add("sube");
  e.innerHTML = '<svg width="46" height="18" viewBox="0 0 46 18" aria-hidden="true"><path d="' + t + '"/><circle cx="43" cy="' + Y(hoy) + '" r="2.5"/></svg>';
  const txt = dif < -.005 ? T("Ha bajado " + eur(-dif) + " desde el " + desde, "Down " + eur(-dif) + " since " + desde)
    : dif > .005 ? T("Ha subido " + eur(dif) + " desde el " + desde, "Up " + eur(dif) + " since " + desde)
    : mx - mn >= .005 ? T("Igual que el " + desde, "Same as on " + desde) : T("Mismo precio desde el " + desde, "Same price since " + desde);
  // la cifra no se separa del símbolo ni la fecha de su «el»
  e.append(el("span", "", txt.replace(" €", "\u00a0€").replace(" el ", " el\u00a0")));
  return e;
}
// Historial de una ficha comparada: el precio más bajo de cada día que la hemos visto.
const serieFicha = h => h.map(([dia, p]) => [Math.round((new Date(dia) - new Date(h[0][0])) / 864e5), p, dia]);
// Escalones: cada precio ocupa los días en que lo vimos. Los textos son HTML (no SVG) para que no se estiren.
function grafica(l, propia, ahora) {
  const d = el("div"), s = propia || serie(l);
  if (s.length < 2) {
    // Sin días anteriores: solo el precio y la fecha que sí hemos visto.
    const dia = s.length ? s[0][2] : ahora && ahora.f, p = s.length ? s[0][1] : ahora && ahora.p;
    if (!dia || !(p > 0)) return d;
    const g = el("div", "gp uno"), r = el("div", "gp-r"), c = el("div", "gp-g"), f = el("div", "gp-d"), e = el("em"), punto = el("i"), cuando = el("span", "", dia.slice(8, 10) + "/" + dia.slice(5, 7));
    r.append(el("b", "", T("Aún sin cambios de precio", "No price changes yet")), el("span", "", T("visto el ", "seen on ") + fecha(dia)));
    e.append(eur(p)); [e, punto, cuando].forEach(x => x.style.left = "50%"); e.style.top = punto.style.top = "40px";
    c.append(e, punto); f.append(cuando); g.append(r, c, f); d.append(g); return d;
  }
  const ini = s[0][0], n = s[s.length - 1][0] - ini + 1, ps = s.map(v => v[1]), mn = Math.min(...ps), mx = Math.max(...ps);
  const antes = ps[0], hoy = ps[ps.length - 1], dif = hoy - antes, hay = mx - mn >= .005, rango = Math.max(mx - mn, mx * .06) || 1;
  const ALTO = hay && !(Math.abs(hoy - mn) < .005) ? 142 : 124;
  const X = i => 1.5 + 97 * i / n, Y = p => 68 - 64 * (p - (mx + mn) / 2) / rango, igual = (a, b) => Math.abs(a - b) < .005;
  const tr = []; s.forEach(([i, p]) => { if (!tr.length || !igual(tr[tr.length - 1].p, p)) tr.push({ p, a: i - ini }) });
  tr.forEach((t, k) => { t.b = k + 1 < tr.length ? tr[k + 1].a : n; t.x = (X(t.a) + X(t.b)) / 2; t.y = Y(t.p) });
  const linea = "M" + X(0) + " " + tr[0].y + tr.map((t, k) => (k ? "V" + t.y : "") + "H" + X(t.b)).join("");
  const orilla = x => x < 14 ? "izq" : x > 86 ? "der" : "";
  const pct = Math.abs(dif) / antes * 100, cuanto = eur(Math.abs(dif)) + " (" + (dif < 0 ? "−" : "+") + (pct < 1 ? "<1" : Math.round(pct)) + (EN ? "%" : " %") + ")";
  const titular = dif < -.005 ? T("↘ Ha bajado ", "↘ Down ") + cuanto : dif > .005 ? T("↗ Ha subido ", "↗ Up ") + cuanto : hay ? T("Ha vuelto al precio inicial", "Back to its first price") : T("Sin cambios de precio", "No price change");
  const g = el("div", "gp"), r = el("div", "gp-r " + (dif < -.005 ? "baja" : dif > .005 ? "sube" : "")), c = el("div", "gp-g"), f = el("div", "gp-d");
  r.append(el("b", "", titular), el("span", "", T("desde el ", "since ") + fecha(s[0][2])));
  c.innerHTML = '<svg viewBox="0 0 100 ' + ALTO + '" preserveAspectRatio="none" aria-hidden="true"><path class="s" d="' + linea + "V" + ALTO + "H" + X(0) + 'Z"/><path class="l" d="' + linea + '" vector-effect="non-scaling-stroke"/></svg>';
  // El mínimo se señala siempre (debajo de su escalón si no es el de ahora); arriba, ahora, el primero, el máximo y los que quepan.
  const ult = tr[tr.length - 1], abajo = hay && !igual(ult.p, mn), puestos = [];
  const cifra = (t, que, cls) => {
    const e = el("em", (cls + " " + orilla(t.x)).trim()); e.style.left = t.x + "%"; e.style.top = t.y + "px";
    if (que) e.append(el("small", "", que)); e.append(eur(t.p)); c.append(e);
  };
  if (abajo) { cifra([...tr].reverse().find(t => igual(t.p, mn)), T("Mínimo", "Lowest"), "min bajo"); c.style.height = ALTO + "px" }
  [ult, tr[0], tr.find(t => igual(t.p, mx)), ...tr].forEach(t => {
    if ((abajo && igual(t.p, mn)) || puestos.includes(t) || puestos.some(u => Math.abs(u.x - t.x) < 27 && Math.abs(u.y - t.y) < 40)) return;
    puestos.push(t);
    const min = hay && igual(t.p, mn);
    cifra(t, t === ult ? (min ? T("Ahora, el mínimo", "Now, the lowest") : T("Ahora", "Now")) : t === tr[0] ? T("Antes", "Before") : igual(t.p, mx) ? T("Máximo", "Highest") : "", min ? "min" : "");
  });
  const punto = el("i"); punto.style.left = X(n) + "%"; punto.style.top = ult.y + "px"; c.append(punto);
  // Fechas en la base: todas si son pocas; si no, la primera, la última y los cambios que quepan.
  const dias = []; const cambios = new Set(tr.map(t => t.a));
  [s[0], s[s.length - 1], ...s.filter(v => s.length <= 6 || cambios.has(v[0] - ini))].forEach(([i, , dia]) => {
    const x = (X(i - ini) + X(i - ini + 1)) / 2;
    if (dias.some(u => Math.abs(u - x) < 14)) return;
    dias.push(x);
    const e = el("span", orilla(x), dia.slice(8, 10) + "/" + dia.slice(5, 7)); e.style.left = x + "%"; f.append(e);
  });
  g.append(r, c, f);
  d.append(g, el("p", "nota", propia ? T("El precio más bajo entre las tiendas cada día que lo hemos comprobado.", "The lowest price across shops on each day we checked.") : T("Precios de la tienda los días que los hemos comprobado.", "Shop prices on the days we checked.")));
  return d;
}
function logo(nombre, l) {
  const ini = el("i", "lg-i", String(nombre || "?").trim().charAt(0).toUpperCase()), m = /awin1\.com.*[?&]m=(\d+)/.exec(l || "");
  if (!m) return ini;
  const im = el("img", "lg-t"); im.loading = "lazy"; im.alt = ""; im.src = "https://ui.awin.com/images/upload/merchant/profile/" + m[1] + ".png"; im.onerror = () => im.replaceWith(ini);
  return im;
}
const tienda = x => { const e = el("span", "pc-t"); e.append(logo(x.t, x.l), el("span", "", x.t)); return e };
const GUARDA = "ubp_guardados";
function guardados() { try { const a = JSON.parse(localStorage.getItem(GUARDA) || "[]"); return Array.isArray(a) ? a.filter(x => x && x.l && x.n) : [] } catch (e) { return [] } }
const mismo = (g, x) => x.id ? g.id === x.id : g.l === x.l;
function corazon(x) {
  const b = el("button", "fav"); b.type = "button";
  const pinta = () => { const s = guardados().some(g => mismo(g, x)); b.textContent = s ? "♥" : "♡"; b.setAttribute("aria-pressed", s); b.setAttribute("aria-label", s ? T("Quitar de guardados", "Remove from saved") : T("Guardar producto", "Save product")) };
  b.onclick = () => {
    let a = guardados();
    if (a.some(g => mismo(g, x))) a = a.filter(g => !mismo(g, x));
    else a.unshift({ n: x.n, b: x.b, i: x.i, l: x.l, p: x.p, o: x.o, t: x.t, c: x.c, r: x.r, cat: x.cat, id: x.id, k: x.k, f: new Date().toISOString().slice(0, 10) });
    try { localStorage.setItem(GUARDA, JSON.stringify(a.slice(0, 200))) } catch (err) { return }
    pinta(); const n = document.querySelector("#mg b"); if (n) { n.textContent = guardados().length; n.hidden = !guardados().length }
  };
  pinta(); return b;
}
const direccion = x => U("/p/" + (x.c || "otros") + "/" + (x.r || "x") + "/" + (x.id || huella(x.l)) + "/" + (slug(x.n).slice(0, 70).replace(/-$/, "") || "producto"));
const precio = x => { const p = el("div", "pre"); if (x.d || x.k > 1) p.append(el("small", "", T("desde", "from"))); p.append(eur(x.p)); if (x.o) p.append(el("s", "", eur(x.o))); return p };
// Texto alternativo: el nombre del producto y, si no la lleva, la marca.
const alt = x => x.b && !llano(x.n).includes(llano(x.b)) ? x.n + " - " + x.b : x.n;
// Un producto sin foto no se enseña.
// Las tiendas de Shopify sirven la foto a su tamaño original (1600 px o más): se pide la que hace falta.
const ancho = (u, w) => /\/\/cdn\.shopify\.com\/|\/cdn\/shop\//.test(u) && !/[?&]width=/.test(u) ? u + (u.includes("?") ? "&" : "?") + "width=" + w : u;
function foto(x, caja) {
  const im = el("img"); let v = 0; im.loading = "lazy"; im.decoding = "async"; im.width = im.height = 200; im.alt = alt(x);
  im.onerror = () => { if (v++ < 1) setTimeout(() => { im.removeAttribute("src"); im.src = x.i }, 3000); else if (caja && navigator.onLine) caja.remove() };
  im.src = ancho(x.i, 400); return im;
}
// Wakkap usa la misma carátula para todas las consolas: si la foto es de otra, se avisa de cuál es la versión.
const CONSOLA = [[/ps5|playstation.?5/i, "PS5"], [/ps4|playstation.?4/i, "PS4"], [/switch|\bnsw\b|\bns2\b/i, "Switch"], [/xbox|xb1|xsx/i, "Xbox"]];
const consolas = s => CONSOLA.filter(([r]) => r.test(s)).map(c => c[1]);
function cruzada(x) {
  let f = x.i || ""; try { f = decodeURIComponent(decodeURIComponent(f)) } catch (e) {}
  const de = consolas(x.n), foto = consolas(f.split("url=").pop().split("&")[0].split("/").pop());
  return de.length && foto.length && !de.some(c => foto.includes(c)) ? de.join(" / ") : "";
}
const version = (x, caja) => { const v = cruzada(x); if (v) caja.append(el("span", "vc", T("Versión " + v, v + " version"))) };
function tarjeta(x) {
  const a = el("article", "pd"), it = POR.get(x.l), url = direccion(x);
  const im = link("im", url); im.append(foto(x, a)); im.tabIndex = -1; im.setAttribute("aria-hidden", "true");
  version(x, im); a.append(im);
  if (pc(x) > 0) a.append(el("em", "dto", "−" + pc(x) + "%"));
  a.append(corazon(x), tienda(x), link("nom", url, x.n), precio(x), el("span", "dic", dicho(x, true) + (x.c === "neumaticos" ? T(" + ecotasa", " + eco fee") : "")));
  const ev = evolucion(x); if (ev) a.append(ev);
  if (x.k > 1) { a.classList.add("varias"); a.append(link("boton", url, T("Comparar " + x.k + " tiendas", "Compare " + x.k + " shops"))); return a }
  const cp = etiqueta(x); if (cp) a.append(cp);
  a.append(it ? link("boton", url, T("Comparar " + it.o.length + " tiendas", "Compare " + it.o.length + " shops")) : afil("boton", x.l, T("Ver en la tienda", "Go to shop")));
  return a;
}
const rejilla = L => { const g = el("div", "rej"); L.forEach(x => g.append(tarjeta(x))); return g };
function seccion(titulo, hijo, mas) {
  const s = el("section", "sec"), h = el("div", "sec-h"); h.append(el("h2", "", titulo)); if (mas) h.append(link("", mas[1], mas[0]));
  s.append(h); if (hijo) s.append(hijo); return s;
}
const vacio = (t, mas) => { const d = el("div", "vacio", t); if (mas) d.append(el("br"), mas); return d };
const cargando = () => vacio(T("Cargando…", "Loading…"));
// «Ver más» sobre una lista ya cargada.
function porTandas(L, pinta, caja, paso) {
  let n = 0; const b = el("button", "mas", T("Ver más", "Show more")); b.type = "button";
  const pon = () => { L.slice(n, n += paso).forEach(x => caja.append(pinta(x))); b.hidden = n >= L.length };
  b.onclick = pon; pon(); const d = el("div"); d.append(caja, b); return d;
}
function titula(h1, sub, migas) {
  if (h1 != null) $h.textContent = h1;
  if (sub != null) { $s.textContent = sub; $s.hidden = !sub }
  if (migas) { $m.textContent = ""; $m.append(link("", U("/"), T("Inicio", "Home"))); migas.forEach(([t, u]) => { $m.append(" / "); $m.append(u ? link("", u, t) : document.createTextNode(t)) }); $m.hidden = false }
}
const nombreCat = c => EN ? c.en : c.es;
// El servidor ya pone el título de cada dirección; esto es por si llega sin él (vista previa, copia sin conexión).
const sinTitulo = (h1, sub) => { if ($h.textContent.startsWith("Busca un producto")) titula(h1, sub || "") };

/* Listado con filtros y ordenación. «datos» = { n, p, o (céntimos), m (marca), t (tienda), s (subcategorías), marcas, tiendas, carga(índices) } */
function listado(datos, opciones) {
  const O = opciones || {}, raiz = el("div", "lista"), fil = el("form", "fil"), der = el("div"), barra = el("div", "barra"), cuenta = el("p"), activos = el("div", "chips activos"), g = el("div", "rej"), mas = el("button", "mas", T("Ver más", "Show more"));
  mas.type = "button"; fil.id = "filtros"; fil.setAttribute("aria-label", T("Filtros", "Filters"));
  const lee = k => Q.getAll(k).filter(Boolean);
  const hayVarias = () => datos.k.some(n => n > 1), porDefecto = () => O.peso ? "rel" : hayVarias() ? "tiendas" : "dto";
  const st = { marca: new Set(lee("marca")), tienda: new Set(lee("tienda")), min: +Q.get("min") || 0, max: +Q.get("max") || 0, dto: +Q.get("dto") || 0, comp: +Q.get("comp") || 0, orden: Q.get("orden") || porDefecto(), sub: Q.get("sub") || "" };
  const bit = () => { const s = (O.subs || []).find(s => s.id === st.sub); return s ? 1 << s.bit : 0 };
  const dto = i => datos.o[i] ? 1 - datos.p[i] / datos.o[i] : 0;
  let res = [], vistos = 0, turno = 0, todasM = false, todasT = false, textoM = "";
  const guarda = () => {
    const q = new URLSearchParams(location.search); ["marca", "tienda", "min", "max", "dto", "comp", "orden", "sub"].forEach(k => q.delete(k));
    st.marca.forEach(v => q.append("marca", v)); st.tienda.forEach(v => q.append("tienda", v));
    ["min", "max", "dto", "comp", "sub"].forEach(k => st[k] && q.set(k, st[k])); if (st.orden !== porDefecto()) q.set("orden", st.orden);
    const s = q.toString(); history.replaceState(history.state, "", location.pathname + (s ? "?" + s : ""));
  };
  function calcula() {
    const m = new Set([...st.marca].map(v => datos.marcas.indexOf(v))), t = new Set([...st.tienda].map(v => datos.tiendas.indexOf(v))), b = bit();
    const cm = new Map(), ct = new Map(), cs = new Map(); let todoSub = 0; res = [];
    for (let i = 0; i < datos.n; i++) {
      const p = datos.p[i] / 100;
      if ((st.min && p < st.min) || (st.max && p > st.max)) continue;
      if (st.dto && !(datos.o[i] && dto(i) * 100 >= st.dto - .5)) continue;
      if (st.comp && !(datos.k[i] > 1)) continue;
      const ti = datos.t[i], varias = Array.isArray(ti);
      const okS = !b || (datos.s[i] & b), okM = !m.size || m.has(datos.m[i]), okT = !t.size || (varias ? ti.some(j => t.has(j)) : t.has(ti));
      // cada filtro cuenta con los demás puestos, pero no consigo mismo
      if (okS && okT) cm.set(datos.m[i], (cm.get(datos.m[i]) || 0) + 1);
      if (okS && okM) (varias ? ti : [ti]).forEach(j => ct.set(j, (ct.get(j) || 0) + 1));
      if (okM && okT) { todoSub++; let s = datos.s[i], k = 0; while (s) { if (s & 1) cs.set(k, (cs.get(k) || 0) + 1); s >>= 1; k++ } }
      if (okS && okM && okT) res.push(i);
    }
    const orden = { tiendas: (a, c) => datos.k[c] - datos.k[a] || dto(c) - dto(a), rel: (a, c) => O.peso(c) - O.peso(a) || datos.k[c] - datos.k[a] || dto(c) - dto(a), dto: (a, c) => (datos.z ? datos.z[a] - datos.z[c] : 0) || dto(c) - dto(a), pre: (a, c) => datos.p[a] - datos.p[c], caro: (a, c) => datos.p[c] - datos.p[a], ahorro: (a, c) => (datos.o[c] ? datos.o[c] - datos.p[c] : 0) - (datos.o[a] ? datos.o[a] - datos.p[a] : 0) };
    res.sort(orden[st.orden] || orden.dto);
    return { cm, ct, cs, todoSub };
  }
  const grupo = t => { const f = el("fieldset"); f.append(el("legend", "", t)); return f };
  const casilla = (tipo, nombre, valor, texto, n, marcado, cambia) => {
    const l = el("label"), i = el("input"); i.type = tipo; i.name = nombre; i.value = valor; i.checked = marcado; i.onchange = () => cambia(i.checked);
    l.append(i, texto); if (n != null) l.append(el("small", "", num(n))); return l;
  };
  function facetas(f, nombres, cuentas, elegidos, todas, clave, texto) {
    let L = [...cuentas].map(([k, n]) => [nombres[k], n]).filter(v => !texto || llano(v[0]).includes(llano(texto))).sort((a, b) => b[1] - a[1]);
    elegidos.forEach(v => { if (!L.some(x => x[0] === v)) L.push([v, 0]) });
    L.sort((a, b) => elegidos.has(b[0]) - elegidos.has(a[0]) || b[1] - a[1]);
    L.slice(0, todas ? 200 : 8).forEach(([v, n]) => f.append(casilla("checkbox", clave, v, v, n, elegidos.has(v), on => { on ? elegidos.add(v) : elegidos.delete(v); cambia() })));
    return L.length;
  }
  function panel(c) {
    fil.textContent = "";
    const pr = grupo(T("Precio (€)", "Price (€)")), r = el("div", "rango");
    [["min", T("Desde", "Min")], ["max", T("Hasta", "Max")]].forEach(([k, t]) => { const i = el("input"); i.type = "number"; i.min = "0"; i.inputMode = "decimal"; i.placeholder = t; i.setAttribute("aria-label", t); i.value = st[k] || ""; i.onchange = () => { st[k] = Math.max(0, +i.value || 0); cambia() }; r.append(i) });
    pr.append(r);
    const de = grupo(T("Rebaja", "Discount"));
    [[0, T("Todos los productos", "All products")], [1, T("Solo rebajados", "On sale only")], [20, "20 % " + T("o más", "or more")], [40, "40 % " + T("o más", "or more")], [60, "60 % " + T("o más", "or more")]]
      .forEach(([v, t]) => de.append(casilla("radio", "dto", v, t, null, st.dto === v, () => { st.dto = v; cambia() })));
    fil.append(pr, de);
    if (hayVarias()) {
      const f = grupo(T("Comparación", "Comparison"));
      f.append(casilla("checkbox", "comp", 1, T("Solo en varias tiendas", "Sold by several shops"), null, !!st.comp, on => { st.comp = on ? 1 : 0; cambia() })); fil.prepend(f);
    }
    if (datos.tiendas.length > 1) {
      const f = grupo(T("Tienda", "Shop")), n = facetas(f, datos.tiendas, c.ct, st.tienda, todasT, "tienda");
      if (n > 8) { const b = el("button", "ver", todasT ? T("Ver menos", "Show fewer") : T("Ver todas (" + n + ")", "Show all (" + n + ")")); b.type = "button"; b.onclick = () => { todasT = !todasT; panel(c) }; f.append(b) }
      fil.append(f);
    }
    if (datos.marcas.length > 1) {
      const f = grupo(T("Marca", "Brand")), i = el("input", "busca"), caja = el("div");
      i.type = "search"; i.placeholder = T("Buscar marca", "Find a brand"); i.setAttribute("aria-label", i.placeholder); i.value = textoM;
      const pinta = () => { caja.textContent = ""; const n = facetas(caja, datos.marcas, c.cm, st.marca, todasM, "marca", textoM); if (n > 8) { const b = el("button", "ver", todasM ? T("Ver menos", "Show fewer") : T("Ver más marcas", "More brands")); b.type = "button"; b.onclick = () => { todasM = !todasM; pinta() }; caja.append(b) } };
      i.oninput = () => { textoM = i.value; pinta() }; pinta(); f.append(i, caja); fil.append(f);
    }
    const x = el("button", "boton cerrar", T("Ver " + num(res.length) + " resultados", "Show " + num(res.length) + " results")); x.type = "button"; x.onclick = () => fil.classList.remove("on"); fil.append(x);
  }
  function chipsSub(c) {
    if (!O.cajaSub) return;
    O.cajaSub.textContent = "";
    if (!O.subs || !O.subs.length) return;
    [{ id: "", es: "Todo", en: "All", n: c.todoSub }, ...O.subs].forEach(s => {
      const n = s.id ? c.cs.get(s.bit) || 0 : s.n; if (s.id && !n && st.sub !== s.id) return;
      const b = el("button", "", nombreCat(s)); b.type = "button"; b.append(el("small", "", num(n))); b.setAttribute("aria-pressed", st.sub === s.id);
      b.onclick = () => { st.sub = s.id; cambia() }; O.cajaSub.append(b);
    });
  }
  function chipsActivos() {
    activos.textContent = "";
    const pon = (t, quita) => { const b = el("button", "", t + " ✕"); b.type = "button"; b.setAttribute("aria-label", T("Quitar filtro ", "Remove filter ") + t); b.onclick = () => { quita(); cambia() }; activos.append(b) };
    st.tienda.forEach(v => pon(v, () => st.tienda.delete(v))); st.marca.forEach(v => pon(v, () => st.marca.delete(v)));
    if (st.min) pon(T("Desde ", "From ") + eur(st.min), () => st.min = 0); if (st.max) pon(T("Hasta ", "Up to ") + eur(st.max), () => st.max = 0);
    if (st.comp) pon(T("En varias tiendas", "Several shops"), () => st.comp = 0);
    if (st.dto) pon(st.dto === 1 ? T("Solo rebajados", "On sale") : st.dto + " %+", () => st.dto = 0);
    activos.hidden = !activos.children.length;
    abrir.textContent = T("Filtros", "Filters") + (activos.children.length ? " (" + activos.children.length + ")" : "");
  }
  async function pon(n) {
    const yo = turno, ids = res.slice(vistos, vistos + n); vistos += ids.length; mas.disabled = true;
    const L = await datos.carga(ids); if (yo !== turno) return;
    L.forEach(x => x && g.append(tarjeta(x)));
    mas.disabled = false; mas.hidden = vistos >= res.length;
  }
  function pinta(cuantos) {
    turno++; const c = calcula();
    cuenta.textContent = num(res.length) + (datos.parcial ? "+" : "") + " " + T(res.length === 1 ? "producto" : "productos", res.length === 1 ? "product" : "products");
    panel(c); chipsSub(c); chipsActivos(); g.textContent = ""; vistos = 0; mas.hidden = true;
    if (!res.length) { g.textContent = ""; g.append(el("p", "nota", datos.parcial ? T("Buscando…", "Searching…") : T("No hay productos con estos filtros. Quita alguno.", "No products with these filters. Remove one."))); return Promise.resolve() }
    return pon(cuantos || 24);
  }
  function cambia() { guarda(); pinta() }
  const abrir = el("button", "boton s abrir"); abrir.type = "button"; abrir.onclick = () => fil.classList.add("on");
  const sel = el("select"); sel.setAttribute("aria-label", T("Ordenar", "Sort"));
  [...(O.peso ? [["rel", T("Más relevantes", "Most relevant")]] : []), ...(hayVarias() ? [["tiendas", T("En más tiendas", "Most shops")]] : []), ["dto", T("Mayor descuento", "Biggest discount")], ["pre", T("Precio: de menor a mayor", "Price: low to high")], ["caro", T("Precio: de mayor a menor", "Price: high to low")], ["ahorro", T("Mayor ahorro en euros", "Biggest saving in €")]].forEach(([v, t]) => { const o = el("option", "", t); o.value = v; sel.append(o) });
  sel.value = st.orden; sel.onchange = () => { st.orden = sel.value; cambia() };
  fil.onsubmit = e => e.preventDefault();
  mas.onclick = () => pon(24);
  barra.append(cuenta, abrir, sel); der.append(barra, activos, g, mas); raiz.append(fil, der);
  addEventListener("pagehide", () => history.replaceState({ n: vistos, y: scrollY }, ""));
  const atras = performance.getEntriesByType("navigation")[0], vuelve = atras && atras.type === "back_forward" && history.state;
  return { nodo: raiz, inicia: () => pinta(vuelve ? Math.min(vuelve.n || 24, 240) : 24).then(() => { if (vuelve) scrollTo(0, vuelve.y || 0) }), refresca: () => pinta(Math.max(24, vistos)) };
}
// Datos de una categoría: el índice para filtrar y los trozos solo de lo que se enseña.
async function datosCategoria(cs) {
  const d = await json("/datos/i-" + cs + ".json");
  if (!d) return null;
  const donde = [];
  d.f.forEach(([ref, P]) => { if (typeof P === "number") for (let k = 0; k < P; k++) donde.push([ref, k]); else P.forEach(k => donde.push([ref, k])) });
  return {
    sub: d.sub, z: d.z, n: d.p.length, p: d.p, o: d.o, m: d.mi, t: d.ti, s: d.s, k: d.k || [], marcas: d.m, tiendas: d.t, fecha: d.fecha,
    // Las ofertas y el catálogo principal se refrescan cada día: se comprueba por huella que la posición siga siendo ese artículo.
    carga: ids => Promise.all(ids.map(async i => { const [ref, k] = donde[i], a = await trozo(archivo(cs, ref)), h = d.v && d.v[i]; let x = a.items[k]; if (h && (!x || ident(x) !== h)) x = a.items.find(y => ident(y) === h); return x && prepara(x, a, cs, ref) })).then(L => L.filter(Boolean))
  };
}
// Lo mismo para una lista de artículos que ya está en memoria (búsqueda).
function datosLista(L) {
  const d = { n: 0, p: [], o: [], m: [], t: [], s: [], k: [], marcas: [], tiendas: [], L: [], carga: ids => Promise.all(ids.map(async i => {
    const x = d.L[i]; if (!x.pos) return x;
    const [cs, ch, k] = x.pos, a = await trozo("/datos/m-" + cs + "-" + ch + ".json"); return a.items[k] && deModelo(a.items[k], a, cs, "m" + ch);
  })).then(L => L.filter(Boolean)) };
  const mi = new Map, ti = new Map;
  const num_ = (m, lista, v) => { if (!m.has(v)) { m.set(v, lista.length); lista.push(v) } return m.get(v) };
  d.mete = M => M.forEach(x => { d.L.push(x); d.p.push(Math.round(x.p * 100)); d.o.push(x.o && +x.o > +x.p ? Math.round(x.o * 100) : 0); d.m.push(num_(mi, d.marcas, x.b)); d.t.push(x.ts ? x.ts.map(t => num_(ti, d.tiendas, t)) : num_(ti, d.tiendas, x.t)); d.k.push(x.ts ? x.ts.length : 1); d.s.push(0); d.n++ });
  d.mete(L); return d;
}

/* Vistas */
async function directorio(caja, R, cuantas) {
  const g = el("div", "dir");
  R.cats.filter(c => c.id !== "otros").concat(R.cats.filter(c => c.id === "otros")).forEach(c => {
    const d = el("div"), i = el("div"), h = el("h3"), a = link("", U("/ofertas-" + c.id), nombreCat(c)), p = el("p");
    d.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (ICO[c.id] || ICO.otros) + '"/></svg>';
    if (c.id === "otros") a.href = U("/ofertas-otros");
    h.append(a, el("small", "", num(c.n)));
    c.sub.slice().sort((a, b) => b.n - a.n).slice(0, cuantas || 99).forEach(s => p.append(link("", U("/ofertas-" + c.id) + "?sub=" + s.id, nombreCat(s)), " "));
    i.append(h, p); d.append(i); g.append(d);
  });
  caja.append(g);
}
const tdsTiendas = L => {
  const g = el("div", "tds");
  L.forEach(([t, v]) => { const a = link("", U("/tiendas") + "?t=" + encodeURIComponent(t)), s = el("span"); s.append(el("b", "", t), el("small", "", num(v.n) + " " + T("productos", "products"))); a.append(logo(t, v.l), s); g.append(a) });
  return g;
};
const comoOferta = it => { const o = it.o[0]; return { n: it.n, b: it.b, i: it.i, l: o.l, p: o.p, o: o.a, t: o.t, cat: it.cat, c: slug(it.cat || "Otros"), r: "x" } };
const dif = it => +(it.o[it.o.length - 1].p - it.o[0].p).toFixed(2);
function filaCmp(it) {
  const d = el("div", "cmpf"), url = direccion(comoOferta(it)), im = el("img"); im.loading = "lazy"; im.width = im.height = 64; im.src = ancho(it.i, 200); im.alt = alt(it); im.onerror = () => d.remove();
  const celda = (o, t) => { const s = el("span"); s.append(el("small", "", t + " " + o.t), el("b", "", eur(o.p))); return s };
  d.append(im, link("nom", url, it.n), celda(it.o[0], T("En", "At")), celda(it.o[it.o.length - 1], T("Frente a", "Versus")), link("dif", url, eur(dif(it)) + T(" menos", " less")));
  return d;
}
const comparados = una(() => json("/datos/comparar-top.json"));
const indiceVarias = una(() => json("/datos/m-lista.json"));
function filaDif(x) {
  const d = el("div", "cmpf"), url = direccion(x), im = el("img"); im.loading = "lazy"; im.width = im.height = 64; im.src = ancho(x.i, 200); im.alt = alt(x); im.onerror = () => d.remove();
  const celda = (p, t) => { const s = el("span"); s.append(el("small", "", t), el("b", "", eur(p))); return s };
  const nom = el("div", "cn"), ev = evolucion(x); nom.append(link("nom", url, x.n)); if (ev) nom.append(ev);
  d.append(im, nom, celda(x.pa, T("En ", "At ") + x.a), celda(x.pz, T("Frente a ", "Versus ") + x.z), link("dif", url, eur(x.pz - x.pa) + T(" menos", " less")));
  return d;
}
function porTurnos(L, clave) { const m = new Map; L.forEach(x => { const k = clave(x); if (!m.has(k)) m.set(k, []); m.get(k).push(x) }); const q = [...m.values()], out = []; for (let i = 0; out.length < L.length; i++) q.forEach(a => { if (a[i]) out.push(a[i]) }); return out }
function cupones(n) {
  const g = el("div", "cup"), L = [...CUP.values()].map(l => l.find(c => c.code)).filter(Boolean);
  L.slice(0, n).forEach(c => {
    const a = el("article"), d = el("div"), b = el("button", "boton s", T("Copiar ", "Copy ") + c.code); b.type = "button"; b.onclick = () => copia(b, c.code);
    d.append(b, afil("boton", c.go, T("Ir a la tienda", "Go to shop")));
    a.append(el("small", "", c.tienda || ""), el("b", "", c.tit), el("small", "", c.nota), d); g.append(a);
  });
  return g;
}

// Franja de Amazon de cada categoría y bloque de libros, cómics y juegos de la portada (pedidos de Keko, 30-12-2026).
const amazon = (q, filtro, txt, cl) => { const a = afil(cl || "boton", "https://www.amazon.es/s?k=" + encodeURIComponent(q) + filtro + "&tag=nido01e-21", txt); a.rel = "sponsored nofollow noopener"; return a };
const REBAJADOS = "&rh=p_8%3A10-", USADOS = "&rh=n%3A599364031%2Cp_n_condition-type%3A15144010031";
const franjaAmazon = cs => { const d = el("div", "amz"); d.append(el("b", "", T("¿Buscas más? Mira también en Amazon.", "Looking for more? Check Amazon too.")), amazon(AMZ[cs], REBAJADOS, T("Ver ofertas en Amazon", "See deals on Amazon"))); return d };
// Los cuatro botones llevan primero a productos propios (ocio.json); desde allí se puede seguir en Amazon (encargo del 01-01-2027).
const OCIO = {
  libros: { nombre: ["Libros", "Books"], titulo: ["Libros de videojuegos y sagas", "Video game and saga books"], texto: ["Libros de arte, guías y novelas, nuevos. Filtra por precio y tienda.", "New art books, guides and novels. Filter by price and shop."], q: "", filtro: USADOS, amazon: ["Ver libros de segunda mano en Amazon", "Second-hand books on Amazon"] },
  comics: { nombre: ["Cómics y manga", "Comics and manga"], titulo: ["Cómics y manga", "Comics and manga"], texto: ["Tomos nuevos con el precio de cada tienda.", "New volumes with each shop's price."], q: "cómics y manga", filtro: USADOS, amazon: ["Ver cómics de segunda mano en Amazon", "Second-hand comics on Amazon"] },
  mesa: { nombre: ["Juegos de mesa", "Board games"], titulo: ["Juegos de mesa, cartas y puzles", "Board games, cards and puzzles"], texto: ["Filtra por tipo, precio, marca y tienda.", "Filter by type, price, brand and shop."], q: "juegos de mesa", filtro: REBAJADOS, amazon: ["Ver juegos de mesa en Amazon", "Board games on Amazon"] },
  videojuegos: { nombre: ["Videojuegos", "Video games"], titulo: ["Videojuegos en oferta", "Video game deals"], texto: ["Juegos para PlayStation, Nintendo Switch, Xbox y PC. Filtra por plataforma, precio y tienda.", "Games for PlayStation, Nintendo Switch, Xbox and PC. Filter by platform, price and shop."], q: "videojuegos", filtro: REBAJADOS, amazon: ["Ver videojuegos en Amazon", "Video games on Amazon"] }
};
async function vOcio(k) {
  const o = OCIO[k], h1 = T(...o.titulo);
  titula(h1, T(...o.texto), [[T("Ofertas", "Deals"), U("/ofertas")], [T(...o.nombre)]]);
  document.title = h1 + " | UnBuenPrecio";
  const tabs = el("div", "chips");
  Object.keys(OCIO).forEach(v => { const a = link("", U("/ofertas") + "?ver=" + v, T(...OCIO[v].nombre)); if (v === k) a.setAttribute("aria-current", "page"); tabs.append(a) });
  const fr = el("div", "amz"); fr.append(el("b", "", T("¿Buscas más? Mira también en Amazon.", "Looking for more? Check Amazon too.")), amazon(o.q, o.filtro, T(...o.amazon)));
  const s = el("div", "sec"); s.append(cargando()); $v.append(tabs, fr, s);
  const [datos] = await Promise.all([datosCategoria("ocio-" + k), extras()]);
  s.remove();
  if (!datos || !datos.n) { $v.append(vacio(T("Ahora mismo no hay productos en este apartado.", "No products in this section right now."))); return }
  const subs = el("div", "chips"), L = listado(datos, { subs: datos.sub, cajaSub: subs });
  $v.append(subs, L.nodo, el("p", "nota", T("Precios del " + fecha(datos.fecha) + "; pueden cambiar o agotarse. Enlaces de afiliado.", "Prices as of " + fecha(datos.fecha) + "; they may change or sell out. Affiliate links.")));
  await L.inicia();
}
function ocio() {
  const d = el("div", "amz ocio"), g = el("div", "bts");
  const ICONOS = ["M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5C4.7 19 4 19.7 4 20.5zM20 5.5c0-.8-.7-1.5-1.5-1.5H13v15h5.5c.8 0 1.5.7 1.5 1.5z", "M4 5h16v11h-7l-5 4v-4H4zM12 8v3.5M12 13.6v.1", "M5 5h14v14H5zM9 9v.1M15 9v.1M12 12v.1M9 15v.1M15 15v.1", "M7 8h10a5 5 0 0 1 0 10c-1.6 0-2.4-2-3.5-2h-3c-1.1 0-1.9 2-3.5 2A5 5 0 0 1 7 8zM8 11v4M6 13h4M16 12v.1M18 14v.1"];
  Object.keys(OCIO).forEach((k, i) => { const a = link("ocio-a", U("/ofertas") + "?ver=" + k, T(...OCIO[k].nombre)); a.insertAdjacentHTML("afterbegin", '<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + ICONOS[i] + '"/></svg></i>'); g.append(a) });
  d.append(el("b", "", T("Libros, cómics y juegos", "Books, comics and games")), g);
  return d;
}

// La portada cambia en cada visita (Keko, 01-01-2027): se abre al azar una de las bolsas del día y se sortea dentro.
const BOLSAS = 12;
async function bolsaPortada() {
  const B = await json("/datos/portada-" + (1 + Math.floor(Math.random() * BOLSAS)) + ".json");
  if (B) return B;
  const [t, C] = await Promise.all([json("/datos/top.json"), comparados()]);
  return t && { fecha: t.fecha, dto: t.dto, dest: C ? C.destacados : [], dif: C ? C.items : [] };
}
const mezcla = L => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]] } return L };
// Neumáticos, fuera de la portada (Keko, 01-01-2027); su categoría, fichas y buscador siguen.
const neumatico = x => x.c === "neumaticos" || /neum[aá]tico|\btyres?\b/i.test(x.n);
// n al azar, sin que una tienda o una categoría se lleve más de un tercio ni se repita lo de otro bloque. Nadie tiene
// sitio fijo: con turnos por tienda, la única bajada de una tienda salía siempre.
function sorteo(L, n, ya) {
  const tope = Math.ceil(n / 3), van = {}, out = [], resto = [];
  const pon = x => { if (out.length < n && !ya.has(x.l) && !ya.has(x.n)) { out.push(x); ya.add(x.l).add(x.n) } };
  mezcla(L.filter(x => x.i && !cruzada(x) && !neumatico(x))).forEach(x => {
    const t = "t " + x.t, c = "c " + x.c;
    if (van[t] >= tope || van[c] >= tope) resto.push(x); else { const antes = out.length; pon(x); if (out.length > antes) { van[t] = (van[t] || 0) + 1; van[c] = (van[c] || 0) + 1 } }
  });
  resto.forEach(pon);
  return out;
}

async function vPortada() {
  document.body.classList.add("portada");
  $h.textContent = T("Busca un producto y mira dónde cuesta menos", "Find a product and see where it costs less");
  const f = el("form", "bq"); f.action = U("/"); f.setAttribute("role", "search");
  const i = el("input"); i.type = "search"; i.name = "q"; i.maxLength = 80; i.placeholder = T("Producto, marca o tienda", "Product, brand or shop"); i.setAttribute("aria-label", T("Buscar productos", "Search products"));
  f.append(i, el("button", "", T("Buscar", "Search")));
  const pop = el("div", "pop");
  [["Zapatillas running", "Running shoes"], ["Perfume hombre", "Men's perfume"], ["Cafetera", "Coffee maker"], ["Portátil", "Laptop"], ["Auriculares", "Headphones"], ["LEGO", "LEGO"]].forEach(([es, en]) => pop.append(link("", U("/") + "?q=" + encodeURIComponent(es), T(es, en))));
  $h.parentNode.append(f, pop);
  const ap = document.getElementById("app"), am = document.getElementById("appm");
  if (ap && am) { pop.append(ap.parentNode); $h.parentNode.append(am) }
  $v.append(cargando());
  const [R, B] = await Promise.all([resumen(), bolsaPortada(), extras()]);
  const ya = new Set;
  if (!R) { $v.textContent = ""; $v.append(vacio(T("Ahora mismo no podemos cargar las ofertas. Vuelve en unos minutos.", "We can't load the deals right now. Try again in a few minutes."))); return }
  const nt = Object.keys(R.tiendas).length;
  $s.textContent = ""; $s.className = "datos"; $s.hidden = false;
  [[num(R.total), T("productos", "products"), "/categorias"], [num(nt), T("tiendas", "shops"), "/tiendas"], [num(R.comparables || 0), T("en varias tiendas", "in several shops"), "/comparar"], [fecha(R.fecha), T("Actualizado", "Updated")]].forEach(([n, txt, u]) => {
    const c = u ? link("", U(u)) : el("span");
    c.append(...(u ? [el("b", "", n), " " + txt] : [txt + " ", el("b", "", n)])); $s.append(c);
  });
  $v.textContent = "";
  const tira = el("nav", "tira"); tira.setAttribute("aria-label", T("Categorías", "Categories"));
  R.cats.filter(c => c.id !== "otros" && c.id !== "neumaticos").forEach(c => { const a = link("", U("/ofertas-" + c.id)); a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (ICO[c.id] || ICO.otros) + '"/></svg>'; a.append(el("span", "", nombreCat(c))); tira.append(a) });
  $v.append(tira); carrusel(tira);
  const hay = vigente(B);
  if (hay && B.dest.length) $v.append(seccion(T("Comparados en más tiendas", "Compared across most shops"), rejilla(sorteo(B.dest, 10, ya)), [T("Abrir el comparador", "Open price comparison"), U("/comparar")]));
  if (hay && B.dif.length) {
    const l = el("div", "cmpl"); sorteo(B.dif, 6, ya).forEach(x => l.append(filaDif(x)));
    const s = seccion(T("Cuánto ahorras al comparar", "What you save by comparing"), l, [T("Ver más diferencias", "More price gaps"), U("/comparar")]);
    s.append(el("p", "nota", T("Mismo código EAN en las dos tiendas. Sin gastos de envío.", "Same EAN code in both shops. Shipping not included."))); $v.append(s);
  }
  const bajan = PRE && PRE.b ? PRE.b.map(x => ({ ...x, t: x.t || x.b, c: slug(x.cat || "Otros"), r: "x" })) : [];
  if (bajan.length >= 5) $v.append(seccion(T("Han bajado de precio", "Price drops"), rejilla(sorteo(bajan, 10, ya)), [T("Ver todas las bajadas", "All price drops"), U("/ofertas") + "?ver=bajadas"]));
  if (hay && B.dto.length) $v.append(seccion(T("Mayores descuentos de hoy", "Today's biggest discounts"), rejilla(sorteo(B.dto, 10, ya)), [T("Ver más ofertas", "More deals"), U("/ofertas")]));
  const cat = seccion(T("Categorías", "Categories"), null, [T("Ver el directorio completo", "Full directory"), U("/categorias")]); await directorio(cat, { ...R, cats: R.cats.filter(c => c.id !== "neumaticos") }, 4); $v.append(cat, ocio());
  if (CUP.size) $v.append(seccion(T("Cupones activos", "Active coupons"), cupones(4), [T("Todos los cupones", "All coupons"), U("/cupones")]));
  $v.append(seccion(T("Tiendas", "Shops"), tdsTiendas(Object.entries(R.tiendas).filter(([t]) => !/neum/i.test(t)).slice(0, 12)), [T("Todas las tiendas", "All shops"), U("/tiendas")]));
  const como = el("div", "como");
  [[T("Precios de la tienda", "Shop prices"), T("Cada precio sale del catálogo que publica la tienda. No ponemos precios propios.", "Every price comes from the shop's own catalogue. We set none ourselves.")],
  [T("Rebajas sin inventar", "No made-up discounts"), T("Solo marcamos descuento frente al precio anterior que declara la tienda.", "We only show a discount against the previous price the shop declares.")],
  [T("Compras en la tienda", "You buy at the shop"), T("Los enlaces son de afiliado: recibimos una comisión sin coste extra para ti.", "Links are affiliate links: we earn a commission at no extra cost to you.")]].forEach(([t, p]) => { const d = el("div"); d.append(el("h3", "", t), el("p", "", p)); como.append(d) });
  $v.append(seccion(T("Cómo funciona", "How it works"), como));
}

async function vCategorias() {
  titula(T("Todas las categorías", "All categories"), T("Elige una categoría o ve directo a una subcategoría.", "Pick a category or jump straight to a subcategory."), [[T("Categorías", "Categories")]]);
  const R = await resumen(); if (R) await directorio($v, R);
}

async function vCategoria(cs, reb) {
  $v.append(cargando());
  const [R, datos] = await Promise.all([resumen(), datosCategoria(cs), extras()]);
  const c = R && R.cats.find(c => c.id === cs);
  $v.textContent = "";
  if (!c || !datos) { $v.append(vacio(T("No podemos cargar esta categoría ahora mismo.", "We can't load this category right now."), link("boton", U("/categorias"), T("Ver categorías", "See categories")))); return }
  sinTitulo(T("Ofertas en " + c.es.toLowerCase(), c.en + " deals"));
  titula(null, null, [[T("Categorías", "Categories"), U("/categorias")], [nombreCat(c)]]);
  if (cs === "otros") titula(T("Ofertas en otros productos", "Deals on everything else"), T("Productos de las tiendas que no encajan en el resto de categorías.", "Shop products that don't fit the other categories."));
  const subs = el("div", "chips"), L = listado(datos, { subs: c.sub, cajaSub: subs });
  $v.append(subs);
  if (AMZ[cs]) $v.append(franjaAmazon(cs));
  $v.append(L.nodo);
  if (AMZ[cs]) $v.append(franjaAmazon(cs));
  $v.append(el("p", "nota", T("Precios del " + fecha(datos.fecha) + "; pueden cambiar o agotarse. Enlaces de afiliado.", "Prices as of " + fecha(datos.fecha) + "; they may change or sell out. Affiliate links.")));
  await L.inicia();
}

// Cómo lo escribe la gente → cómo lo llaman las tiendas («a|b» = cualquiera de las dos).
const SINON = [[/\bgorras? americanas?\b/, "gorra"], [/\bchaquetas? americanas?\b|^ americanas?$|\bamericanas?(?= de (hombre|mujer))|\bblazers?\b/, "blazer|americana"]];
const raiz = w => w.length > 3 && /[lrndj]es$/.test(w) ? w.slice(0, -2) : w.length > 3 && w.endsWith("s") ? w.slice(0, -1) : w;
// Buscador (Keko, 01-01-2027: «debería encontrarlo todo»): sin palabras de relleno, con sinónimos y plurales, corrige
// erratas y, si nada tiene todo lo pedido, enseña lo más parecido avisándolo. Nunca se queda en blanco.
const RELLENO = new Set("a al an and con de del el en for in la las los o of on or para por que the to un una unas unos with y".split(" "));
const FRASES = [[/\bcoffee makers?\b/g, "cafetera"], [/\bair ?fryers?\b/g, "freidora"], [/\bt shirts?\b/g, "camiseta"], [/\bvideo ?(juegos?|games?)\b/g, "juego"]];
// [cómo lo escribe la gente, cómo puede venir en la tienda]; «=» es la palabra entera, no su principio
const GRUPOS = [["comic comics tebeo tebeos historieta historietas", "comic tebeo libro manga"], ["libro libros book books", "libro book comic"],
  ["zapatilla zapatillas zapas deportivas bambas sneaker sneakers shoes", "zapatilla sneaker bamba"], ["movil moviles smartphone smartphones telefono phone phones", "movil= moviles= smartphone telefono iphone="],
  ["tele tv television televisor televisores", "televisor television tv="], ["portatil portatiles laptop laptops", "portatil laptop notebook="], ["auricular auriculares cascos headphone headphones headset earbuds", "auricular headphone headset earbud"],
  ["colonia colonias perfume perfumes fragancia", "perfume colonia fragancia eau="], ["nevera neveras frigorifico frigorificos frigo fridge", "frigorifico nevera frigo="], ["lavaplatos lavavajillas dishwasher", "lavavajillas lavaplatos"],
  ["aspirador aspiradora aspiradoras vacuum", "aspirador"], ["sudadera sudaderas hoodie hoodies", "sudadera hoodie"], ["camiseta camisetas tee", "camiseta tee= shirt="], ["chaqueta chaquetas cazadora cazadoras jacket jackets", "chaqueta cazadora jacket"],
  ["patinete patinetes scooter scooters", "patinete scooter"], ["bicicleta bicicletas bici bicis bike bikes", "bici bike="], ["sofa sofas sillon sillones", "sofa sillon"], ["reloj relojes watch watches smartwatch", "reloj watch smartwatch"],
  ["juguete juguetes toy toys", "juguete toy="], ["perro perros dog dogs", "perro dog="], ["gato gatos cat cats", "gato cat="], ["mochila mochilas backpack", "mochila backpack"], ["bolso bolsos bag bags", "bolso bag="], ["calcetin calcetines socks", "calcetin sock"],
  ["vestido vestidos dress dresses", "vestido dress="], ["anillo anillos ring rings sortija", "anillo sortija ring="], ["pendiente pendientes earring earrings", "pendiente earring"], ["collar collares colgante necklace", "collar colgante necklace"],
  ["gorra gorras gorro cap caps", "gorra gorro cap="], ["silla sillas chair", "silla chair"], ["mesa mesas table desk", "mesa table="], ["lampara lamparas lamp", "lampara lamp="], ["juego juegos game games", "juego game="],
  ["nino ninos nina ninas infantil junior kids", "nino nina infantil junior kids="], ["hombre hombres men mens caballero", "hombre men= homme caballero"], ["mujer mujeres women womens woman dama", "mujer women= woman femme dama"]];
// «hombre» y «mujer» casi nunca van en el nombre: ordenan y descartan lo del otro, pero no se exigen
const OTRO = { hombre: ["mujer", "women=", "woman", "femme"], mujer: ["hombre", "men=", "homme"] };
const GRUPO = Object.create(null); GRUPOS.forEach(([de, a]) => de.split(" ").forEach(w => GRUPO[w] = a.split(" ")));
const termino = w => { const g = GRUPO[w] || GRUPO[raiz(w)]; return { w, tipo: !!g, v: g || [/^\d{1,3}$|^..?$/.test(w) ? w + "=" : raiz(w)], otro: g && OTRO[g[0]] } };
const tiene = (t, v) => v.endsWith("=") ? t.includes(" " + v.slice(0, -1) + " ") : t.includes(" " + v);
// distancia entre palabras (cambio, falta, sobra o dos letras bailadas), cortando en cuanto pasa de max
function distancia(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let dos = null, una = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const f = [i]; let min = i;
    for (let j = 1; j <= b.length; j++) {
      f[j] = Math.min(una[j] + 1, f[j - 1] + 1, una[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) f[j] = Math.min(f[j], dos[j - 2] + 1);
      if (f[j] < min) min = f[j];
    }
    if (min > max) return max + 1;
    dos = una; una = f;
  }
  return una[b.length];
}
// La palabra que sí existe y más se parece; entre las igual de parecidas, la que más sale.
function parecida(w, indice, extra) {
  const max = w.length >= 7 ? 2 : w.length >= 4 ? 1 : 0;
  let mejor = "", d = max + 1, veces = 0;
  const mira = (k, n) => {
    if (k.length < 3 || k.startsWith(w) || (k[0] !== w[0] && k[1] !== w[0] && k[0] !== w[1])) return;
    const x = distancia(w, k, max);
    if (x < d || (x === d && x <= max && n > veces)) { mejor = k; d = x; veces = n }
  };
  if (max) { for (const k in indice) mira(k, indice[k].length); extra.forEach((n, k) => mira(k, n / 100)) }
  return mejor;
}
// Más sitios donde buscar, con nuestro enlace de afiliado (sin precios ni fotos suyos).
// Si no tenemos lo buscado (o solo parecidos), Amazon va arriba y grande; con resultados, discreto (Keko, 01-01-2027).
function fuera(q, ocio, grande) {
  const f = el("div", "amz fuera" + (grande ? " grande" : "")), b = el("div", "bts");
  const otra = (url, txt) => { const a = afil("boton s", url, txt); a.rel = "sponsored nofollow noopener"; return a };
  const am = amazon(q, "", T("Buscar «" + q + "» en Amazon", "Search “" + q + "” on Amazon"), grande ? "boton" : "boton s");
  b.append(otra("https://sgkaa.com/g/7xeenx9ms2ec19638a18903dd028f6/?ulp=" + encodeURIComponent("https://www.miravia.es/search?q=" + encodeURIComponent(q)), T("Buscar en Miravia", "Search on Miravia")));
  if (ocio) b.append(otra("https://www.awin1.com/cread.php?awinmid=17091&awinaffid=3203207&ued=" + encodeURIComponent("https://wakkap.com/search?q=" + encodeURIComponent(q)), T("Buscar en Wakkap", "Search on Wakkap")));
  if (!grande) b.prepend(am);
  f.append(el("b", "", grande ? T("Búscalo en Amazon", "Find it on Amazon") : T("Búscalo también en", "Also search on")), ...(grande ? [am] : []), b,
    el("small", "", T("Enlaces de afiliado: si compras, ganamos una comisión sin coste para ti.", "Affiliate links: if you buy, we earn a commission at no cost to you.")));
  return f;
}

async function vBusqueda(q) {
  titula(T("Resultados de «" + q + "»", "Results for “" + q + "”"), "", [[T("Búsqueda", "Search")]]);
  document.querySelector(".top .bq input").value = q;
  document.head.append(Object.assign(el("meta"), { name: "robots", content: "noindex,follow" }));
  const texto = FRASES.concat(SINON).reduce((t, x) => t.replace(x[0], x[1]), llano(q)).split(" ").filter(Boolean);
  const claves = texto.filter(w => !RELLENO.has(w)), escritas = claves.length ? claves : texto;
  let terminos = escritas.map(w => w.includes("|") ? { w, v: w.split("|") } : termino(w));
  $v.append(cargando());
  const [R, pal, ML, repes] = await Promise.all([resumen(), json("/datos/busca.json"), indiceVarias(), json("/datos/repes.json"), extras()]);
  const indice = pal ? pal.p : {};
  const txt = x => llano(x.n + " " + x.b + " " + x.t + " " + (x.cat || x.c)) + [x.b, x.t].map(s => " " + llano(s).replace(/ /g, "")).join("") + " ";
  // productos que venden varias tiendas y los de las listas de la portada: se miran todos
  const sueltos = [];
  if (ML) ML.items.forEach(([n, b, ci, ch, k, p, o, tis, id]) => {
    const ts = tis.map(j => ML.t[j]), x = { n, b, p: p / 100, o: o ? o / 100 : undefined, ts, t: ts[0], c: ML.c[ci], id, pos: [ML.c[ci], ch, k] };
    sueltos.push([x, txt(x)]);
  });
  await Promise.all(["c1", "c2", "o1", "o2", "o3"].map(async r => {
    const d = await trozo(archivo("", r)), no = new Set(repes && repes[r]);
    (d.items || []).forEach((y, pos) => { if (!no.has(pos) && y.i) { const x = prepara(y, d, "", r); sueltos.push([x, txt(x)]) } });
  }));
  // dónde sale cada palabra; si no sale en ningún sitio, es una errata: se cambia por la más parecida
  const situa = t => {
    const h = new Set;
    for (const k in indice) if (t.v.some(v => v.endsWith("=") ? k === v.slice(0, -1) : k.startsWith(v))) indice[k].forEach(i => h.add(pal.f[i]));
    t.f = h; t.n = 0; sueltos.forEach(([, s]) => { if (t.v.some(v => tiene(s, v))) t.n++ });
    return t.n || h.size;
  };
  let corregido = false, vocab;
  terminos = terminos.map(t => {
    situa(t); const hay = t.n + t.f.size; // también se corrige lo rarísimo (erratas que traen las tiendas: «zapatilals»)
    if (hay >= 6 || t.tipo || /\d/.test(t.w)) return t;
    if (!vocab) { vocab = new Map; sueltos.forEach(([, s]) => s.split(" ").forEach(w => vocab.set(w, (vocab.get(w) || 0) + 1))) }
    const otra = parecida(t.w, indice, vocab); if (!otra) return t;
    const u = termino(otra); situa(u); if (hay && u.n + u.f.size < hay * 50) return t;
    corregido = true; return u;
  });
  const buscado = corregido ? terminos.map(t => t.w).join(" ") : q;
  // pesa más la palabra rara (mafalda) que la de tipo (cómic, zapatillas…)
  terminos.forEach(t => t.peso = t.f.size || t.n ? (t.tipo ? .35 : 1) / Math.log(3 + t.f.size + t.n / 100) : 0);
  const principal = terminos.reduce((a, b) => b.peso > a.peso ? b : a, terminos[0] || { v: [], f: new Set, peso: 0 });
  const mide = (x, s) => { let peso = 0; terminos.forEach(t => { if (t.v.some(v => tiene(s, v))) peso += t.peso }); x.s = peso; x.todo = terminos.every(t => t.v.some(v => tiene(s, v)) || (t.otro && !t.otro.some(v => tiene(s, v)))); return principal.v.some(v => tiene(s, v)) };
  const ya = new Set, todo = [], algo = [];
  const guarda = x => { if (x.todo) todo.push(x); algo.push(x) };
  if (terminos.length) sueltos.forEach(([x, s]) => { if (mide(x, s) && !(x.l && ya.has(x.l))) { if (x.l) ya.add(x.l); guarda(x) } });
  const filtra = (d, cs, ref) => { const no = new Set(repes && repes[cs + "-" + ref]); (d.items || []).forEach((y, pos) => { if (no.has(pos) || !y.i || ya.has(y.l)) return; const x = prepara(y, d, cs, ref); if (mide(x, txt(x))) { ya.add(x.l); guarda(x) } }) };
  const num_ = f => +(f.match(/-(\d+)\.json$/) || [0, 0])[1], vale = f => terminos.reduce((a, t) => a + (t.f.has(f) ? t.peso : 0) + (t.v.some(v => f.startsWith(v.replace("=", ""))) ? 1 : 0), 0);
  const pend = [...principal.f].map(f => [vale(f), f]).sort((a, b) => b[0] - a[0] || num_(a[1]) - num_(b[1])).map(x => x[1]);
  const lee = async hasta => {
    let k = 0;
    while (pend.length && k < hasta) {
      const F = pend.splice(0, 6); k += F.length;
      const D = await Promise.all(F.map(f => trozo("/datos/" + f)));
      D.forEach((d, i) => { const m = F[i].match(/^(.*)-(\d+)\.json$/); filtra(d, m[1], m[2]) });
    }
  };
  if (todo.length < 48) await lee(18);
  if (!todo.length) await lee(18);
  const entero = todo.length > 0, lista = entero ? todo : algo;
  $v.textContent = "";
  const ocio = lista.some(x => /ocio-|gaming|libro|comic/i.test(x.c)) || /\b(comic|tebeo|libro|manga|juego|funko|ps[45]|switch|xbox)/.test(llano(q));
  if (corregido) $v.append(el("p", "aviso-b", T("Mostrando resultados de «" + buscado + "».", "Showing results for “" + buscado + "”.")));
  if (!lista.length) {
    $v.append(el("p", "aviso-b", T("Ahora mismo no tenemos «" + q + "» en nuestras tiendas.", "We don't have “" + q + "” in our shops right now.")), fuera(buscado, ocio, true));
    const top = await json("/datos/top.json");
    if (vigente(top)) $v.append(seccion(T("Mientras tanto, ofertas de hoy", "Meanwhile, today's deals"), rejilla(sorteo(top.dto, 12, new Set)), [T("Ver más ofertas", "More deals"), U("/ofertas")]));
    return;
  }
  if (!entero) $v.append(el("p", "aviso-b", T("No vemos ningún producto que tenga todo lo que pides en «" + q + "». Esto es lo más parecido.", "We can't find a product matching everything in “" + q + "”. These are the closest.")));
  $v.append(fuera(buscado, ocio, !entero));
  const datos = datosLista(lista.slice());
  const exacto = llano(buscado), peso = i => { const x = datos.L[i], n = llano(x.n); return (x.s || 0) * 10 + (n === exacto ? 3 : principal.v.some(v => n.startsWith(" " + v.replace("=", " "))) ? 1 : 0) };
  const L = listado(datos, { peso });
  const mas = el("button", "boton s", T("Buscar en más productos", "Search more products")); mas.type = "button";
  let puestos = lista.length;
  const carga = async hasta => { await lee(hasta); datos.mete(lista.slice(puestos)); puestos = lista.length; datos.parcial = pend.length > 0; mas.hidden = !pend.length };
  datos.parcial = pend.length > 0; mas.hidden = !pend.length;
  mas.onclick = async () => { mas.disabled = true; await carga(24); mas.disabled = false; L.refresca() };
  const pie = el("p"); pie.style.textAlign = "center"; pie.append(mas); $v.append(L.nodo, pie);
  await L.inicia();
  if (pend.length && datos.n < 600) carga(18).then(() => L.refresca());
}

async function vOfertas() {
  const ver = Q.get("ver") || "descuento";
  if (OCIO[ver]) return vOcio(ver);
  sinTitulo(T("Ofertas de hoy", "Today's deals"));
  titula(null, null, [[T("Ofertas", "Deals")]]);
  const tabs = el("div", "chips");
  [["descuento", T("Mayor descuento", "Biggest discounts")], ["bajadas", T("Han bajado", "Price drops")], ["30", T("Hasta 30 €", "Under €30")], ["cupon", T("Con cupón", "With coupon")]].forEach(([v, t]) => { const a = link("", U("/ofertas") + (v === "descuento" ? "" : "?ver=" + v), t); if (v === ver) a.setAttribute("aria-current", "page"); tabs.append(a) });
  const s = el("div", "sec"); s.append(cargando()); $v.append(tabs, s);
  const [top] = await Promise.all([json("/datos/top.json"), extras()]);
  let L = [];
  if (ver === "bajadas") L = porTurnos((PRE && PRE.b || []).map(x => ({ ...x, t: x.t || x.b, c: slug(x.cat || "Otros"), r: "x" })), x => x.c);
  else if (ver === "cupon") { const R = await Promise.all(["c1", "c2", "o1", "o3"].map(async r => { const d = await trozo(archivo("", r)); return d.items.map(x => prepara(x, d, "", r)) })); L = porTurnos(R.flat().concat(vigente(top) ? top.dto : []).filter(x => { const c = mejorCupon(x); return c && !c.envio && x.i }), x => x.t) }
  else L = vigente(top) ? (ver === "30" ? top.bara : top.dto) : [];
  s.textContent = "";
  s.append(L.length ? porTandas(L, tarjeta, el("div", "rej"), 24) : vacio(T("Ahora mismo no hay ofertas en este apartado.", "No deals in this section right now.")));
}

async function vComparar() {
  sinTitulo(T("Comparador de precios", "Price comparison"));
  titula(null, null, [[T("Comparador", "Price comparison")]]);
  $v.append(cargando()); const [R, C] = await Promise.all([resumen(), comparados(), extras()]); $v.textContent = "";
  if (!R || !C) { $v.append(vacio(T("La comparación de hoy todavía no está lista.", "Today's comparison isn't ready yet."))); return }
  titula(null, T(num(C.comparables) + " productos se venden en varias tiendas y en " + num(C.distinto) + " el precio cambia según dónde compres. Precios del " + fecha(C.fecha) + ", sin gastos de envío.", num(C.comparables) + " products are sold by several shops and " + num(C.distinto) + " of them change price depending on where you buy. Prices as of " + fecha(C.fecha) + ", shipping not included."));
  const dentro = el("div", "chips");
  R.cats.filter(c => c.cmp).sort((a, b) => b.cmp - a.cmp).forEach(c => { const a = link("", U("/ofertas-" + c.id) + "?comp=1", nombreCat(c)); a.append(el("small", "", num(c.cmp))); dentro.append(a) });
  $v.append(seccion(T("Todo lo comparable, por categoría", "Everything you can compare, by category"), dentro));
  const cat = Q.get("cat") || "", tabs = el("div", "chips"), hay = new Set(C.items.map(x => x.c));
  [["", T("Todo", "All")], ...R.cats.filter(c => hay.has(c.id)).map(c => [c.id, nombreCat(c)])].forEach(([k, t]) => { const a = link("", U("/comparar") + (k ? "?cat=" + k : ""), t); if (k === cat) a.setAttribute("aria-current", "page"); tabs.append(a) });
  const propios = C.items.filter(x => x.c === cat), L = cat ? propios : porTurnos(C.items, x => x.c), s = seccion(T("Las mayores diferencias entre tiendas", "Biggest gaps between shops"), tabs);
  s.append(porTandas(L, filaDif, el("div", "cmpl"), 30)); $v.append(s);
}

async function vTiendas() {
  const nombre = Q.get("t");
  sinTitulo(T("Tiendas", "Shops"));
  $v.append(cargando());
  const [R] = await Promise.all([resumen(), extras()]); $v.textContent = "";
  if (!R) return;
  const v = nombre && R.tiendas[nombre];
  if (!v) {
    titula(null, T(Object.keys(R.tiendas).length + " tiendas con productos publicados hoy.", Object.keys(R.tiendas).length + " shops with products listed today."), [[T("Tiendas", "Shops")]]);
    $v.append(tdsTiendas(Object.entries(R.tiendas))); return;
  }
  titula(T("Ofertas de " + nombre, nombre + " deals"), num(v.n) + " " + T("productos en nuestro catálogo. Elige una categoría para filtrarlos y ordenarlos.", "products in our catalogue. Pick a category to filter and sort them."), [[T("Tiendas", "Shops"), U("/tiendas")], [nombre]]);
  document.title = T("Ofertas de " + nombre, nombre + " deals") + " | UnBuenPrecio";
  const chips = el("div", "chips");
  Object.entries(v.cats).forEach(([k, n]) => { const c = R.cats.find(c => c.id === k); if (!c) return; const a = link("", U("/ofertas-" + k) + "?tienda=" + encodeURIComponent(nombre), nombreCat(c)); a.append(el("small", "", num(n))); chips.append(a) });
  $v.append(chips);
  const d = await json("/datos/t-" + v.s + ".json");
  if (vigente(d) && d.items.length) {
    const cp = (CUP.get(claveT(d.items[0].l)) || []).filter(c => c.code);
    if (cp.length) { const g = el("div", "cup sec"); cp.slice(0, 3).forEach(c => { const a = el("article"), b = el("button", "boton s", T("Copiar ", "Copy ") + c.code); b.type = "button"; b.onclick = () => copia(b, c.code); a.append(el("b", "", c.tit), el("small", "", c.nota), b); g.append(a) }); $v.append(g) }
    $v.append(seccion(T("Destacados de la tienda", "Shop highlights"), rejilla(d.items)));
  }
}

async function vFicha() {
  const [, , cs, ref, h] = RUTA.split("/");
  $v.append(cargando());
  const [R] = await Promise.all([resumen(), extras()]);
  const busca = async (archivoU, c, r) => { const d = await trozo(archivoU), x = d.items.find(x => ident(x) === h) || d.items.find(x => x.hv === h); return x && prepara(x, d, c, r) };
  let x = null, datos = null, idx = -1;
  if (ref !== "x") x = await busca(archivo(cs, ref), /^m?\d+$/.test(ref) ? cs : "", ref);
  if (!x) {
    const H = await json("/datos/h-" + cs + ".json"), k = H ? H.indexOf(h) : -1;
    if (k >= 0) { datos = await datosCategoria(cs); if (datos) x = (await datos.carga([k]))[0] }
  }
  let it = x ? POR.get(x.l) : CMP && CMP.items.find(it => it.o.some(o => huella(o.l) === h));
  if (!x && it) x = comoOferta(it);
  // Los de «Han bajado» que no están en ningún índice: la ficha sale de los datos de la propia bajada.
  if (!x) { const q = PRE && PRE.b && PRE.b.find(q => huella(q.l) === h); if (q) x = prepara({ ...q, p: +q.p }, {}, cs, "x") }
  const F = x && x.id ? await trozo("/datos/f-" + x.c + "-" + x.r.slice(1) + ".json") : null, det = F && F.items[x.id];
  if (det) it = null;
  $v.textContent = "";
  if (!x) {
    titula(T("Este producto ya no está disponible", "This product is no longer available"), T("La tienda lo ha retirado o ha cambiado su enlace.", "The shop removed it or changed its link."), [[T("Producto", "Product")]]);
    document.head.append(Object.assign(el("meta"), { name: "robots", content: "noindex" }));
    const q = decodeURIComponent(RUTA.split("/")[5] || "").split("-").slice(0, 3).join(" ");
    $v.append(vacio("", link("boton", U("/") + "?q=" + encodeURIComponent(q), T("Buscar parecidos", "Find similar products")))); return;
  }
  const cat = R && R.cats.find(c => c.id === x.c);
  const tema = cs.startsWith("ocio-") && OCIO[cs.slice(5)];
  titula("", "", tema ? [[T("Ofertas", "Deals"), U("/ofertas")], [T(...tema.nombre), U("/ofertas") + "?ver=" + cs.slice(5)]] : [[T("Categorías", "Categories"), U("/categorias")], cat ? [nombreCat(cat), U("/ofertas-" + cat.id)] : [x.b]]);
  $h.parentNode.hidden = false; $h.hidden = true;
  document.title = x.n + T(": precio", ": price") + " | UnBuenPrecio";
  const f = el("article", "ficha"), izq = el("div", "foto"), der = el("div");
  const im = foto(x); im.loading = "eager"; im.fetchPriority = "high"; im.width = im.height = 600; im.src = ancho(x.i.replace("w=200&h=200", "w=600&h=600"), 800); izq.append(im); version(x, izq);
  if (pc(x) > 0) izq.append(el("em", "dto", "−" + pc(x) + "%"));
  izq.append(corazon(x));
  der.append(tienda(x), el("h1", "", x.n), el("p", "nota", T("Marca: ", "Brand: ") + x.b), precio(x), el("span", "dic", dicho(x, true)));
  if (det) der.append(el("p", "resumen", T("En " + x.k + " tiendas" + (det.v.length > 1 ? " y " + det.v.length + " tallas o versiones" : ""), "In " + x.k + " shops" + (det.v.length > 1 ? " and " + det.v.length + " sizes or versions" : ""))));
  der.append(afil("boton", x.l, T("Ver en " + x.t, "Go to " + x.t)));
  const cp = ficha_cupon(x); if (cp) der.append(cp);
  if (det) der.append(ofertasDe(det, F));
  der.append(el("p", "nota", T("El precio final, el envío y la disponibilidad son los de la tienda. Enlace de afiliado.", "Final price, shipping and availability are set by the shop. Affiliate link.") + (x.c === "neumaticos" ? T(" La ecotasa se suma aparte.", " Eco fee is added on top.") : "")));
  if (it) {
    const ul = el("ul", "tabla");
    it.o.forEach(o => { const li = el("li"), n = el("span", "", o.t), p = el("b", "", eur(o.p)); if (o.a) p.append(el("s", "", eur(o.a))); if (o.e) n.append(el("small", "", "+ " + eur(o.e) + T(" de envío", " shipping"))); li.append(n, p, afil("boton s", o.l, T("Ver", "View"))); ul.append(li) });
    der.append(el("h2", "", T("Dónde comprarlo", "Where to buy it")), ul, el("p", "nota", T("Mismo código EAN. Precios del " + fecha(CMP.fecha) + ", sin gastos de envío salvo donde se indica.", "Same EAN code. Prices as of " + fecha(CMP.fecha) + ", shipping not included unless shown.")));
  }
  der.append(el("h2", "", T("Evolución del precio", "Price history")), grafica(x.l, det && det.h ? serieFicha(det.h) : x.ev ? visto(x, R && R.fecha) : null, { p: +x.p, f: R && R.fecha }));
  if (det && (det.d || det.s)) {
    der.append(el("h2", "", T("Descripción", "Description")));
    if (det.s) der.append(el("p", "", det.s));
    if (det.d) der.append(el("p", "desc", det.d));
    der.append(el("p", "nota", T("Texto publicado por la tienda.", "Text published by the shop.")));
  }
  f.append(izq, der); $v.append(f);
  if (cat) {
    datos = datos || await datosCategoria(cat.id);
    if (!datos) return;
    const m = datos.marcas.indexOf(x.b), dto = i => datos.o[i] ? 1 - datos.p[i] / datos.o[i] : 0, ids = [];
    for (let i = 0; i < datos.n; i++) if (datos.m[i] === m) ids.push(i);
    ids.sort((a, b) => dto(b) - dto(a));
    const otros = (await datos.carga(ids.slice(0, 14))).filter(y => y && y.l !== x.l && y.n !== x.n).slice(0, 10);
    if (otros.length) $v.append(seccion(T("Más de " + x.b, "More from " + x.b), rejilla(otros), [T("Ver todo", "See all"), U("/ofertas-" + cat.id) + "?marca=" + encodeURIComponent(x.b)]));
  }
}

// Tallas o versiones (cada una con su EAN) y sus tiendas, de la más barata a la más cara.
function ofertasDe(det, F) {
  const d = el("section", "ofertas"), chips = el("div", "chips tallas"), ul = el("ul", "tabla"), nota = el("p", "nota");
  d.append(el("h2", "", T("Comparar precios", "Compare prices")));
  let sel = 0;
  det.v.forEach((v, i) => { const w = det.v[sel]; if (v[2].length > w[2].length || (v[2].length === w[2].length && v[2][0][1] < w[2][0][1])) sel = i });
  const pinta = () => {
    ul.textContent = ""; const [talla, ean, filas] = det.v[sel];
    filas.forEach(([t, p, o, e, c]) => {
      const nombre = F.t[t], l = enlace(c), li = el("li"), n = el("span", "quien"), pre = el("b", "", eur(p));
      n.append(logo(nombre, l), el("span", "", nombre));
      n.lastChild.append(el("small", "", e ? ("+ " + eur(e) + T(" de envío · total ", " shipping · total ") + eur(p + e)).replace(/ €/g, "\u00a0€") : T("Envío: míralo en la tienda", "Shipping: check the shop")));
      if (o) pre.append(el("s", "", eur(o)));
      li.append(n, pre, afil("boton s", l, T("Ir a la tienda", "Go to shop"))); ul.append(li);
    });
    nota.textContent = T("Mismo código EAN " + ean + (talla ? " (talla " + talla + ")" : "") + " en " + filas.length + (filas.length > 1 ? " tiendas" : " tienda") + ". Precios del " + fecha(F.fecha) + ".", "Same EAN code " + ean + (talla ? " (size " + talla + ")" : "") + " in " + filas.length + (filas.length > 1 ? " shops" : " shop") + ". Prices as of " + fecha(F.fecha) + ".");
    [...chips.children].forEach((b, i) => b.setAttribute("aria-pressed", i === sel));
  };
  if (det.v.length > 1) {
    det.v.forEach(([talla, ean, filas], i) => { const b = el("button", "", talla || ean); b.type = "button"; b.append(el("small", "", eur(filas[0][1]))); b.onclick = () => { sel = i; pinta() }; chips.append(b) });
    d.append(el("p", "nota", T("Elige talla o versión:", "Pick a size or version:")), chips);
  }
  pinta(); d.append(ul, nota); return d;
}

async function vGuardados() {
  sinTitulo(T("Guardados y alertas", "Saved and alerts"));
  titula(null, T("Se guardan solo en este navegador.", "Saved only in this browser."), [[T("Guardados y alertas", "Saved and alerts")]]);
  $v.append(cargando()); await extras(); $v.textContent = "";
  const L = guardados().map(v => ({ ...v, c: v.c || slug(v.cat || "Otros"), r: v.r || "x" }));
  const hoy = await Promise.all(L.map(async v => { if (v.r === "x") return null; const d = await trozo(archivo(v.c, v.r)), q = v.id || huella(v.l), a = d.items.find(a => ident(a) === q) || d.items.find(a => a.hv === q); return a ? prepara(a, d, /^m?\d+$/.test(v.r) ? v.c : "", v.r) : null }));
  const g = L.length ? rejilla(L) : null;
  if (g) L.forEach((v, i) => {
    const c = g.children[i], y = hoy[i], p = y ? +y.p : null, ev = evolucion(y || { l: v.l }), viejo = c.querySelector(".ev");
    if (viejo) viejo.remove();
    if (ev) c.querySelector(".dic").after(ev);
    if (p != null && Math.abs(p - v.p) >= .005) c.querySelector(".dic").textContent = (p < v.p ? T("↘ Ha bajado a ", "↘ Now down to ") : T("Ahora ", "Now ")) + eur(p) + T(" desde que lo guardaste", " since you saved it");
  });
  $v.append(g ? g : vacio(T("Todavía no has guardado nada. Pulsa el corazón de un producto para tenerlo aquí.", "Nothing saved yet. Tap the heart on a product to keep it here."), link("boton", U("/ofertas"), T("Ver ofertas", "See deals"))));
  if (L.length) $v.append(el("p", "nota", T("Precio del día en que lo guardaste; ábrelo para ver el de hoy.", "Price on the day you saved it; open it to see today's.")));
  await montaAlertas();
}

async function vRebajas() {
  sinTitulo(T("Rebajas de enero", "January sales"));
  $v.append(cargando());
  const [R, top] = await Promise.all([resumen(), json("/datos/top.json"), extras()]); $v.textContent = "";
  if (!R) return;
  titula(null, null, [[T("Rebajas de enero", "January sales")]]);
  const chips = el("div", "chips");
  R.cats.filter(c => c.reb).sort((a, b) => b.reb - a.reb).forEach(c => { const a = link("", U("/ofertas-" + c.id) + "?dto=1", nombreCat(c)); a.append(el("small", "", num(c.reb))); chips.append(a) });
  if (vigente(top)) $v.append(seccion(T("Las mayores rebajas", "Biggest reductions"), porTandas(top.dto.filter(x => !cruzada(x)), tarjeta, el("div", "rej"), 12)));
  $v.append(seccion(T(num(R.reb) + " productos rebajados", num(R.reb) + " products on sale"), chips));
}

(function () {
  const q = (Q.get("q") || "").trim(), s = Q.get("s");
  // direcciones antiguas
  if (RUTA === "/" && s) return location.replace(U("/categorias"));
  const ancla = { "#comparar": "/comparar", "#tiendas": "/tiendas", "#categorias": "/categorias", "#explora": "/ofertas", "#alertas": "/guardados" }[location.hash];
  if (RUTA === "/" && ancla) return location.replace(U(ancla));
  if (RUTA === "/") return llano(q).trim() ? vBusqueda(q) : vPortada();
  if (RUTA === "/categorias") return vCategorias();
  if (RUTA === "/ofertas") return vOfertas();
  if (RUTA === "/comparar") return vComparar();
  if (RUTA === "/tiendas") return vTiendas();
  if (RUTA === "/guardados") return vGuardados();
  if (RUTA === "/rebajas-enero") return vRebajas();
  if (RUTA.startsWith("/p/")) return vFicha();
  if (RUTA.startsWith("/ofertas-")) return vCategoria(RUTA.slice(9));
  return vPortada();
})();
