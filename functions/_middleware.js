// 1) Redirige direcciones antiguas y www al dominio propio, conservando ruta y busqueda.
// 2) Versión en inglés: /en/… sirve la misma página en castellano, con cabecera en inglés y /en.js traduciendo los textos.
const WEB = "https://unbuenprecio.com";
const PAGINAS = {
  "/": ["Deals, bargains and discount codes | UnBuenPrecio", "Deals from affiliate shops with real previous prices, plus current discount codes: sneakers, perfumes, jewellery, electronics and home."],
  "/cupones": ["Discount codes and coupons | UnBuenPrecio", "Current discount codes and offers from the shops we work with, with their expiry date. Expired ones hide themselves."],
  "/sobre-nosotros": ["About us | UnBuenPrecio", "UnBuenPrecio shows deals from affiliate shops with real previous prices. How it works and how it is funded.",
    `<h1>About us</h1><p>UnBuenPrecio gathers deals from affiliate shops, with their current price and, when the shop publishes it, the previous price.</p>
<h2>What we do</h2><p>We don't sell anything or keep prices of our own. Every item comes from the shop's catalogue, with the date it was updated; the final price and availability are the ones on the shop's website.</p>
<h2>How it is funded</h2><p>The shops we show are affiliates: if you buy after clicking a link marked “affiliate”, we earn a commission at no extra cost to you. That doesn't change the price you pay or the order in which we show products.</p>
<h2>What we don't do</h2><p>We don't make up prices, discounts or customer reviews.</p><p><a href="/en/">Back to the deals</a></p><h2 id="contacto">Contact</h2><p>We will publish a contact email here very soon.</p>`],
  "/privacidad": ["Privacy | UnBuenPrecio", "UnBuenPrecio has no accounts and doesn't ask you for personal data.",
    `<h1>Privacy</h1><p>UnBuenPrecio has no accounts and doesn't ask you for personal data.</p><h2>Deal alerts</h2><p>If you create an alert, the category, keyword, maximum price and the list of deals you have already seen are saved in your browser (local storage). Unless you turn on notifications, they never leave your device. We don't send emails. You can delete them from the alerts section itself or by clearing your browser data.</p><h2>Browser notifications</h2><p>Only if you press “Notify me” and give permission, we store in our own service hosted on Cloudflare the technical address your browser creates to receive notifications, your alert preferences (category, keyword and maximum price) and the dates you signed up and were last notified. We don't store your name, email or IP address (it is held in memory for a few minutes to stop abuse). They are used only to notify you, at most once a day, when matching deals arrive. The notification reaches you through your browser's notification service (Google, Mozilla, Apple or Microsoft).</p><p>To delete everything, press “Stop notifications” or delete your alerts. Addresses that stop working are deleted automatically. If you have any questions, <a href="/en/sobre-nosotros#contacto">write to us</a>.</p><h2>Analytics</h2><p>We measure visits with Cloudflare Web Analytics, which doesn't use cookies or identify you individually.</p><h2>Images</h2><p>Product photos are loaded from the servers of the affiliate networks and the shops.</p><h2>Affiliate links</h2><p>The links carry an identifier that lets the shop pay us a commission at no extra cost to you.</p><p><small>This is a translation; if there is any difference, the Spanish version prevails.</small></p><p><a href="/en/">Back to the deals</a></p>`],
  "/aviso-legal": ["Legal notice | UnBuenPrecio", "Terms of use of UnBuenPrecio: what the website is, prices, affiliate links and liability.",
    `<h1>Legal notice</h1><h2>What this website is</h2><p>UnBuenPrecio (unbuenprecio.com) gathers products, prices and offers from shops it works with as an affiliate. It doesn't sell products or take payments.</p><h2>Prices and availability</h2><p>They come from each shop's catalogues and announcements, with the date of the last update. They may change or sell out; what counts is what the shop's website shows when you buy.</p><h2>Purchases</h2><p>Every purchase is made with the shop, which is responsible for the product, delivery, returns and warranty.</p><h2>Affiliate links</h2><p>If you buy after clicking a link on this website, we may earn a commission at no extra cost to you.</p><h2>Brands and images</h2><p>Product brands, names and images belong to their owners and are shown to identify the shops' offers.</p><p><small>This is a translation; if there is any difference, the Spanish version prevails.</small></p>`],
  "/cookies": ["Cookie policy | UnBuenPrecio", "UnBuenPrecio sets no cookies of its own. What happens when you visit a shop from a link.",
    `<h1>Cookie policy</h1><h2>Our website</h2><p>UnBuenPrecio doesn't set its own or advertising cookies. We measure visits with Cloudflare Web Analytics, which doesn't use cookies or identify you.</p><h2>Images and links</h2><p>Product photos are loaded from the servers of the affiliate networks and the shops, which receive the usual technical data of any web request.</p><h2>When you enter a shop</h2><p>When you click a link, the affiliate network and the shop may set their own cookies to attribute the purchase, according to their policies.</p>`],
};
const en = (ruta) => "/en" + ruta;
const BOTON = "margin-left:8px;order:9;align-self:center;border:1px solid currentColor;border-radius:99px;padding:2px 10px;font-size:.76rem;font-weight:700;line-height:1.5;text-decoration:none;color:#0066cc";

// Añade a la página el botón de idioma y los enlaces hreflang.
function idioma(res, ruta, ingles) {
  const boton = `<a href="${ingles ? ruta : en(ruta)}" hreflang="${ingles ? "es" : "en"}" lang="${ingles ? "es" : "en"}" data-idioma title="${ingles ? "Ver en castellano" : "View in English"}" style="${BOTON}">${ingles ? "ES" : "EN"}</a>`;
  let puesto = false;
  const pon = { element(e) { if (!puesto) { puesto = true; e.append(boton, { html: true }); } } };
  return new HTMLRewriter()
    .on("head", { element(e) { e.append(`<link rel="alternate" hreflang="es" href="${WEB + ruta}"><link rel="alternate" hreflang="en" href="${WEB + en(ruta)}"><link rel="alternate" hreflang="x-default" href="${WEB + ruta}">`, { html: true }); } })
    .on(".bar nav", pon).on("body > header > div", pon)
    .on(".bar > div", { element(e) { if (ruta === "/cupones") pon.element(e); } })
    .transform(res);
}

async function ingles(context, url, ruta) {
  const [titulo, desc, main] = PAGINAS[ruta];
  const res = await context.env.ASSETS.fetch(new Request(new URL(ruta, url), { headers: { accept: "text/html" } }));
  if (!res.ok) return res;
  const contenido = (v) => ({ element(e) { e.setAttribute("content", v); } });
  let w = new HTMLRewriter()
    .on("html", { element(e) { e.setAttribute("lang", "en"); } })
    .on("head", { element(e) { e.prepend('<script src="/en.js"></script>', { html: true }); } })
    .on("title", { element(e) { e.setInnerContent(titulo); } })
    .on('meta[name="description"]', contenido(desc))
    .on('meta[property="og:title"]', contenido(titulo))
    .on('meta[property="og:description"]', contenido(desc))
    .on('meta[property="og:url"]', contenido(WEB + en(ruta)))
    .on('meta[property="og:locale"]', contenido("en_GB"))
    .on('link[rel="canonical"]', { element(e) { e.setAttribute("href", WEB + en(ruta)); } })
    .on('script[type="application/ld+json"]', { element(e) { e.remove(); } })
    .on("a[href]", { element(e) {
      const h = e.getAttribute("href"), i = h.search(/[?#]/), base = i < 0 ? h : h.slice(0, i);
      if (Object.prototype.hasOwnProperty.call(PAGINAS, base)) e.setAttribute("href", en(base) + (i < 0 ? "" : h.slice(i)));
    } });
  if (main) w = w.on("main", { element(e) { e.setInnerContent(main, { html: true }); } });
  const h = new Headers(res.headers);
  h.delete("etag"); h.delete("content-length");
  h.set("content-language", "en");
  return idioma(w.transform(new Response(res.body, { status: 200, headers: h })), ruta, true);
}

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const old = ["nido-web-89c.pages.dev", "unbuenprecio.pages.dev", "www.unbuenprecio.com"];
  if (old.includes(url.hostname)) {
    url.hostname = "unbuenprecio.com";
    url.protocol = "https:";
    return Response.redirect(url.toString(), 301);
  }
  const p = url.pathname;
  if (p === "/en") return Response.redirect(new URL("/en/" + url.search, url).toString(), 301);
  if (p.startsWith("/en/")) {
    const ruta = p.slice(3).replace(/\.html$/, "").replace(/^\/index$/, "/");
    if (!Object.prototype.hasOwnProperty.call(PAGINAS, ruta)) return Response.redirect(new URL("/en/", url).toString(), 302);
    if (en(ruta) !== p) return Response.redirect(new URL(en(ruta) + url.search, url).toString(), 301);
    return ingles(context, url, ruta);
  }
  const res = await context.next();
  if (Object.prototype.hasOwnProperty.call(PAGINAS, p) && res.status === 200 && (res.headers.get("content-type") || "").includes("text/html")) return idioma(res, p, false);
  return res;
}
