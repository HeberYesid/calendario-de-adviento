(() => {
  'use strict';

  function descargar(nombre, contenido) {
    const url = URL.createObjectURL(contenido);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = nombre;
    enlace.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  function imagen(nombre, pintar, notificar) {
    const lienzo = document.createElement('canvas');
    lienzo.width = 900;
    lienzo.height = 600;
    const dibujo = lienzo.getContext('2d');
    dibujo.fillStyle = '#f6ecd4';
    dibujo.fillRect(0, 0, 900, 600);
    dibujo.strokeStyle = '#98643b';
    dibujo.lineWidth = 3;
    dibujo.strokeRect(28, 28, 844, 544);
    dibujo.strokeRect(40, 40, 820, 520);
    dibujo.textAlign = 'center';
    pintar(dibujo);
    lienzo.toBlob((archivo) => {
      if (archivo) descargar(nombre, archivo);
      else notificar('No se pudo guardar la imagen.');
    }, 'image/png');
  }

  function reto(host, { notificar }) {
    host.innerHTML = `
      <label for="reto-texto">Cara mia, ¿qué reto tienes para mí?</label>
      <textarea id="reto-texto" rows="5" placeholder="Escribe tu reto aquí"></textarea>
      <div class="b-acciones"><button data-accion="compartir">Compartir reto</button><button data-accion="copiar">Copiar texto</button></div>`;
    const campo = host.querySelector('textarea');
    const compartir = host.querySelector('[data-accion="compartir"]');
    const copiar = host.querySelector('[data-accion="copiar"]');
    compartir.hidden = typeof navigator.share !== 'function';
    compartir.onclick = async () => {
      if (!campo.value.trim()) return campo.focus();
      try { await navigator.share({ text: campo.value }); }
      catch (error) {
        if (error.name !== 'AbortError') notificar('Puedes usar «Copiar texto» para compartir el reto.');
      }
    };
    copiar.onclick = async () => {
      if (!campo.value.trim()) return campo.focus();
      try {
        await navigator.clipboard.writeText(campo.value);
        notificar('Reto copiado.');
      } catch {
        campo.focus();
        campo.select();
        notificar('Seleccioné tu reto para que puedas copiarlo.');
      }
    };
  }

  function cielo(host) {
    // Cúcuta: 7,89° N, 72,50° O. Azimut desde el norte en sentido horario.
    const estrellas = [
      ['Arturo',43.3,71.0], ['Espiga',51.0,118.8], ['Régulo',74.7,286.6],
      ['Pólux',38.1,299.6], ['Cástor',35.0,303.6], ['Sirio',20.4,248.8],
      ['Canopo',4.9,215.1], ['Capela',7.1,315.6], ['Acrux',17.5,170.9],
      ['Gacrux',22.8,168], ['Proción',38.0,270.5], ['Denébola',78.0,55.2],
    ];
    const sol = ['Sol', 0.4, 292.8];
    const proyectar = ([nombre, altura, azimut]) => {
      const radio = 120 * (90 - altura) / 90;
      const radianes = azimut * Math.PI / 180;
      // Como se observa mirando hacia arriba, el este queda a la izquierda.
      const x = (150 - radio * Math.sin(radianes)).toFixed(1);
      const y = (150 - radio * Math.cos(radianes)).toFixed(1);
      return `<circle cx="${x}" cy="${y}" r="${nombre === 'Sol' ? 5 : 2.6}" fill="${nombre === 'Sol' ? '#f3ba65' : '#fff5d5'}"><title>${nombre}</title></circle>`;
    };
    host.innerHTML = `
      <p>5 de junio de 2025 · 6:00 p. m. · Cúcuta</p>
      <figure class="b-cielo">
        <svg viewBox="0 0 300 300" role="img" aria-label="Mapa del cielo de Cúcuta visto hacia arriba. El Sol aparece junto al horizonte oeste-noroeste.">
          <circle cx="150" cy="150" r="120" fill="#172a39" stroke="#d2ac70"/>
          <g fill="none" stroke="#89959c" stroke-opacity=".55">
            <circle cx="150" cy="150" r="40"/><circle cx="150" cy="150" r="80"/>
            <path d="M30 150H270M150 30V270"/>
          </g>
          <g class="b-cardinal"><text x="150" y="23">N</text><text x="19" y="155">E</text><text x="281" y="155">O</text><text x="150" y="288">S</text></g>
          ${[...estrellas, sol].map(proyectar).join('')}
        </svg>
        <figcaption>El Sol estaba cerca del horizonte. Los puntos señalan dónde estaban algunas estrellas, aunque la claridad del atardecer podía ocultarlas.</figcaption>
      </figure>
      <details><summary>Posiciones y fuentes</summary>
        <p>Hora de Colombia (UTC−5). Centro del mapa en el cenit. Altura geométrica con respecto al horizonte, sin refracción ni relieve local.</p>
        <table><thead><tr><th scope="col">Astro</th><th scope="col">Altura</th><th scope="col">Azimut</th></tr></thead><tbody>
        ${[sol, ...estrellas].map(([nombre, altura, azimut]) => `<tr><th scope="row">${nombre}</th><td>${altura.toFixed(1).replace('.', ',')}°</td><td>${azimut.toFixed(1).replace('.', ',')}°</td></tr>`).join('')}
        </tbody></table>
        <p>Posiciones aproximadas calculadas con coordenadas estelares J2000, tiempo sidéreo y una aproximación solar.</p>
        <ul>
          <li><a href="https://www.astronexus.com/hyg" target="_blank" rel="noopener noreferrer">Catálogo estelar HYG</a></li>
          <li><a href="https://aa.usno.navy.mil/faq/sun_approx" target="_blank" rel="noopener noreferrer">Posición solar aproximada · Observatorio Naval de EE. UU.</a></li>
          <li><a href="https://aa.usno.navy.mil/faq/alt_az" target="_blank" rel="noopener noreferrer">Altura y azimut · Observatorio Naval de EE. UU.</a></li>
        </ul>
      </details>`;
  }

  function jugadas(host, { sonido }) {
    const opciones = ['Piedra', 'Papel', 'Tijera'];
    host.innerHTML = `<p>Elige tu jugada y descubre la mía.</p>
      <div class="b-acciones">${opciones.map((opcion) => `<button>${opcion}</button>`).join('')}</div>
      <div class="b-revelacion"></div><p aria-live="polite"></p><button hidden>Revancha</button>`;
    const [instruccion, resultado] = host.querySelectorAll('p');
    const grupo = host.querySelector('.b-acciones');
    const revelacion = host.querySelector('.b-revelacion');
    const revancha = host.querySelector('button[hidden]');
    let video;
    function ajustarSonido() { if (video) video.muted = !sonido(); }
    window.addEventListener('calendario:sonido', ajustarSonido);
    function quitarVideo() {
      if (!video) return;
      video.onerror = null;
      video.pause();
      video.removeAttribute('src');
      video.load();
      video = undefined;
    }
    revancha.onclick = () => {
      quitarVideo();
      revelacion.replaceChildren();
      resultado.textContent = '';
      instruccion.hidden = false;
      grupo.hidden = false;
      revancha.hidden = true;
      grupo.firstElementChild.focus();
    };
    [...grupo.children].forEach((boton, indice) => {
      boton.onclick = () => {
        const rival = Math.floor(Math.random() * opciones.length);
        const diferencia = (indice - rival + opciones.length) % opciones.length;
        const veredicto = ['Empatamos.', '¡Ganaste!', 'Esta vez gané yo.'][diferencia];
        function mostrarResultado() {
          resultado.textContent = `Elegiste ${opciones[indice].toLowerCase()}. Yo saqué ${opciones[rival].toLowerCase()}. ${veredicto}`;
        }
        instruccion.hidden = true;
        grupo.hidden = true;
        revancha.hidden = false;
        revancha.focus();
        video = document.createElement('video');
        video.controls = true;
        video.playsInline = true;
        ajustarSonido();
        video.preload = 'auto';
        video.onended = mostrarResultado;
        video.onerror = () => {
          quitarVideo();
          revelacion.textContent = 'El video de esta jugada aún no está disponible. La jugada se revela en texto.';
          mostrarResultado();
        };
        revelacion.append(video);
        video.src = `assets/videos/${opciones[rival].toLowerCase()}.mp4`;
        video.play().catch(() => {});
      };
    });
    return () => {
      window.removeEventListener('calendario:sonido', ajustarSonido);
      quitarVideo();
    };
  }

  function capsula(host, { notificar }) {
    host.innerHTML = `<p>Escribe una carta para el 5 de junio de 2027, nuestro segundo aniversario.</p>
      <label for="capsula-texto">Tu carta para ese día</label>
      <textarea id="capsula-texto" rows="6"></textarea>
      <div class="b-acciones"><button>Descargar mi carta</button><button>Guardar recordatorio</button></div>`;
    const campo = host.querySelector('textarea');
    const [carta, calendario] = host.querySelectorAll('button');
    carta.onclick = () => {
      if (!campo.value.trim()) return campo.focus();
      descargar('mi-carta-para-el-5-de-junio-de-2027.txt', new Blob(
        ['\uFEFFPara abrir el 5 de junio de 2027\n\n', campo.value], { type: 'text/plain;charset=utf-8' },
      ));
      notificar('Guarda la carta donde puedas encontrarla en nuestro aniversario.');
    };
    calendario.onclick = () => {
      const fecha = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
      const evento = [
        'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Calendario de Adviento//ES',
        'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', 'UID:capsula-20270605@herbario',
        'DTSTAMP:' + fecha, 'DTSTART;VALUE=DATE:20270605', 'DTEND;VALUE=DATE:20270606',
        'SUMMARY:Abre nuestra cápsula del tiempo', 'END:VEVENT', 'END:VCALENDAR', '',
      ];
      descargar('nuestro-segundo-aniversario.ics', new Blob([evento.join('\r\n')], { type: 'text/calendar;charset=utf-8' }));
      notificar('Abre el archivo de calendario para añadir el recordatorio.');
    };
  }

  function origami(host) {
    const pasos = ['Dobla la punta de arriba hacia el centro.', 'Sube la punta de abajo hasta el borde superior.', 'Dobla los lados hacia arriba para cerrar el corazón.'];
    const figuras = [
      '<path d="M130 12 223 104 130 196 37 104Z" fill="#e7aca9"/><path d="M92 50H168" class="b-pliegue"/>',
      '<path d="M92 50H168L223 104 130 196 37 104Z" fill="#e7aca9"/><path d="M92 50 130 88 168 50" fill="#b96d78"/><path d="M75 142H185" class="b-pliegue"/>',
      '<path d="M92 50H168L223 104 183 144H77L37 104Z" fill="#e7aca9"/><path d="M77 144 130 50 183 144" fill="#b96d78"/><path d="M130 144 67 80M130 144 193 80" class="b-pliegue"/>',
      '<path d="M130 178 61 109C20 69 74 25 107 51L130 73 153 51C186 25 240 69 199 109Z" fill="#ab4c66"/><path d="M130 73V178" stroke="#81364a"/><text x="130" y="105" text-anchor="middle" fill="#fff4da" font-style="italic" font-size="19">Para ti, Cara mia</text>',
    ];
    host.innerHTML = `
      <div class="b-origami"><svg viewBox="0 0 260 205" aria-hidden="true"></svg></div>
      <p aria-live="polite"></p><div class="b-acciones"><button>Hacer el primer doblez</button></div>`;
    const papel = host.querySelector('.b-origami');
    const dibujo = host.querySelector('svg');
    const texto = host.querySelector('p');
    const boton = host.querySelector('button');
    let paso = 0;
    let origen;
    function pintar() {
      dibujo.innerHTML = figuras[paso];
      texto.textContent = pasos[paso] ?? 'Para ti, Cara mia';
      boton.textContent = ['Hacer el primer doblez', 'Hacer el segundo doblez', 'Hacer el último doblez', 'Doblar otra vez'][paso];
    }
    boton.onclick = () => {
      paso = (paso + 1) % figuras.length;
      pintar();
    };
    papel.onpointerdown = (evento) => {
      if (paso === 3 || evento.button !== 0) return;
      origen = [evento.clientX, evento.clientY];
      papel.setPointerCapture(evento.pointerId);
    };
    papel.onpointercancel = () => { origen = undefined; };
    papel.onpointerup = (evento) => {
      if (!origen) return;
      if (Math.hypot(evento.clientX - origen[0], evento.clientY - origen[1]) >= 24) boton.click();
      origen = undefined;
    };
    pintar();
  }

  function museo(host) {
    const piezas = [
      ['Pelota de tenis de mesa', 'El tenis de mesa fue donde nos conocimos.', '<path d="M21 80 71 30" stroke="#9b6650" stroke-width="11" stroke-linecap="round"/><ellipse cx="64" cy="42" rx="23" ry="30" transform="rotate(42 64 42)" fill="#922f43"/><circle cx="91" cy="70" r="13" fill="#f6dfa5" stroke="#a77c42"/>'],
      ['Osito', 'El osito que te regalé, para que también te haga compañía.', '<g fill="#a36e54" stroke="#654c40" stroke-width="2"><circle cx="34" cy="30" r="13"/><circle cx="78" cy="30" r="13"/><ellipse cx="56" cy="76" rx="27" ry="22"/><circle cx="56" cy="51" r="29"/></g><ellipse cx="56" cy="62" rx="15" ry="10" fill="#e6bd97"/><path d="M48 48h1m13 0h1m-11 13h8" stroke="#4c352c" stroke-width="4" stroke-linecap="round"/>'],
      ['Monito azul', 'El monito azul que abrazas.', '<g fill="#59738b" stroke="#385469" stroke-width="2"><circle cx="29" cy="51" r="12"/><circle cx="83" cy="51" r="12"/><ellipse cx="56" cy="76" rx="26" ry="21"/><circle cx="56" cy="53" r="27"/></g><path d="M93 89q16-5 11-19" fill="none" stroke="#59738b" stroke-width="7" stroke-linecap="round"/><path d="M51 46c-16-13-23 17-8 21q13 12 26 0c15-4 8-34-8-21l-5 6z" fill="#d8a385"/><path d="M47 54h1m15 0h1m-12 9q4 4 8 0" fill="none" stroke="#3b4243" stroke-width="2.5" stroke-linecap="round"/>'],
    ];
    host.innerHTML = `<div class="b-vitrina">${piezas.map(([nombre,, dibujo]) => `
      <button aria-pressed="false"><svg viewBox="0 0 112 106" aria-hidden="true">${dibujo}</svg><span>${nombre}</span></button>`).join('')}</div>
      <div class="b-placa" aria-live="polite">Toca una pieza para leer su plaquita.</div>`;
    const botones = [...host.querySelectorAll('button')];
    botones.forEach((boton, indice) => {
      boton.onclick = () => {
        botones.forEach((pieza) => pieza.setAttribute('aria-pressed', pieza === boton));
        host.querySelector('.b-placa').textContent = piezas[indice][1];
      };
    });
  }
  function abrirAudio() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    const audio = Audio ? new Audio() : null;
    if (audio) audio.resume().catch(() => {});
    return audio;
  }

  function lluvia(host, { sonido, volumenPrincipal, activarSonido, ocuparAudio, notificar }) {
    host.innerHTML = `
      <div class="b-ventana" aria-hidden="true"></div>
      <div class="b-acciones"><button aria-pressed="false">Activar lluvia</button><button hidden>Escuchar lluvia</button></div>
      <label for="lluvia-intensidad">Intensidad</label>
      <input id="lluvia-intensidad" type="range" min="1" max="10" value="5">`;
    const ventana = host.querySelector('.b-ventana');
    const [boton, escuchar] = host.querySelectorAll('button');
    const intensidad = host.querySelector('input');
    let audio;
    let volumen;
    let activa = false;
    for (let indice = 0; indice < 24; indice++) {
      const gota = document.createElement('i');
      gota.style.left = `${(indice * 29) % 100}%`;
      gota.style.animationDelay = `${-(indice * 0.133)}s`;
      gota.style.top = `${(indice * 19) % 100}%`;
      ventana.append(gota);
    }
    function cambiarIntensidad() {
      const nivel = Number(intensidad.value);
      ventana.style.setProperty('--duracion-lluvia', `${1.25 - nivel * 0.075}s`);
      ventana.style.setProperty('--densidad-lluvia', (0.25 + nivel * 0.049).toFixed(2));
      if (volumen) volumen.gain.setTargetAtTime(activa ? volumenPrincipal() * nivel * 0.024 : 0, audio.currentTime, 0.18);
    }
    function iniciarSonido() {
      audio = abrirAudio();
      if (!audio) return;
      const ruido = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
      const muestras = ruido.getChannelData(0);
      for (let i = 0; i < muestras.length; i++) muestras[i] = Math.random() * 2 - 1;
      const fuente = audio.createBufferSource();
      const filtro = audio.createBiquadFilter();
      filtro.type = 'lowpass';
      filtro.frequency.value = 600;
      volumen = audio.createGain();
      volumen.gain.value = 0;
      fuente.buffer = ruido;
      fuente.loop = true;
      fuente.connect(filtro).connect(volumen).connect(audio.destination);
      fuente.start();
    }
    function sincronizarSonido() {
      ocuparAudio(activa && sonido());
      escuchar.hidden = !activa || sonido() || !activarSonido;
      if (activa && sonido() && !audio) iniciarSonido();
      cambiarIntensidad();
    }
    intensidad.oninput = cambiarIntensidad;
    escuchar.onclick = () => {
      activarSonido();
      boton.focus();
    };
    boton.onclick = () => {
      activa = !activa;
      ventana.classList.toggle('b-lloviendo', activa);
      boton.setAttribute('aria-pressed', activa);
      boton.textContent = activa ? 'Detener lluvia' : 'Activar lluvia';
      if (activa && sonido() && !audio) iniciarSonido();
      if (activa && !sonido()) notificar('Puedes habilitar el sonido del álbum para escuchar la lluvia.');
      sincronizarSonido();
    };
    sincronizarSonido();
    window.addEventListener('calendario:sonido', sincronizarSonido);
    window.addEventListener('calendario:volumen', cambiarIntensidad);
    return () => {
      window.removeEventListener('calendario:volumen', cambiarIntensidad);
      window.removeEventListener('calendario:sonido', sincronizarSonido);
      if (audio) audio.close();
    };
  }

  function mirador(host) {
    host.innerHTML = `
      <figure>
        <div class="b-panorama" tabindex="0" role="region" aria-label="Panorámica del mirador"></div>
        <p class="b-instruccion" hidden>Desliza la foto de un lado al otro para recorrer el mirador.</p>
        <figcaption>Me encantaría que algún día subiéramos juntos al mirador de Cristo Rey.</figcaption>
      </figure>`;
    const zona = host.querySelector('.b-panorama');
    const instruccion = host.querySelector('.b-instruccion');
    const foto = new Image();
    foto.alt = 'Panorámica desde el mirador de Cristo Rey, Cúcuta';
    foto.draggable = false;
    foto.onload = () => {
      zona.replaceChildren(foto);
      instruccion.hidden = false;
    };
    foto.onerror = () => {
      zona.classList.add('b-panorama-pendiente');
      zona.removeAttribute('tabindex');
      zona.textContent = 'La panorámica del mirador estará disponible cuando se añada la foto.';
    };
    foto.src = 'assets/fotos/mirador-cristo-rey.jpg';
    return () => {
      foto.onload = null;
      foto.onerror = null;
    };
  }

  function cupon(host, { notificar }) {
    host.innerHTML = `
      <div class="b-cupon"><p>Cara mia, este cupón vale por besos, abrazos y masajes ilimitados de espalda y de pies. Sin fecha de vencimiento</p></div>
      <button>Guardar cupón</button>`;
    host.querySelector('button').onclick = () => imagen('cupon-para-cara-mia.png', (dibujo) => {
      dibujo.fillStyle = '#723847';
      dibujo.font = 'italic 60px Georgia';
      dibujo.fillText('Cara mia', 450, 185);
      dibujo.font = '34px Georgia';
      dibujo.fillText('Este cupón vale por besos, abrazos', 450, 280);
      dibujo.fillText('y masajes ilimitados de espalda y de pies.', 450, 335);
      dibujo.font = 'italic 32px Georgia';
      dibujo.fillText('Sin fecha de vencimiento', 450, 440);
    }, notificar);
  }

  function perfume(host, { notificar }) {
    const notas = ['Oud', 'Sándalo', 'Cedro', 'Rosa', 'Ámbar', 'Vainilla'];
    host.innerHTML = `
      <div class="b-frasco" aria-hidden="true"></div>
      <fieldset><legend>Elige tres notas</legend>
        <div class="b-notas">${notas.map((nota) => `<label><input type="checkbox" value="${nota}"> ${nota}</label>`).join('')}</div>
      </fieldset>
      <label for="nombre-perfume">Nombre de tu perfume</label>
      <input type="text" id="nombre-perfume" maxlength="44">
      <div class="b-acciones"><button>Guardar frasco</button></div>`;
    const frasco = host.querySelector('.b-frasco');
    const nombre = host.querySelector('#nombre-perfume');
    const ingredientes = [...host.querySelectorAll('input[type="checkbox"]')];
    function elegidas() {
      return ingredientes.filter((ingrediente) => ingrediente.checked);
    }
    function actualizarFrasco() {
      frasco.textContent = nombre.value.trim() || 'Gabriela';
      const completo = elegidas().length === 3;
      ingredientes.forEach((ingrediente) => { ingrediente.disabled = completo && !ingrediente.checked; });
    }
    nombre.oninput = actualizarFrasco;
    ingredientes.forEach((ingrediente) => { ingrediente.onchange = actualizarFrasco; });
    host.querySelector('button').onclick = () => {
      const mezcla = elegidas();
      if (mezcla.length !== 3) {
        notificar('Elige tres notas para guardar tu perfume.');
        ingredientes.find((ingrediente) => !ingrediente.checked)?.focus();
        return;
      }
      if (!nombre.value.trim()) {
        notificar('Ponle un nombre a tu perfume.');
        nombre.focus();
        return;
      }
      imagen('perfume-de-gabriela.png', (dibujo) => {
        dibujo.fillStyle = '#864c50';
        dibujo.fillRect(359, 103, 182, 54);
        dibujo.fillStyle = '#aa714c';
        dibujo.fillRect(265, 154, 370, 355);
        dibujo.fillStyle = '#eed9ab';
        dibujo.fillRect(288, 268, 324, 145);
        dibujo.fillStyle = '#4f3334';
        dibujo.font = 'italic 41px Georgia';
        dibujo.fillText(nombre.value.trim(), 450, 325, 299);
        dibujo.font = '23px Georgia';
        dibujo.fillText(mezcla.map((ingrediente) => ingrediente.value).join(' · '), 450, 375, 298);
      }, notificar);
    };
    actualizarFrasco();
  }

  function piano(host, { sonido, volumenPrincipal, activarSonido, ocuparAudio, notificar }) {
    const teclas = ['Do', 'Sol', 'La', 'Si', 'Do agudo', 'Re agudo', 'Mi agudo', 'Fa agudo'];
    const atajos = 'asdfghjk';
    const notas = [60, 67, 69, 71, 72, 74, 76, 77];
    const melodia = [0, 1, 4, 5, 6, 7, 6, 5, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4];
    const tiempos = [0, 2, 4, 6, 7, 8, 10, 12, 16, 17, 18, 20, 22, 23, 24, 26, 28, 32];
    const armonia = [
      [48, 55, 64], [48, 55, 64], [45, 52, 60], [45, 52, 60],
      [41, 48, 57], [43, 50, 59], [48, 55, 64], [48, 55, 64], [48, 55, 64],
    ];
    host.innerHTML = `<p>Sigue las teclas resaltadas para tocar el inicio de <i>Can’t Help Falling in Love</i>.</p>
      <div class="b-piano" role="group" aria-label="Teclado de piano">
      ${teclas.map((tecla, indice) => `<button aria-keyshortcuts="${atajos[indice].toUpperCase()}" aria-label="${tecla}, tecla ${atajos[indice].toUpperCase()}"><span>${tecla.replace(' agudo', '′')}</span><kbd>${atajos[indice].toUpperCase()}</kbd></button>`).join('')}
      </div>
      <p aria-live="polite"></p><div class="b-acciones"><button hidden>Escuchar el dueto</button><button>Empezar de nuevo</button></div>`;
    const teclados = [...host.querySelectorAll('.b-piano button')];
    const aviso = host.querySelector('p[aria-live]');
    const [escuchar, reiniciar] = host.querySelector('.b-acciones').children;
    let audio;
    let salidas;
    let siguiente = 0;
    let reproduciendo = false;
    let espera;
    function salida() {
      if (audio && audio.state !== 'closed') return audio;
      audio = abrirAudio();
      if (audio) {
        ocuparAudio(true);
        salidas = audio.createGain();
        salidas.gain.value = volumenPrincipal();
        salidas.connect(audio.destination);
      }
      return audio;
    }
    function nota(midi, momento, fuerza, duracion = 0.7) {
      const tono = audio.createOscillator();
      const volumen = audio.createGain();
      tono.type = 'triangle';
      tono.frequency.value = 440 * 2 ** ((midi - 69) / 12);
      volumen.gain.setValueAtTime(0.0001, momento);
      volumen.gain.exponentialRampToValueAtTime(fuerza, momento + 0.012);
      volumen.gain.exponentialRampToValueAtTime(0.0001, momento + duracion);
      tono.connect(volumen).connect(salidas);
      tono.start(momento);
      tono.stop(momento + duracion);
    }
    function actualizarPiano() {
      teclados.forEach((boton, indice) => boton.classList.toggle('b-tecla-guia', indice === melodia[siguiente]));
      escuchar.hidden = siguiente < melodia.length;
      aviso.textContent = escuchar.hidden ? `Siguiente nota: ${teclas[melodia[siguiente]]}.` : '¡Terminaste! Ya puedes escuchar el dueto.';
    }
    function pulsar(indice) {
      if (reproduciendo) return;
      if (sonido() && salida()) {
        nota(notas[indice], audio.currentTime, 0.18);
      }
      if (indice === melodia[siguiente]) {
        siguiente++;
        actualizarPiano();
      }
    }
    function parar() {
      clearTimeout(espera);
      reproduciendo = false;
      if (audio && audio.state !== 'closed') audio.close().catch(() => {});
      audio = undefined;
      ocuparAudio(false);
    }
    teclados.forEach((boton, indice) => { boton.onclick = () => pulsar(indice); });
    const piano = host.querySelector('.b-piano');
    piano.onkeydown = (event) => {
      if (event.ctrlKey || event.altKey || event.metaKey || event.repeat || event.key.length !== 1) return;
      const indice = atajos.indexOf(event.key.toLowerCase());
      if (indice === -1) return;
      event.preventDefault();
      teclados[indice].focus();
      pulsar(indice);
    };
    reiniciar.onclick = () => {
      parar();
      siguiente = 0;
      actualizarPiano();
      teclados[0].focus();
    };
    escuchar.onclick = () => {
      if (!sonido()) activarSonido?.();
      if (!sonido()) return notificar('Activa el sonido del álbum para escuchar el dueto.');
      if (reproduciendo) return;
      if (!salida()) return notificar('Este navegador no puede reproducir el piano.');
      reproduciendo = true;
      aviso.textContent = 'Escuchando el dueto…';
      const inicio = audio.currentTime + 0.05;
      const pulso = 0.28;
      melodia.forEach((indice, posicion) => nota(notas[indice], inicio + tiempos[posicion] * pulso, 0.19));
      armonia.forEach((acorde, compas) => {
        acorde.forEach((midi, indice) => nota(midi, inicio + (compas * 4 + indice) * pulso, 0.068, 1.1));
      });
      espera = setTimeout(() => {
        reproduciendo = false;
        actualizarPiano();
      }, 11000);
    };
    function sincronizarSonido() {
      if (sonido()) return;
      parar();
      actualizarPiano();
    }
    actualizarPiano();
    function ajustarVolumen() {
      if (audio && salidas) salidas.gain.setTargetAtTime(volumenPrincipal(),audio.currentTime,0.025);
    }
    window.addEventListener('calendario:volumen', ajustarVolumen);
    window.addEventListener('calendario:sonido', sincronizarSonido);
    return () => {
      window.removeEventListener('calendario:volumen', ajustarVolumen);
      window.removeEventListener('calendario:sonido', sincronizarSonido);
      parar();
    };
  }

  function cartaFinal(host, { flor }) {
    host.innerHTML = `
      <figure class="b-ramo" aria-label="Ramo de gerbera, lirio, girasol, orquídea, peonía y rosa">
        ${['gerbera', 'lirio', 'girasol', 'orquídea', 'peonía', 'rosa'].map(flor).join('')}
      </figure>
      <div class="b-carta">
        <p>Amor, me encantaría estar contigo en este momento. Sé que algún día vamos a pasar la Navidad juntos y espero con ansias que llegue ese día.</p>
        <p>Te amo demasiado. Eres una novia increíble y estoy muy, pero que muy feliz contigo. Gracias por ser mi novia.</p>
        <p>¡Feliz Navidad, Cara mia! Te amoooo ❤️</p>
      </div>`;
  }

  window.actividadesB = (dia, host, contexto) => {
    const actividades = [reto, cielo, jugadas, capsula, origami, museo, lluvia, mirador, cupon, perfume, piano, cartaFinal];
    const actividad = actividades[dia - 13];
    if (!actividad) return;
    const contenido = document.createElement('div');
    contenido.className = 'actividades-b';
    host.replaceChildren(contenido);
    return actividad(contenido, contexto);
  };
})();
