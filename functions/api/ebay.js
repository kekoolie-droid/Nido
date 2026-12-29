// UnBuenPrecio: claves EBAY_CLIENT_ID y EBAY_CLIENT_SECRET en Cloudflare Pages (secretos).
// Precio real mas bajo en eBay.es con la Browse API (gratuita). Necesita las variables
// EBAY_CLIENT_ID y EBAY_CLIENT_SECRET en Cloudflare Pages; sin ellas responde 503 y la web lo ignora.
export async function onRequestGet({ request, env }) {
  const q = (new URL(request.url).searchParams.get("q") || "").trim().slice(0, 100);
  const h = { "content-type": "application/json", "cache-control": "public, max-age=300" };
  if (!q) return new Response('{"items":[]}', { status: 400, headers: h });
  if (!env.EBAY_CLIENT_ID || !env.EBAY_CLIENT_SECRET) return new Response('{"items":[]}', { status: 503, headers: { "content-type": "application/json" } });
  try {
    const t = await fetch("https://api.ebay.com/identity/v1/oauth2/token", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", authorization: "Basic " + btoa(env.EBAY_CLIENT_ID + ":" + env.EBAY_CLIENT_SECRET) },
      body: "grant_type=client_credentials&scope=" + encodeURIComponent("https://api.ebay.com/oauth/api_scope"),
    }).then((r) => r.json());
    if (!t.access_token) return new Response(JSON.stringify({ items: [], err: t.error || "sin token", d: t.error_description || "" }), { status: 200, headers: { "content-type": "application/json" } });
    const u = "https://api.ebay.com/buy/browse/v1/item_summary/search?limit=3&sort=price&filter=" + encodeURIComponent("buyingOptions:{FIXED_PRICE},conditionIds:{1000}") + "&q=" + encodeURIComponent(q);
    const d = await fetch(u, { headers: {
      authorization: "Bearer " + t.access_token,
      "X-EBAY-C-MARKETPLACE-ID": "EBAY_ES",
      "X-EBAY-C-ENDUSERCTX": "affiliateCampaignId=8534072,affiliateReferenceId=unbuenprecio",
    } }).then((r) => r.json());
    const items = (d.itemSummaries || []).slice(0, 3).map((i) => ({ t: i.title, p: i.price && i.price.value, c: i.price && i.price.currency, u: i.itemWebUrl }));
    return new Response(JSON.stringify({ items }), { headers: h });
  } catch (e) {
    return new Response('{"items":[]}', { status: 502, headers: { "content-type": "application/json" } });
  }
}
