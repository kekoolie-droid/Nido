// Alertas y avisos del navegador (página «Guardados»). Todo se queda en este navegador salvo que se pulse «Avisarme».
const montaAlertas = (() => {
let I = [];
const cuenta = k => { const m = new Map; I.forEach(x => { if (x[k]) m.set(x[k], (m.get(x[k]) || 0) + 1) }); return m };
// Alertas: se guardan solo en este navegador (localStorage) y se comprueban al volver a la web. No se envía nada.
const CLAVE="ubp_alertas";let conEbay=false,editando=null;
function leeAlertas(){try{const a=JSON.parse(localStorage.getItem(CLAVE)||"[]");return Array.isArray(a)?a.filter(x=>x&&x.id&&Array.isArray(x.visto)):[]}catch(e){return[]}}
function grabaAlertas(a){try{localStorage.setItem(CLAVE,JSON.stringify(a));setTimeout(()=>sincroniza().catch(()=>{}),0);return true}catch(e){return false}}
function casa(a,x){if(a.cat&&x.cat!==a.cat)return false;if(a.max&&!(+x.p<=a.max))return false;if(a.q){const t=llano(x.n+" "+x.b+" "+x.t);return llano(a.q).split(" ").filter(Boolean).every(w=>t.includes(" "+w))}return true}
const cuadran=a=>I.filter(x=>!x.extra&&casa(a,x));
const nuevas=(a,L)=>{const v=new Set(a.visto);return L.filter(x=>!v.has(huella(x.l)))};
function visto(a,L){const v=new Set(a.visto);L.forEach(x=>v.add(huella(x.l)));a.visto=[...v].slice(-6000);if(conEbay)a.ebay=true}
const resAlerta=a=>[a.cat||"Todas las categorías",a.q&&"«"+a.q+"»",a.max&&"hasta "+eur(a.max)].filter(Boolean).join(" · ");
function alertas(ebay){conEbay=ebay;const caja=document.getElementById("alertas"),crear=caja.querySelector(".al-crear"),zona=caja.querySelector(".al-zona");
try{localStorage.setItem(CLAVE+"_t","1");localStorage.removeItem(CLAVE+"_t")}catch(e){zona.textContent="Este navegador no permite guardar alertas (por ejemplo, en modo privado).";return}
// si al guardar la alerta no habían llegado las ofertas de eBay, no se cuentan luego como nuevas
const a=leeAlertas();let cambia=false;a.forEach(x=>{if(conEbay&&!x.ebay){visto(x,cuadran(x).filter(y=>y.b==="eBay"||y.tienda==="eBay"));cambia=true}});if(cambia)grabaAlertas(a);
const f=el("form","al-form");f.hidden=true;f.noValidate=true;
const campo=(rot,n)=>{const l=el("label","",rot);l.append(n);f.append(l);return n};
const cat=campo("Categoría",el("select")),q=campo("Palabra clave (marca o producto)",el("input")),max=campo("Precio máximo (€)",el("input"));
const o0=el("option","","Todas");o0.value="";cat.append(o0);[...cuenta("cat").keys()].sort((x,y)=>x.localeCompare(y,"es")).forEach(k=>{const o=el("option","",k);o.value=k;cat.append(o)});
q.type="text";q.maxLength=40;q.placeholder="Ej.: nike, cafetera";max.type="number";max.min="1";max.step="any";max.inputMode="decimal";max.placeholder="Sin límite";
const ok=el("button","al-ok","Guardar alerta");ok.type="submit";const no=el("button","al-b","Cancelar");no.type="button";f.append(ok,no);
const msg=el("p","al-msg");msg.setAttribute("role","status");const lista=el("ul","al-lista");zona.append(f,msg,lista);avisos(zona,()=>abre(),msg);
const abre=x=>{editando=x?x.id:null;cat.value=x?x.cat:"";q.value=x?x.q:"";max.value=x&&x.max?x.max:"";ok.textContent=x?"Guardar cambios":"Guardar alerta";msg.textContent="";f.hidden=false;crear.hidden=true;cat.focus()};
const cierra=()=>{f.hidden=true;crear.hidden=false;editando=null};
crear.onclick=()=>abre();no.onclick=()=>{cierra();msg.textContent=""};
f.onsubmit=e=>{e.preventDefault();const n={cat:cat.value,q:q.value.trim(),max:Math.max(0,parseFloat(max.value)||0)};
if(!n.cat&&!llano(n.q).trim()&&!n.max){msg.textContent="Elige al menos una categoría, una palabra o un precio.";return}
const l=leeAlertas(),i=l.findIndex(x=>x.id===editando);
if(i<0&&l.length>=10){msg.textContent="Puedes tener hasta 10 alertas. Borra alguna para crear otra.";return}
if(l.some((x,k)=>k!==i&&x.cat===n.cat&&llano(x.q)===llano(n.q)&&x.max===n.max)){msg.textContent="Ya tienes una alerta igual.";return}
n.id=editando||Date.now().toString(36);n.visto=[];const L=cuadran(n);visto(n,L);if(i<0)l.push(n);else l[i]=n;
if(!grabaAlertas(l)){msg.textContent="No se ha podido guardar en este navegador.";return}
cierra();pinta();msg.textContent=(L.length?"Alerta guardada: ahora coinciden "+num(L.length)+" ofertas.":"Alerta guardada: ahora no coincide ninguna.")+" Al volver te diremos cuántas hay nuevas."};
function pinta(){const l=leeAlertas();lista.textContent="";let total=0;
l.forEach(a=>{const L=cuadran(a),n=nuevas(a,L).length;total+=n;const li=el("li"),t=el("p","");t.append(el("b","",resAlerta(a)),el("small",n?"al-hay":"",n?num(n)+(n===1?" oferta nueva":" ofertas nuevas")+" · "+num(L.length)+" en total":"Sin novedades · "+num(L.length)+(L.length===1?" coincide":" coinciden")));
const boton=(txt,cl,fn)=>{const b=el("button",cl,txt);b.type="button";b.setAttribute("aria-label",txt+" la alerta "+resAlerta(a));b.onclick=fn;return b};
li.append(t,boton("Ver","al-ok",()=>ver(a.id)),boton("Editar","al-b",()=>abre(a)),boton("Borrar","al-b",()=>{grabaAlertas(leeAlertas().filter(x=>x.id!==a.id));cierra();pinta();msg.textContent="Alerta borrada."}));lista.append(li)});
}
function ver(id){const l=leeAlertas(),a=l.find(x=>x.id===id);if(!a)return;const L=cuadran(a),n=new Set(nuevas(a,L));L.sort((x,y)=>(n.has(y)-n.has(x))||pc(y)-pc(x));
const v=document.getElementById("al-res");if(v)v.remove();
const s=seccion(T("Tu alerta · ","Your alert · ")+num(L.length),L.length?porTandas(L,x=>{const t=tarjeta(x);if(n.has(x))t.classList.add("al-new");return t},el("div","rej"),24):vacio("Ahora mismo no coincide ninguna oferta. Cuando vuelvas te diremos si ha aparecido alguna."));
s.id="al-res";s.insertBefore(el("p","nota",resAlerta(a)),s.children[1]);caja.after(s);visto(a,L);grabaAlertas(l);pinta();s.scrollIntoView()}
crear.hidden=false;pinta()}
// Avisos del navegador (opcionales). Se envían al servicio solo la dirección técnica de avisos y las preferencias.
const API="/api/avisos/",ACTIVO="ubp_push";let repinta=()=>{};
const prefs=()=>leeAlertas().map(a=>({cat:a.cat,q:a.q,max:a.max}));
const bytes=s=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")),ch=>ch.charCodeAt(0));
const manda=(accion,d)=>fetch(API+accion,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(d)}).then(r=>r.json().then(j=>{if(!r.ok)throw new Error(j.error||r.status);return j}));
const marca=v=>{try{v===null?localStorage.removeItem(ACTIVO):localStorage.setItem(ACTIVO,v)}catch(e){}};
const activo=()=>{try{return localStorage.getItem(ACTIVO)}catch(e){return null}};
const suscripcion=async()=>{const r=await navigator.serviceWorker.getRegistration("/");return r?r.pushManager.getSubscription():null};
async function quitaPush(){const s=await suscripcion();marca(null);repinta();if(!s)return true;const ok=await manda("baja",{endpoint:s.endpoint}).then(()=>true,()=>false);await s.unsubscribe();return ok}
async function sincroniza(){const antes=activo();if(antes===null||!("serviceWorker" in navigator))return;const p=prefs(),ahora=JSON.stringify(p);
  if(!p.length)return quitaPush();
  const s=await suscripcion();if(!s){marca(null);return}
  if(ahora!==antes){await manda("alta",{endpoint:s.endpoint,alertas:p});marca(ahora)}}
function avisos(zona,crear,msg){
  const caja=el("div","al-push"),b=el("button","al-b"),t=el("p","");caja.append(b,t);zona.append(caja);
  const iOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  const instalada=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
  const puede="serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window;
  const pinta=()=>{const on=activo()!==null;b.textContent=on?"Dejar de avisarme":"Avisarme";b.type="button";
    t.textContent=on?"Avisos activados en este navegador: como mucho uno al día.":"Recibe un aviso del navegador cuando entren ofertas nuevas que encajen."};
  pinta();repinta=pinta;
  if(!puede&&!iOS){caja.remove();return}
  b.onclick=async()=>{
    if(iOS&&!instalada){t.textContent="En iPhone o iPad: pulsa Compartir y «Añadir a pantalla de inicio». Abre UnBuenPrecio desde ese icono, crea allí tu alerta y pulsa «Avisarme».";return}
    if(!puede){t.textContent="Este navegador no admite avisos.";return}
    b.disabled=true;
    try{
      if(activo()!==null){const ok=await quitaPush();pinta();t.textContent=ok?"Listo: ya no te avisaremos y hemos borrado tus datos del servicio.":"Listo: ya no te avisaremos. Tus datos se borrarán del servicio en el próximo envío.";return}
      if(!prefs().length){crear();msg.textContent="Primero guarda una alerta con lo que te interesa y después pulsa «Avisarme».";return}
      if(Notification.permission!=="granted"){
        t.textContent="Falta tu permiso: pulsa «Permitir» en la ventanita del navegador. Si no la ves, pulsa el icono que hay junto a la dirección de la web (arriba) y activa «Notificaciones».";
        const p=Notification.permission==="denied"?"denied":await Notification.requestPermission();
        if(p!=="granted"){t.textContent=p==="denied"?"Las notificaciones de esta web están bloqueadas. Pulsa el icono que hay junto a la dirección (arriba), activa «Notificaciones», recarga la página y vuelve a pulsar «Avisarme».":"Todavía no has dado permiso. Pulsa «Avisarme» otra vez y elige «Permitir».";return}
      }
      t.textContent="Activando…";
      const reg=await navigator.serviceWorker.register("/sw.js");await navigator.serviceWorker.ready;
      const clave=(await fetch(API+"clave").then(r=>r.json())).clave;
      const s=await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes(clave)});
      await (await caches.open("ubp-avisos")).put("/alta",new Response(String(Date.now())));await (await caches.open("ubp-avisos")).put("/idioma",new Response(document.documentElement.lang));
      const p=prefs();
      try{await manda("alta",{endpoint:s.endpoint,alertas:p})}catch(e){await s.unsubscribe();throw e}
      marca(JSON.stringify(p));pinta()
    }catch(e){pinta();t.textContent="No se han podido activar los avisos. Inténtalo más tarde."}
    finally{b.disabled=false}
  };
  if(puede&&activo()!==null)suscripcion().then(s=>{if(!s){marca(null);pinta()}else sincroniza().catch(()=>{})});
}
return async function () {
  const D = await Promise.all(["c1", "c2", "o1", "o2", "o3"].map(async r => { const d = await trozo(archivo("", r)); return d.items.map(x => prepara(x, d, "", r)) }));
  I = D.flat();
  const s = el("section", "sec ale"); s.id = "alertas";
  s.innerHTML = '<div><h2>No te pierdas ningún chollo</h2><p>Crea una alerta gratis por categoría, palabra clave o precio. Se guarda en este navegador y, cuando vuelvas, te diremos cuántas ofertas nuevas coinciden. No enviamos correos: si quieres que te avise el navegador, pulsa «Avisarme».</p></div><button type="button" class="al-crear" hidden>Crear alerta</button><div class="al-zona"></div>';
  $v.append(s); alertas(false);
};
})();
