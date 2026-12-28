// Redirige direcciones antiguas y www al dominio propio, conservando ruta y busqueda.
export async function onRequest(context) {
  const url = new URL(context.request.url);
  const old = ["nido-web-89c.pages.dev", "unbuenprecio.pages.dev", "www.unbuenprecio.com"];
  if (old.includes(url.hostname)) {
    url.hostname = "unbuenprecio.com";
    url.protocol = "https:";
    return Response.redirect(url.toString(), 301);
  }
  return context.next();
}
