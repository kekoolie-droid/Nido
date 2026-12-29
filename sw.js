// UnBuenPrecio: solo muestra los avisos de las alertas. No intercepta ni guarda páginas.
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("push",e=>e.waitUntil((async()=>{
  const c=await caches.open("ubp-avisos"),r=await c.match("/alta"),alta=!!r&&Date.now()-Number(await r.text())<120000;
  if(r)await c.delete("/alta");
  const l=await c.match("/idioma"),en=!!l&&(await l.text())==="en";
  await self.registration.showNotification("UnBuenPrecio",{body:alta?(en?"Notifications are on. We will notify you at most once a day.":"Avisos activados. Te avisaremos como mucho una vez al día."):(en?"New deals that match your alert have arrived.":"Han entrado ofertas nuevas que encajan con tu alerta."),icon:"/logo-512.png",tag:"ubp-alerta"});
})()));
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil((async()=>{
  const v=(await self.clients.matchAll({type:"window",includeUncontrolled:true}))[0];
  const l=await (await caches.open("ubp-avisos")).match("/idioma"),ruta=l&&(await l.text())==="en"?"/en/#alertas":"/#alertas";
  if(v){await v.focus();if(v.navigate)await v.navigate(ruta).catch(()=>{})}else await self.clients.openWindow(ruta);
})())});
