'use strict';

const capitulos = [
  ['Gerbera', 'Gerbera jamesonii', 'gerbera'], ['Lirio', 'Lilium', 'lirio'],
  ['Girasol', 'Helianthus annuus', 'girasol'], ['Orquídea', 'Orchidaceae', 'orquidea'],
  ['Peonía', 'Paeonia', 'peonia'], ['Rosa', 'Rosa', 'rosa']
];
const titulos = [
  'La carta de bienvenida', 'Una foto muy especial', 'Te dedico esta canción', 'El crucigrama de nosotros',
  'Te quiero 3 millones', 'Un retrato hecho por ti', 'El deseo de las velitas', 'Una postal para nosotros',
  'Una nota de voz', 'Una cita contigo', 'El juego de las estrellas', 'El poema GABRIELA',
  'Un reto para mí', 'El cielo de Parque Playa', 'Piedra, papel o tijera', 'La cápsula del tiempo',
  'El corazón de papel', 'El museo de nosotros', 'Un abrazo a la distancia', 'El mirador de Cristo Rey',
  'El cupón para cuando nos veamos', 'Tres cosas que adoro de ti', 'El dueto de piano', 'El ramo y mi carta'
];
const romanos = ['I','II','III','IV','V','VI'];
const dos = n => String(n).padStart(2,'0');
const $ = id => document.getElementById(id);
const principal = $('contenido');
// La invitación viaja en el fragmento: el servidor estático no la recibe.
const invitacion = /^#invitacion=(AKfy[\w-]{40,140})$/.exec(location.hash);
let buzon = invitacion?.[1] || '';
try {
  if (buzon) sessionStorage.setItem('capsula.buzon', buzon);
  else buzon = sessionStorage.getItem('capsula.buzon') || '';
} catch { /* La invitación sigue disponible durante esta visita. */ }
if (invitacion) history.replaceState(null, '', location.pathname + location.search + '#portada');
const vistaPrevia = location.protocol === 'file:' && new URLSearchParams(location.search).get('vista') === 'previa';
const prefijo = vistaPrevia ? 'calendario-vista-previa.' : 'herbario-gabriela-2026.';
function leer(clave) { try { return localStorage.getItem(prefijo + clave); } catch { return null; } }
function guardar(clave, valor) { try { localStorage.setItem(prefijo + clave, valor); } catch { /* Sesión privada o sin espacio. */ } }
function lecturas() {
  try {
    const datos = JSON.parse(leer('lecturas'));
    return Array.isArray(datos) ? datos.filter(n => Number.isInteger(n) && n >= 1 && n <= 24) : [];
  } catch { return []; }
}
const leidos = new Set(lecturas());
let sonido = leer('sonido') !== 'no';
const musica = $('musica');
const controlVolumen = $('volumen');
const valorGuardado = Number(leer('volumen'));
let nivel = valorGuardado > 0 && valorGuardado <= 100 ? valorGuardado : 20;
function volumenPrincipal() { return sonido ? nivel / 100 : 0; }
function aplicarVolumen() {
  const valor=volumenPrincipal();
  controlVolumen.value=sonido ? nivel : 0;
  controlVolumen.setAttribute('aria-valuetext',controlVolumen.value+' %');
  musica.volume=valor;
  for(const medio of principal.querySelectorAll('audio,video')) medio.volume=valor;
  window.dispatchEvent(new Event('calendario:volumen'));
}
let prioridadActividad = false;
let aperturaPendiente;
let diaActual, vistaActual, limpiarActividad, temporizador, avisoTimer;
let indiceY = 0, focoDia = null;

function disponibles(fecha = new Date()) {
  if (vistaPrevia) return 24;
  if (fecha.getFullYear() > 2026) return 24;
  if (fecha.getFullYear() < 2026 || fecha.getMonth() < 11) return 0;
  return Math.min(24, fecha.getDate());
}
function notificar(texto) {
  $('aviso').textContent = texto;
  clearTimeout(avisoTimer);
  avisoTimer = setTimeout(() => { $('aviso').textContent = ''; }, 5000);
}
function aplicarAjustes() {
  $('sonido').setAttribute('aria-pressed',String(sonido));
  $('sonido').title = sonido ? 'Silenciar sonido' : 'Activar sonido';
}
function sincronizarMusica() {
  if (!sonido || document.hidden || prioridadActividad) { musica.pause(); return; }
  if (musica.paused) musica.play().catch(error=>{
    if (error.name !== 'NotAllowedError' && error.name !== 'AbortError')
      notificar('No se pudo reproducir la música.');
  });
}
function ocuparAudio(ocupado) {
  prioridadActividad = ocupado;
  sincronizarMusica();
}
function cambiarSonido(valor) {
  sonido = valor;
  guardar('sonido',valor ? 'si' : 'no');
  aplicarAjustes();
  aplicarVolumen();
  window.dispatchEvent(new Event('calendario:sonido'));
  sincronizarMusica();
}
function flor(nombre) {
  const especie = capitulos.find(([flor]) => flor.toLowerCase() === String(nombre).toLowerCase());
  if (!especie) return '';
  return '<img class="flor" src="assets/laminas/' + especie[2] + '.png" alt="">';
}
const contexto = {flor, buzon, sonido: () => sonido, volumenPrincipal, activarSonido: () => cambiarSonido(true), ocuparAudio, notificar};
function portada() {
  return `<section class="portada">
    <div class="invitacion">
      <h1>Calendario <br><em>de Adviento</em><span class="punto">.</span></h1>
      <p class="dedicatoria">Amorcito, guardé una sorpresa entre estas páginas para cada día hasta Navidad.</p>
      <p class="pista-apertura">Toca la portada para abrir el libro.</p>
    </div>
    <div class="naturaleza">
      <div class="ficha-suelta" aria-hidden="true"><img src="assets/laminas/peonia.png" alt=""><i>Paeonia</i></div>
      <a class="libro" href="#indice" aria-label="Abrir el libro Para ti, Cara mia">
        <span class="cinta" aria-hidden="true"></span>
        <span class="guarda" aria-hidden="true"><img src="assets/laminas/peonia.png" alt=""></span>
        <span class="pagina-suelta" aria-hidden="true"></span>
        <span class="tapa"><span class="recuadro">
          <span class="edicion">Calendario de Adviento</span>
          <img class="grabado" src="assets/laminas/cubierta.png" alt="">
          <span class="letra">Para ti, Cara mia</span>
          <span class="adorno" aria-hidden="true">❧</span>
        </span></span>
      </a>
    </div></section>`;
}
function celda(dia, abiertos) {
  const cerrado = dia > abiertos;
  const estado = cerrado ? 'Abre el '+dia+' de diciembre' : leidos.has(dia) ? 'Leído' : 'Disponible';
  const etiqueta = 'Día '+dia+' · '+estado;
  const cuerpo = '<strong>'+dos(dia)+'</strong><small>'+(cerrado ? dia+' dic.' : leidos.has(dia) ? 'Leído ✓' : 'Abrir')+'</small>';
  return cerrado
    ? '<span class="casilla cerrada" aria-label="'+etiqueta+'" title="'+estado+'">'+cuerpo+'</span>'
    : '<a class="casilla '+(leidos.has(dia)?'leida':'')+'" data-dia="'+dia+'" aria-label="'+etiqueta+'" href="#dia-'+dia+'">'+cuerpo+'</a>';
}
function capitulo(fila,abiertos) {
  const [nombre] = capitulos[fila];
  return `<section class="capitulo"><h2>${flor(nombre)}<span>${nombre}</span><small>${romanos[fila]}</small></h2>
  <div class="casillas">${Array.from({length:4},(_,i)=>celda(fila*4+i+1,abiertos)).join('')}</div></section>`;
}
function indice(abiertos) {
  const grupos = capitulos.map((_,i)=>capitulo(i,abiertos));
  return `<section class="interior"><div class="barra-libro"><a href="#portada">← Portada</a><span>${vistaPrevia ? 'Vista previa · ' : ''}${abiertos} de 24 disponibles</span></div>
  <div class="pliego indice"><div class="hoja"><p class="rotulo">Calendario de Adviento</p><h1>Índice <em>de días</em></h1>
  ${grupos.slice(0,3).join('')}</div><div class="hoja continuidad">
  ${grupos.slice(3).join('')}</div></div></section>`;
}
function enlaceSiguiente(dia, abiertos) {
  if (dia >= abiertos) return '';
  return '<a class="siguiente" href="#dia-'+(dia+1)+'" aria-label="Siguiente página, día '+(dia+1)+'" title="Pasar al día '+(dia+1)+'"><span aria-hidden="true">→</span></a>';
}
function pagina(dia, abiertos) {
  const grupo = Math.floor((dia-1)/4);
  const [nombre,latin] = capitulos[grupo];
  return `<section class="interior"><div class="barra-libro"><a href="#indice">← Volver al índice</a><span>Página ${dos(dia)} / 24</span></div>
  <article class="pliego sorpresa"><div class="hoja lamina"><p class="rotulo">Capítulo ${romanos[grupo]} · ${nombre}</p>
  <h1>${titulos[dia-1]}</h1><figure>${flor(nombre)}<figcaption>${latin}</figcaption></figure>
  <span class="fecha-pagina">${dia} de diciembre</span></div>
  <div class="hoja hoja-actividad"><div class="encabezado-hoja">Para ti, Cara mia <span aria-hidden="true">❧</span></div><div id="actividad"></div>
  <nav class="pie-pagina" aria-label="Navegar entre páginas"><a class="cerrar" href="#indice">Cerrar esta página</a>
  <span class="paso-siguiente">${enlaceSiguiente(dia,abiertos)}</span></nav></div></article></section>`;
}
function saltarInicio() {
  principal.focus({preventScroll:true});
  window.scrollTo(0,0);
}
function mostrar({restaurar = true} = {}) {
  clearTimeout(aperturaPendiente);
  document.body.classList.remove('abriendo');
  if (location.hash === '#contenido') { principal.focus(); return; }
  const abiertos = disponibles();
  const ruta = location.hash.slice(1);
  const match = /^dia-(\d{1,2})$/.exec(ruta);
  const solicitado = match ? Number(match[1]) : 0;
  let vista = ruta === 'indice' || ruta.startsWith('dia-') ? 'indice' : 'portada';
  if (solicitado >= 1 && solicitado <= 24 && solicitado <= abiertos) vista = 'dia';
  if (vista === 'indice' && ruta !== 'indice') {
    history.replaceState(null,'','#indice');
    if (solicitado > abiertos && solicitado <= 24) notificar('Esta página abre el '+solicitado+' de diciembre.');
  }
  if (limpiarActividad) { limpiarActividad(); limpiarActividad=null; }
  prioridadActividad=false;
  if (vista !== 'indice') $('aviso').textContent='';
  const anterior = vistaActual;
  vistaActual = vista; diaActual = abiertos;
  document.body.dataset.vista = vista;
  if (vista === 'portada') {
    principal.innerHTML = portada();
    if (anterior) saltarInicio();
    document.title = 'Calendario de Adviento · Para Amorcito';
  } else if (vista === 'indice') {
    principal.innerHTML = indice(abiertos);
    document.title = 'Índice de días · Calendario de Adviento';
    if (restaurar && (anterior === 'dia' || anterior === 'indice')) {
      const volver = principal.querySelector('[data-dia="'+focoDia+'"]');
      (volver || principal).focus({preventScroll:true});
      window.scrollTo(0,indiceY);
    } else saltarInicio();
  } else {
    if (anterior === 'indice') indiceY=window.scrollY;
    focoDia = solicitado;
    principal.innerHTML = pagina(solicitado,abiertos);
    const actividad = solicitado <= 12 ? window.actividadesA : window.actividadesB;
    limpiarActividad = actividad(solicitado,$('actividad'),contexto);
    for (const n of lecturas()) leidos.add(n);
    leidos.add(solicitado); guardar('lecturas',JSON.stringify([...leidos]));
    saltarInicio();
    document.title = titulos[solicitado-1]+' · Calendario de Adviento';
  }
  sincronizarMusica();
}
function revisarFecha() {
  clearTimeout(temporizador);
  const ahora = new Date();
  const n = disponibles(ahora);
  if (n !== diaActual) {
    const activo = document.activeElement?.dataset.dia;
    if (vistaActual === 'indice') { focoDia = activo || focoDia; indiceY = scrollY; }
    // Un cambio de fecha no debe interrumpir una carta o un juego ya abierto.
    const abierto = Number(location.hash.slice(5));
    if (vistaActual !== 'dia' || abierto > n) mostrar();
    else principal.querySelector('.paso-siguiente').innerHTML=enlaceSiguiente(abierto,n);
    diaActual=n;
  }
  const medianoche = new Date(ahora.getFullYear(),ahora.getMonth(),ahora.getDate()+1);
  temporizador = setTimeout(revisarFecha,Math.max(25,medianoche-ahora+10));
}
$('sonido').addEventListener('click',()=>cambiarSonido(!sonido));
controlVolumen.addEventListener('input',()=>{
  const seleccionado=Number(controlVolumen.value);
  if (seleccionado>0) {
    nivel=seleccionado;
    guardar('volumen',String(nivel));
  }
  if (sonido !== (seleccionado>0)) cambiarSonido(seleccionado>0);
  else aplicarVolumen();
});
principal.addEventListener('loadedmetadata',e=>{
  if(e.target.matches('audio,video')) e.target.volume=volumenPrincipal();
},true);
principal.addEventListener('click',e=>{
  const abrir=e.target.closest('a[href="#indice"]');
  if (!abrir || vistaActual!=='portada' || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  if (document.body.classList.contains('abriendo')) return;
  document.body.classList.add('abriendo');
  aperturaPendiente=setTimeout(()=>{ if(vistaActual==='portada') location.hash='indice'; },1050);
});
// El navegador puede requerir un gesto nuevo después de recargar la página.
document.addEventListener('click',sincronizarMusica);
principal.addEventListener('play',e=>{ if (e.target.matches('audio,video')) ocuparAudio(true); },true);
principal.addEventListener('pause',e=>{ if (e.target.matches('audio,video')) ocuparAudio(false); },true);
document.querySelector('.saltar').addEventListener('click',e=>{e.preventDefault(); principal.focus();});
window.addEventListener('hashchange',()=>mostrar());
window.addEventListener('focus',revisarFecha);
window.addEventListener('pageshow',revisarFecha);
document.addEventListener('visibilitychange',()=>{ if (!document.hidden) revisarFecha(); sincronizarMusica(); });
window.addEventListener('storage',e=>{
  if(e.key === prefijo+'lecturas' || e.key === null) {
    leidos.clear(); for (const n of lecturas()) leidos.add(n);
    if (vistaActual==='indice') { indiceY=scrollY; focoDia=document.activeElement?.dataset.dia; mostrar(); }
  }
});
aplicarAjustes();
aplicarVolumen();
mostrar();
revisarFecha();
