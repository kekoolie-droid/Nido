// Redirige la direccion antigua (pages.dev) al dominio propio, conservando ruta y busqueda.
export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.hostname === "nido-web-89c.pages.dev" || url.hostname === "unbuenprecio.pages.dev") {
    url.hostname = "unbuenprecio.com";
    url.protocol = "https:";
    return Response.redirect(url.toString(), 301);
  }
  return context.next();
}
