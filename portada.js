// Portada: categorías con foto, selecciones, comparación entre tiendas y lista para explorar.
// Usa lo que define index.html (I, st, c, card, eur, pc, buscar…), así que solo se llama con la página ya cargada.
let CMP = null, PRE = null; const POR = new Map();
const vigente = d => d && !(Date.now() - new Date(d.fecha) > 7 * 864e5);
const cargaComparar = () => Promise.all(["/comparar.json", "/precios.json"].map(u => fetch(u).then(r => r.ok ? r.json() : null).catch(() => null)).concat(fetch("/cupones").then(r => r.ok ? r.text() : "").catch(() => ""))).then(([d, p, cup]) => {
  leeCupones(cup);
  if (vigente(d)) { CMP = d; d.items.forEach(it => it.o.forEach(o => POR.set(o.l, it))) }
  if (vigente(p)) PRE = p;
});
const corta = f => f.slice(8) + "/" + f.slice(5, 7);
// Precios observados de un producto: solo días en que de verdad se vio. Nada estimado.
function serie(l) {
  const s = PRE && PRE.p[huella(l)];
  return s ? s.map((p, i) => [i, p, PRE.dias[i]]).filter(v => v[1] != null) : [];
}
// La rayita de precio: escalones entre los precios observados y un punto en el de hoy.
function rayita(x, alto) {
  const d = el("span", "ry"), s = serie(x.l);
  if (s.length < 2) { d.append(el("small", "", "Sin cambios vistos")); return d }
  const H = alto || 26, ps = s.map(v => v[1]), mn = Math.min(...ps), mx = Math.max(...ps), ini = s[0][0], fin = s[s.length - 1][0];
  const X = i => 2 + 92 * (i - ini) / (fin - ini || 1), Y = p => mx - mn < .005 ? H / 2 : 4 + (H - 8) * (mx - p) / (mx - mn);
  let t = "M" + X(ini) + " " + Y(s[0][1]);
  for (let k = 1; k < s.length; k++) t += "H" + (X(s[k - 1][0]) + X(s[k][0])) / 2 + "V" + Y(s[k][1]) + "H" + X(s[k][0]);
  const txt = "Precio del " + corta(s[0][2]) + " al " + corta(s[s.length - 1][2]) + ": " + eur(s[0][1].toFixed(2)) + " → " + eur(s[s.length - 1][1].toFixed(2));
  d.innerHTML = '<svg viewBox="0 0 100 ' + H + '" preserveAspectRatio="none" role="img"><path d="' + t + '" vector-effect="non-scaling-stroke"/></svg><i style="left:' + X(fin) + '%;top:' + Y(s[s.length - 1][1]) / H * 100 + '%"></i>';
  d.firstChild.setAttribute("aria-label", txt); d.title = txt;
  return d;
}
// Qué se puede decir del precio con lo observado.
function dicho(x) {
  const s = serie(x.l);
  if (s.length > 1) {
    const hoy = s[s.length - 1][1], ayer = s[s.length - 2][1], ps = s.map(v => v[1]);
    if (hoy < ayer - .005) return ["baja", "↘ Ha bajado " + eur((ayer - hoy).toFixed(2))];
    if (s.length >= 7 && hoy <= Math.min(...ps) + .005 && Math.max(...ps) > hoy + .005) return ["baja", "↘ Mínimo en " + s.length + " días"];
  }
  return null;
}
// Logo de la tienda (el que publica Awin) y, si no hay, su inicial.
function tienda(x) {
  const e = el("span", "pc-t"), m = /awin1\.com.*[?&]m=(\d+)/.exec(x.l), ini = el("span", "lg-i", (x.tienda || x.b || "?").trim().charAt(0).toUpperCase());
  if (m) { const im = el("img", "lg-t"); im.loading = "lazy"; im.alt = ""; im.src = "https://ui.awin.com/images/upload/merchant/profile/" + m[1] + ".png"; im.onerror = () => im.replaceWith(ini); e.append(im) } else e.append(ini);
  e.append(el("span", "", x.tienda || x.b));
  return e;
}
// Mis guardados: solo en este navegador.
const GUARDA = "ubp_guardados";
function guardados() { try { const a = JSON.parse(localStorage.getItem(GUARDA) || "[]"); return Array.isArray(a) ? a.filter(x => x && x.l && x.n) : [] } catch (e) { return [] } }
function cuentaGuardados() { const n = document.querySelector("#mg b"); if (n) n.textContent = guardados().length }
function corazon(x) {
  const b = el("button", "fav"); b.type = "button";
  const pinta = () => { const s = guardados().some(g => g.l === x.l); b.textContent = s ? "♥" : "♡"; b.setAttribute("aria-pressed", s); b.setAttribute("aria-label", s ? "Quitar de guardados" : "Guardar producto") };
  b.onclick = e => {
    e.preventDefault(); e.stopPropagation();
    let a = guardados();
    if (a.some(g => g.l === x.l)) a = a.filter(g => g.l !== x.l);
    else a.unshift({ n: x.n, b: x.b, i: x.i, l: x.l, p: x.p, o: x.o, t: x.tienda, cat: x.cat, f: new Date().toISOString().slice(0, 10) });
    try { localStorage.setItem(GUARDA, JSON.stringify(a.slice(0, 200))) } catch (err) { return }
    pinta(); cuentaGuardados();
  };
  pinta(); return b;
}
function verGuardados() {
  turno++; quitar(); coloca(); c.textContent = "";
  const L = guardados(), s = sec("Mis guardados · " + L.length, [], "gr"), g = s.querySelector(".gr"), hoy = new Map(I.map(x => [x.l, x]));
  L.forEach(v => { const x = hoy.get(v.l) || { ...v, tienda: v.t, visto: v.f }; const a = card(x); if (x.visto) a.append(el("u", "", "Precio visto el " + corta(x.visto))); g.append(a) });
  if (!L.length) s.append(el("div", "emp", "Todavía no has guardado nada. Pulsa el corazón de un producto para tenerlo aquí."));
  const v = el("button", "al-volver", "Volver a todas las ofertas"); v.type = "button"; v.onclick = () => { history.replaceState(null, "", location.pathname); draw(); scrollTo(0, 0) };
  s.append(v); c.append(s); s.style.scrollMarginTop = "130px"; s.scrollIntoView();
}
function vistaRapida(x) {
  let d = document.getElementById("cmp");
  if (!d) { d = el("dialog", "cmp"); d.id = "cmp"; d.onclick = e => { if (e.target === d) d.close() }; document.body.append(d) }
  d.textContent = "";
  const q = el("button", "cmp-x", "✕"); q.type = "button"; q.setAttribute("aria-label", "Cerrar"); q.onclick = () => d.close();
  const im = el("img", "vr-f"); im.src = x.i; im.alt = x.n;
  const p = desde(el("b", "pc-p", eur(x.p)), x); if (x.o) p.append(el("s", "", eur(x.o)));
  const s = serie(x.l), pie = s.length > 1 ? "Precios vistos entre el " + corta(s[0][2]) + " y el " + corta(s[s.length - 1][2]) + "." : "No hemos visto cambios en su precio desde que lo seguimos.";
  d.append(q, tienda(x), el("h2", "pn", x.n), im, p, rayita(x, 60), ficha_cupon(x) || "", el("p", "nota", pie + " El precio final es el de la tienda. Enlace de afiliado."), accion(x, "pc-b"));
  d.showModal();
}
// Menú de categorías con subcategorías.
function menuCategorias() {
  const det = document.getElementById("mcat"), caja = det.querySelector(".drop"), ing = document.documentElement.lang === "en" ? "/en" : "";
  caja.textContent = "";
  const cab = el("div", "mc-h"), f = el("input"); f.type = "search"; f.placeholder = "Filtrar categorías"; f.setAttribute("aria-label", "Filtrar categorías");
  const todas = el("a", "mc-t", "Ver todas las categorías →"); todas.href = ing + "/#categorias"; todas.onclick = () => det.open = false;
  const x = el("button", "cmp-x", "✕"); x.type = "button"; x.setAttribute("aria-label", "Cerrar"); x.onclick = () => det.open = false;
  cab.append(f, todas, x);
  const g = el("div", "mc-g"), url = k => ing + "/ofertas-" + llano(k).trim().replace(/ /g, "-");
  SUB.forEach((grupo, i) => {
    const col = el("div", "mc-c"), h = el("a", "mc-n"); h.href = url(grupo.i);
    h.innerHTML = '<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (ICO[grupo.i] || ICO.Otros) + '"/></svg></span>';
    h.append(el("b", "", grupo.t)); col.append(h);
    grupo.s.forEach((s, j) => { const a = el("a", "mc-s", s[0]); a.href = "/?s=" + i + "." + j; a.onclick = e => { if (ing) return; e.preventDefault(); det.open = false; history.replaceState(null, "", "/?s=" + i + "." + j); if (listo) subcategoria(i + "." + j) }; if (ing) a.href = ing + "/?s=" + i + "." + j; col.append(a) });
    g.append(col);
  });
  f.oninput = () => {
    const w = llano(f.value).trim();
    g.querySelectorAll(".mc-c").forEach((col, i) => {
      const delGrupo = !w || llano(SUB[i].t).includes(w); let hay = delGrupo;
      col.querySelectorAll(".mc-s").forEach((a, j) => { const v = delGrupo || llano(SUB[i].s[j][0] + " " + a.textContent).includes(w); a.hidden = !v; hay = hay || v });
      col.hidden = !hay;
    });
  };
  caja.append(cab, g);
}
function subcategoria(id) {
  const [i, j] = String(id).split(".").map(Number), s = SUB[i] && SUB[i].s[j];
  if (!s) return;
  const ws = s[1].split(" ").map(w => w.split("|").map(v => raiz(llano(v).trim())).join("|"));
  buscar(s[0], false, { ws, re: s[2] ? new RegExp(s[2], "i") : null, cats: s[3], titulo: document.documentElement.lang === "en" ? s[0] : s[0] });
}
// Selecciones que salen del historial.
const bajadas = () => (PRE ? PRE.b || [] : []).map(x => ({ ...x, tienda: x.t || x.b, cat: x.cat || "Otros" }));
const esNuevo = x => { const s = serie(x.l); return s.length === 1 && s[0][0] === PRE.dias.length - 1 };
function verSeleccion(cual) {
  const b = [...document.querySelectorAll(".sel-r .tabs button")].find(b => b.dataset.k === cual);
  if (!b) { turno++; history.replaceState(null, "", location.pathname); quitar() }
  const t = [...document.querySelectorAll(".sel-r .tabs button")].find(b => b.dataset.k === cual);
  if (t) { t.click(); t.closest("section").scrollIntoView() }
}
const fechaES = f => f.split("-").reverse().join("/");
const enlace = (cl, l, txt) => { const a = el("a", cl, txt); a.href = l; a.target = "_blank"; a.rel = "sponsored noopener"; return a };
const dif = it => +(it.o[it.o.length - 1].p - it.o[0].p).toFixed(2);
// Un producto de la comparación visto como oferta normal (la tienda más barata).
const comoOferta = it => { const o = it.o[0]; return { n: it.n, b: it.b, i: it.i, l: o.l, p: o.p, o: o.a, t: o.t, tienda: o.t, cat: it.cat } };

// Todas las tiendas donde está el mismo producto.
function abreComparacion(it) {
  let d = document.getElementById("cmp");
  if (!d) { d = el("dialog", "cmp"); d.id = "cmp"; d.onclick = e => { if (e.target === d) d.close() }; document.body.append(d) }
  d.textContent = "";
  const x = el("button", "cmp-x", "✕"); x.type = "button"; x.setAttribute("aria-label", "Cerrar"); x.onclick = () => d.close();
  const cab = el("div", "cmp-h"), im = el("img"); im.src = it.i; im.alt = it.n; cab.append(im, el("h2", "pn", it.n));
  const lista = el("ul");
  it.o.forEach((o, k) => {
    const li = el("li", k ? "" : "best"), t = el("span", "cmp-t", o.t), p = el("b", "", eur(o.p));
    if (o.a) p.append(el("s", "", eur(o.a)));
    if (o.e) t.append(el("small", "", "+ " + eur(o.e) + " de envío"));
    const cp = etiqueta({ l: o.l, p: o.p, o: o.a, n: it.n, b: it.b });
    if (cp) t.append(cp);
    li.append(t, p, enlace("pc-b", o.l, "Ver en la tienda"));
    lista.append(li);
  });
  d.append(x, cab, lista, el("p", "nota", "Mismo producto (mismo código EAN). Precios del catálogo del " + fechaES(CMP.fecha) + ". Sin gastos de envío salvo donde se indica. El precio final es el de la tienda. Enlaces de afiliado."));
  d.showModal();
}
function accion(x, cl) {
  const it = POR.get(x.l);
  if (!it) return enlace(cl, x.l, x.o ? "Ver oferta" : "Ver producto");
  const b = el("button", cl + " cmpb", "Comparar " + it.o.length + " tiendas"); b.type = "button"; b.onclick = () => abreComparacion(it);
  return b;
}
function foto(x, cl) {
  const im = el("img", cl); im.loading = "lazy"; im.src = im.dataset.u = x.i; im.alt = x.n; vigila(im, x); return im;
}
function ficha(x) {
  const a = el("article", "pc"), l = enlace("pc-l", x.l), it = POR.get(x.l);
  a._x = x;
  if (x.o) l.append(el("em", "", "-" + pc(x) + "%"));
  const p = desde(el("b", "pc-p", eur(x.p)), x);
  if (x.o) p.append(el("s", "", eur(x.o)));
  const d = dicho(x), nota = d ? d[1] : it && dif(it) > 0 && +x.p === +it.o[0].p ? eur(dif(it).toFixed(2)) + " menos que en otra tienda" : x.o ? "Ahorras " + eur((x.o - x.p).toFixed(2)) : "Precio publicado";
  l.append(foto(x), tienda(x), el("span", "pn", x.n), rayita(x), p, el("u", "", nota));
  a.append(l, corazon(x), etiqueta(x) || "", accion(x, "pc-b"));
  return a;
}
function fila(x) {
  const a = el("article", "pf"), l = enlace("pf-i", x.l);
  a._x = x;
  if (x.o) l.append(el("em", "", "-" + pc(x) + "%"));
  l.append(foto(x)); l.setAttribute("aria-label", x.n);
  const info = el("div", "pf-d"), d = dicho(x);
  info.append(tienda(x), enlace("pn", x.l, x.n), el("small", "", d ? d[1] : x.o ? "Ahorras " + eur((x.o - x.p).toFixed(2)) : "Precio publicado"), rayita(x));
  const p = desde(el("b", "pf-p", eur(x.p)), x);
  if (x.o) p.append(el("s", "", eur(x.o)));
  const acc = el("div", "pf-a"), v = el("button", "vr", "Vista rápida"); v.type = "button"; v.onclick = () => vistaRapida(x);
  acc.append(accion(x, "pc-b"), v);
  const cp = etiqueta(x); if (cp) info.append(cp);
  a.append(l, info, p, acc, corazon(x));
  return a;
}
function bloque(id, titulo, extra) {
  const s = el("section", "pt"), h = el("div", "pt-h");
  s.id = id;
  h.append(el("h2", "", titulo));
  if (extra) h.append(extra);
  s.append(h);
  return s;
}
function pestanas(lista, pinta, etiqueta) {
  const n = el("div", "tabs"); n.setAttribute("role", "group"); n.setAttribute("aria-label", etiqueta);
  lista.forEach(([t, v], k) => {
    const b = el("button", "", t); b.type = "button"; b.dataset.k = v; b.setAttribute("aria-pressed", !k);
    b.onclick = () => { n.querySelectorAll("button").forEach(o => o.setAttribute("aria-pressed", o === b)); pinta(v) };
    n.append(b);
  });
  return n;
}
function irA(cat) { turno++; st.cat = cat; shown = 48; draw(); scrollTo(0, 0) }
// Una oferta por marca primero, para que las filas no salgan monotemáticas.
// Reparte por categorías: que los neumáticos (muy repetidos entre tiendas) no lo llenen todo.
function porCategoria(L) {
  const m = new Map; L.forEach(x => { if (!m.has(x.cat)) m.set(x.cat, []); m.get(x.cat).push(x) });
  const q = [...m.values()], out = [];
  for (let i = 0; out.length < L.length; i++) q.forEach(a => { if (a[i]) out.push(a[i]) });
  return out;
}
function variadas(L, n) {
  const ya = new Set, a = [], b = [];
  for (const x of L) { if (ya.has(x.b)) b.push(x); else { ya.add(x.b); a.push(x) } if (a.length >= n) break }
  return a.concat(b).slice(0, n);
}
let DESTACADOS = null, MEZCLA = null;
function portada() {
  const rebajas = I.filter(x => x.o && !x.mal), ahorro = x => x.o - x.p;
  // 1) Categorías con foto de producto.
  const cats = el("nav", "pcats"); cats.setAttribute("aria-label", "Categorías");
  ORDEN.filter(k => k !== "Otros" && total(k)).forEach(k => {
    const b = el("button"), x = rebajas.filter(y => y.cat === k && !y.extra).sort((a, z) => pc(z) - pc(a))[0]; b.type = "button";
    const circulo = el("span", "ci");
    if (x) { const im = el("img"); im.loading = "lazy"; im.src = x.i; im.alt = ""; im.onerror = () => im.remove(); circulo.append(im) }
    else circulo.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (ICO[k] || ICO.Otros) + '"/></svg>';
    b.append(circulo, el("small", "", k)); b.onclick = () => irA(k); cats.append(b);
  });
  cats.id = "categorias"; c.append(cats);
  // 2) Selecciones. Las destacadas cambian en cada visita.
  if (!DESTACADOS) { const [top, resto] = sortea(); DESTACADOS = top.concat(resto.slice(0, 8)) }
  const reparto = CMP ? porCategoria(CMP.items) : [], comparados = variadas(reparto.map(comoOferta), 60);
  const sel = {
    dest: DESTACADOS,
    euros: variadas(rebajas.slice().sort((a, b) => ahorro(b) - ahorro(a)), 18),
    bara: variadas(rebajas.filter(x => x.p <= 30).sort((a, b) => pc(b) - pc(a)), 18),
    comp: comparados.slice(0, 18),
    cup: variadas(baraja(I.filter(x => !x.mal && mejorCupon(x) && !mejorCupon(x).envio)), 30),
    baj: PRE ? bajadas().slice(0, 30) : [],
    nue: PRE ? variadas(baraja(rebajas.filter(esNuevo)), 30) : []
  };
  const opciones = [["Destacados", "dest"], ["Mayor ahorro", "euros"], ["Hasta 30 €", "bara"]];
  if (comparados.length) opciones.push(["En varias tiendas", "comp"]);
  if (sel.baj.length) opciones.splice(1, 0, ["Han bajado", "baj"]);
  if (sel.nue.length) opciones.push(["Novedades", "nue"]);
  if (sel.cup.length >= 6) opciones.push(["Con cupón", "cup"]);
  const s1 = el("section", "pt sel-r"), rail = el("div", "rail");
  const pinta = k => { rail.textContent = ""; sel[k].forEach(x => { if (!x.mal) rail.append(ficha(x)) }); rail.scrollLeft = 0 };
  s1.append(pestanas(opciones, pinta, "Selección de ofertas"), rail);
  pinta("dest"); c.append(s1);
  // 3) Cuánto ahorras al comparar.
  if (CMP && CMP.items.length) {
    const s = bloque("comparar", "Cuánto ahorras al comparar", el("small", "", num(CMP.comparados) + " productos con precio distinto según la tienda"));
    const g = el("div", "duo"), tabla = el("div", "tabla"), lado = el("aside", "caja");
    const cab = el("div", "tr th"); ["Mismo producto", "Más barato en", "En otra tienda", "Diferencia"].forEach(t => cab.append(el("span", "", t))); tabla.append(cab);
    let puestos = 0;
    const L = variadas(reparto, 60);
    const pon = n => {
      for (; n > 0 && puestos < L.length; n--) {
        const it = L[puestos++], r = el("div", "tr"), prod = el("button", "tp"); prod.type = "button"; prod.onclick = () => abreComparacion(it);
        const im = el("img"); im.loading = "lazy"; im.src = it.i; im.alt = ""; prod.append(im, el("span", "pn", it.n));
        const precio = o => { const a = enlace("tc-p", o.l); a.append(el("small", "", o.t), el("b", "", eur(o.p))); return a };
        const d = el("button", "dif", eur(dif(it).toFixed(2)) + " ›"); d.type = "button"; d.setAttribute("aria-label", "Comparar " + it.n); d.onclick = () => abreComparacion(it);
        r.append(prod, precio(it.o[0]), precio(it.o[it.o.length - 1]), d); tabla.append(r);
      }
    };
    pon(5);
    const mas = el("button", "suave", "Ver más comparaciones"); mas.type = "button"; mas.onclick = () => { pon(10); if (puestos >= L.length) mas.remove() };
    const izq = el("div"); izq.append(tabla, mas, el("p", "nota", "Mismo producto (mismo EAN). Precios del " + fechaES(CMP.fecha) + ", sin gastos de envío; el precio final es el de la tienda."));
    lado.append(el("h3", "", "En más tiendas"));
    const marcasVistas = new Set;
    CMP.items.slice().sort((a, b) => b.o.length - a.o.length || dif(b) - dif(a)).filter(it => !marcasVistas.has(it.b) && marcasVistas.add(it.b)).slice(0, 4).forEach(it => {
      const b = el("button", "mini"); b.type = "button"; b.onclick = () => abreComparacion(it);
      const im = el("img"); im.loading = "lazy"; im.src = it.i; im.alt = "";
      const t = el("span"); t.append(el("span", "pn", it.n), el("small", "", it.o.length + " tiendas"));
      b.append(im, t, el("b", "", "Desde " + eur(it.o[0].p))); lado.append(b);
    });
    g.append(izq, lado); s.append(g); c.append(s);
  }
  // 4) Cupones.
  c.append(document.getElementById("cu"));
  // 5) Sigue explorando.
  const s = bloque("explora", "Sigue explorando"), g = el("div", "duo"), izq = el("div"), lado = el("div");
  const orden = el("select"); orden.setAttribute("aria-label", "Ordenar");
  [["rec", "Recomendadas"], ["dto", "Mayor descuento"], ["pre", "Precio más bajo"]].forEach(([v, t]) => { const o = el("option", "", t); o.value = v; orden.append(o) });
  s.querySelector(".pt-h").append(orden);
  if (!MEZCLA) MEZCLA = baraja(rebajas.filter(x => pc(x) >= 20));
  let tope = 0, filas = [], n = 0;
  const lista = el("div"), mas = el("button", "mas", "Ver más ofertas"); mas.type = "button";
  const pon = () => { let k = 0; while (k < 12 && n < filas.length) { const x = filas[n++]; if (!x.mal) { lista.append(fila(x)); k++ } } mas.hidden = n >= filas.length };
  const rehaz = () => {
    const base = tope === -1 ? comparados : (orden.value === "rec" ? MEZCLA : rebajas).filter(x => !tope || x.p <= tope);
    filas = orden.value === "dto" ? base.slice().sort((a, b) => pc(b) - pc(a)) : orden.value === "pre" ? base.slice().sort((a, b) => a.p - b.p) : base;
    lista.textContent = ""; n = 0; pon();
  };
  mas.onclick = pon; orden.onchange = rehaz;
  const filtro = [["Todas", 0], ["Hasta 30 €", 30], ["Hasta 50 €", 50], ["Hasta 100 €", 100]];
  if (comparados.length) filtro.push(["En varias tiendas", -1]);
  izq.append(pestanas(filtro, v => { tope = v; rehaz() }, "Filtrar ofertas"), lista, mas);
  rehaz();
  // Por presupuesto.
  const pres = el("aside", "caja"), minis = el("div"), ver = el("button", "suave"); ver.type = "button";
  const presupuesto = max => {
    minis.textContent = "";
    variadas(rebajas.filter(x => x.p <= max).sort((a, b) => pc(b) - pc(a)), 3).forEach(x => {
      const a = enlace("mini", x.l); a._x = x;
      const t = el("span"); t.append(el("span", "pn", x.n), el("small", "", x.tienda));
      a.append(foto(x), t, desde(el("b", "", eur(x.p)), x)); minis.append(a);
    });
    ver.textContent = "Ver ofertas hasta " + max + " €";
    ver.onclick = () => { turno++; st.max = max; shown = 48; draw(); scrollTo(0, 0) };
  };
  pres.append(el("h3", "", "Por presupuesto"), pestanas([["Hasta 30 €", 30], ["Hasta 50 €", 50], ["Hasta 100 €", 100]], presupuesto, "Presupuesto"), minis, ver);
  presupuesto(30);
  lado.append(pres);
  // Ofertas por tienda (cifras de todo el catálogo).
  const cuentas = CMP && CMP.tiendas ? Object.entries(CMP.tiendas) : [...cuenta("tienda")].sort((a, b) => b[1] - a[1]);
  const tiendas = el("aside", "caja"); tiendas.id = "tiendas"; tiendas.append(el("h3", "", "Ofertas por tienda"));
  let puestas = 0;
  const masT = el("button", "suave", "Ver todas las tiendas (" + cuentas.length + ")"); masT.type = "button";
  const ponT = k => cuentas.slice(puestas, puestas += k).forEach(([t, q]) => {
    const b = el("button", "tienda"); b.type = "button";
    b.append(el("span", "pn", t), el("small", "", num(q) + " ›"));
    b.onclick = () => { history.replaceState(null, "", "?q=" + encodeURIComponent(t)); document.querySelector("#bq input").value = t; buscar(t); scrollTo(0, 0) };
    tiendas.insertBefore(b, masT.isConnected ? masT : null);
  });
  ponT(8);
  if (cuentas.length > puestas) { masT.onclick = () => { ponT(cuentas.length); masT.remove() }; tiendas.append(masT) }
  lado.append(tiendas);
  g.append(izq, lado); s.append(g); c.append(s);
}
