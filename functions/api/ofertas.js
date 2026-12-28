// Ofertas reales de eBay.es (Browse API gratuita): solo articulos nuevos con descuento informado por eBay.
// Necesita EBAY_CLIENT_ID y EBAY_CLIENT_SECRET en Cloudflare Pages; sin ellas responde 503 y la web oculta las secciones.
const CATS = {
  electronica: ["auriculares bluetooth", "smartwatch", "altavoz bluetooth", "tablet", "cargador"],
  hogar: ["freidora de aire", "aspirador", "cafetera", "lampara", "robot aspirador"],
  moda: ["chaqueta", "vaqueros", "sudadera", "bolso", "reloj"],
  calzado: ["zapatillas", "botas", "sandalias", "zapatos"],
};
CATS.top = [].concat(...Object.values(CATS).map((a) => a.slice(0, 2)));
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
export async function onRequestGet({ request, env }) {
  const cat = new URL(request.url).searchParams.get("cat") || "top";
  const qs = CATS[cat];
  const j = (o, s, c) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": c || "no-store" } });
  if (!qs) return j({ items: [] }, 400);
  if (!env.EBAY_CLIENT_ID || !env.EBAY_CLIENT_SECRET) return j({ items: [] }, 503);
  try {
    const a = await token(env);
    if (!a) return j({ items: [] }, 502);
    const h = { authorization: "Bearer " + a, "X-EBAY-C-MARKETPLACE-ID": "EBAY_ES", "X-EBAY-C-ENDUSERCTX": "affiliateCampaignId=8534072,affiliateReferenceId=unbuenprecio" };
    const f = encodeURIComponent("buyingOptions:{FIXED_PRICE},conditionIds:{1000}");
    const rs = await Promise.all(qs.map((q) => fetch("https://api.ebay.com/buy/browse/v1/item_summary/search?limit=50&filter=" + f + "&q=" + encodeURIComponent(q), { headers: h }).then((r) => r.json()).catch(() => ({}))));
    const seen = new Set();
    const items = [];
    for (const d of rs) for (const i of d.itemSummaries || []) {
      const m = i.marketingPrice;
      const pct = m && parseFloat(m.discountPercentage);
      if (!pct || pct < 10 || !i.image || !i.image.imageUrl || !i.itemWebUrl || !i.price || seen.has(i.itemId)) continue;
      seen.add(i.itemId);
      items.push({ t: i.title, p: i.price.value, o: m.originalPrice && m.originalPrice.value, d: Math.round(pct), u: i.itemWebUrl, i: i.image.imageUrl });
    }
    items.sort((x, y) => y.d - x.d);
    return j({ items: items.slice(0, 12) }, 200, "public, max-age=1800");
  } catch (e) {
    return j({ items: [] }, 502);
  }
}
