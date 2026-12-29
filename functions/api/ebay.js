// Ofertas de eBay.es consultadas en directo (Browse API). No se guarda nada: solo la caché de Cloudflare,
// que se renueva pasada una hora y no dura más de 6.
// Cloudflare Pages: secretos EBAY_CLIENT_ID y EBAY_CLIENT_SECRET, y variable EBAY_CAMPAIGN_ID
// (campaña de eBay Partner Network). Sin las tres responde 503 y la portada lo ignora.
// [búsqueda, categoría, máximo de ofertas]
const E = "Electrónica", H = "Belleza y hogar";
const BUSCAR = [
  ...["auriculares bluetooth", "smartwatch", "altavoz bluetooth", "tablet", "portátil", "monitor", "televisor smart tv", "barra de sonido",
    "cámara digital", "teléfono móvil libre", "batería externa", "teclado inalámbrico", "consola"].map((q) => [q, E, 10]),
  ...["freidora de aire", "robot aspirador", "cafetera"].map((q) => [q, H, 5]),
  ["zapatillas running", "Running", 8],
];
// Accesorios y repuestos que se cuelan en las búsquedas, y artículos que no son nuevos.
const FUERA = /reacondicionad|refurbished|segunda mano|seminuev|usad[oa]|open box|outlet|para piezas|\bfunda\b|correa|protector|carcasa|repuesto|recambio|\bcable\b|soporte|adaptador|almohadilla|pegatina/i;
let tok = { v: "", exp: 0 };
async function token(env) {
  if (tok.v && Date.now() < tok.exp) return tok.v;
  const t = await fetch("https://api.ebay.com/identity/v1/oauth2/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", authorization: "Basic " + btoa(env.EBAY_CLIENT_ID + ":" + env.EBAY_CLIENT_SECRET) },
    body: "grant_type=client_credentials&scope=" + encodeURIComponent("https://api.ebay.com/oauth/api_scope"),
  }).then((r) => r.json());
  if (!t.access_token) return "";
  tok = { v: t.access_token, exp: Date.now() + (t.expires_in - 120) * 1000 };
  return tok.v;
}
export async function onRequestGet({ request, env, waitUntil }) {
  const res = (o, s, cache) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": cache || "no-store" } });
  if (!env.EBAY_CLIENT_ID || !env.EBAY_CLIENT_SECRET || !env.EBAY_CAMPAIGN_ID) return res({ error: "sin configurar" }, 503);
  // La caché evita gastar el cupo de la API y hace esperar a la portada solo cuando está vacía.
  const cache = globalThis.caches && caches.default, clave = request && new Request(new URL("/api/ebay?v=5", request.url));
  const calcular = async () => {
    const a = await token(env);
    if (!a) return res({ error: "sin token" }, 502);
    const headers = {
      authorization: "Bearer " + a,
      "X-EBAY-C-MARKETPLACE-ID": "EBAY_ES",
      "X-EBAY-C-ENDUSERCTX": "affiliateCampaignId=" + env.EBAY_CAMPAIGN_ID + ",affiliateReferenceId=unbuenprecio",
    };
    const filtro = encodeURIComponent("buyingOptions:{FIXED_PRICE},conditionIds:{1000}");
    const grupos = await Promise.all(BUSCAR.map(async ([q, cat, max]) => {
      const d = await fetch("https://api.ebay.com/buy/browse/v1/item_summary/search?limit=200&filter=" + filtro + "&q=" + encodeURIComponent(q), { headers })
        .then((r) => r.json()).catch(() => ({}));
      return (d.itemSummaries || []).flatMap((i) => {
        const m = i.marketingPrice, pct = m && parseFloat(m.discountPercentage);
        const p = i.price, o = m && m.originalPrice;
        // Solo descuentos que eBay declara, en euros, y con enlace de afiliado (si no, no comisiona).
        if (FUERA.test(i.title) || !pct || pct < 15 || pct > 70 || !o || !p || p.currency !== "EUR" || !i.image || !i.itemAffiliateWebUrl) return [];
        return [{ n: i.title, b: "eBay", p: p.value, o: o.value, i: i.image.imageUrl.replace(/s-l\d+\./, "s-l500."), l: i.itemAffiliateWebUrl, cat }];
      }).filter((x) => cat !== E || x.p >= 15).sort((x, y) => (1 - y.p / y.o) - (1 - x.p / x.o)).slice(0, max);
    }));
    const vistos = new Set();
    const items = grupos.flat().filter((x) => !vistos.has(x.l) && vistos.add(x.l));
    const datos = { fecha: new Date().toISOString().slice(0, 10), tienda: "eBay", hecho: Date.now(), items };
    if (cache && clave && items.length) await cache.put(clave, res(datos, 200, "public, max-age=21600"));
    return res(datos, 200, "public, max-age=300");
  };
  try {
    const guardado = cache && clave && (await cache.match(clave));
    if (guardado) {
      // Se sirve lo guardado al momento y, si tiene más de una hora, se renueva por detrás.
      const datos = await guardado.json();
      if (Date.now() - datos.hecho > 3600e3) waitUntil(calcular().catch(() => {}));
      return res(datos, 200, "public, max-age=300");
    }
    const trabajo = calcular();
    if (waitUntil) waitUntil(trabajo.catch(() => {}));
    return await trabajo;
  } catch (e) {
    return res({ error: "fallo" }, 502);
  }
}
