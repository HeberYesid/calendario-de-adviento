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
      <label for="reto-texto">Ponme un reto, amorcito. Enviamelo por Whatsapp porfis</label>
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

  function capsula(host, { notificar, buzon }) {
    const nombreArchivo = 'mi-carta-para-el-5-de-junio-de-2027.txt';
    const asunto = 'Amorcito, hoy abrimos nuestra carta ❤️';
    host.innerHTML = `<p>Escribe una carta para el 5 de junio de 2027, nuestro segundo aniversario.</p>
      <label for="capsula-texto">Tu carta para ese día</label>
      <textarea id="capsula-texto" rows="6" maxlength="20000" required></textarea>
      ${buzon ? '<button type="button" class="b-guardar-capsula">Guardar para nuestro aniversario</button><p class="b-estado-capsula" role="status"></p>' : ''}
      <div class="b-acciones"><button ${buzon ? 'hidden' : ''}>Preparar envío por correo</button><button>Descargar mi carta</button><button>Guardar recordatorio</button></div>
      <section class="b-correo" hidden aria-labelledby="titulo-correo">
        <h3 id="titulo-correo" tabindex="-1">Para que me llegue en nuestro aniversario</h3>
        <ol>
          <li><a href="https://mail.google.com/mail/?view=cm&amp;fs=1&amp;su=${encodeURIComponent(asunto)}" target="_blank" rel="noopener noreferrer">Abrir Gmail</a> y elegir mi dirección en «Para».</li>
          <li>Adjunta desde Descargas <strong>${nombreArchivo}</strong>.</li>
          <li>En las opciones de envío, elige <strong>Programar envío</strong>, selecciona el <strong>5 de junio de 2027</strong> y la hora que prefieras. Confirma y comprueba que el correo aparezca en <strong>Programados</strong>.</li>
        </ol>
      </section>`;
    const campo = host.querySelector('textarea');
    const [correo, carta, calendario] = host.querySelectorAll('.b-acciones button');
    const guardar = host.querySelector('.b-guardar-capsula');
    if (guardar) {
      guardar.onclick = async () => {
        if (!campo.value.trim()) { campo.focus(); notificar('Escribe tu carta antes de guardarla.'); return; }
        const estado = host.querySelector('.b-estado-capsula');
        guardar.disabled = true;
        campo.readOnly = true;
        estado.textContent = 'Guardando tu carta…';
        const controlador = new AbortController();
        const limite = setTimeout(() => controlador.abort(), 30000);
        try {
          const respuesta = await fetch('https://script.google.com/macros/s/' + buzon + '/exec', {
            method: 'POST', headers: {'Content-Type':'text/plain;charset=utf-8'},
            credentials: 'omit', referrerPolicy:'no-referrer', signal:controlador.signal,
            body: JSON.stringify({author:'Gabriela', text:campo.value}),
          });
          if (!respuesta.ok) throw new Error();
          const datos = await respuesta.json();
          if (datos.ok !== true || datos.sendDate !== '2027-06-05') throw new Error();
          guardar.textContent = 'Carta guardada';
          estado.textContent = 'Tu carta quedó guardada para el 5 de junio de 2027.';
        } catch {
          campo.readOnly = false;
          guardar.disabled = false;
          estado.textContent = 'No pudimos confirmar el guardado. Descarga una copia y comprueba con Heber si llegó antes de volver a enviarla.';
        } finally { clearTimeout(limite); }
      };
    }
    const pasos = host.querySelector('.b-correo');
    function guardarCarta() {
      if (!campo.value.trim()) {
        campo.focus();
        notificar('Escribe tu carta antes de continuar.');
        return false;
      }
      descargar(nombreArchivo, new Blob(
        ['\uFEFFPara abrir el 5 de junio de 2027\n\n', campo.value], { type: 'text/plain;charset=utf-8' },
      ));
      return true;
    }
    carta.onclick = () => {
      if (guardarCarta()) notificar('Guarda la carta donde puedas encontrarla en nuestro aniversario.');
    };
    correo.onclick = () => {
      if (!guardarCarta()) return;
      pasos.hidden = false;
      pasos.querySelector('h3').focus();
    };
    campo.addEventListener('input', () => { pasos.hidden = true; });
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
      dibujo.getAnimations().forEach(animacion => animacion.cancel());
      dibujo.animate([
        {transform:'perspective(480px) rotateX(-32deg) scaleY(.88)'},
        {transform:'perspective(480px) rotateX(0) scaleY(1)'},
      ], {duration:350,easing:'ease-out'});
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
      ['Lupita', 'Lupita, nuestra pequeña protagonista de tres colores.', '<path d="M73 86q30 9 24-23" fill="none" stroke="#b76d39" stroke-width="11" stroke-linecap="round"/><ellipse cx="57" cy="77" rx="26" ry="19" fill="#f5e6d1" stroke="#70554b" stroke-width="2"/><path d="m30 50 3-29 18 13q8-3 15 0l16-12 2 30q2 23-26 26-29 0-28-28z" fill="#fbefdf" stroke="#70554b" stroke-width="2"/><path d="m32 48 3-24 16 12q-1 16-10 20z" fill="#b96b35"/><path d="m67 35 13-10 2 25q-13 6-16-5z" fill="#403a39"/><path d="M40 52q4-3 8 0m17 0q4-3 8 0m-21 7h7l-3 4z" fill="#463632" stroke="#463632" stroke-linecap="round"/><path d="m35 59-12-2m13 6-12 2m49-7 12-3m-12 7 11 1" stroke="#70554b"/>'],
      ['Netflix', 'Por todas las películas y series que hemos visto juntos, y las que todavía nos faltan.', '<rect x="18" y="16" width="76" height="76" rx="14" fill="#171416"/><path d="M38 28h11v50l-11 2zm24 0h11v52l-11-2z" fill="#b20710"/><path d="M38 28h12l23 52-12-2z" fill="#e50914"/>'],
      ['Viajes ASCUN', 'Una maleta para guardar los recuerdos de nuestros viajes universitarios de ASCUN.', '<path d="M45 38V27q0-5 5-5h14q5 0 5 5v11" fill="none" stroke="#624942" stroke-width="5"/><rect x="18" y="35" width="78" height="50" rx="7" fill="#bf8b59" stroke="#634c3f" stroke-width="3"/><path d="M32 36v48m49-48v48" stroke="#805d43" stroke-width="6"/><g transform="rotate(-9 56 60)"><rect x="35" y="51" width="44" height="20" rx="2" fill="#fff1d4"/><text x="57" y="65" text-anchor="middle" fill="#375542" font-family="sans-serif" font-weight="bold" font-size="11">ASCUN</text></g>'],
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

  function abrazo(host) {
    host.innerHTML = `
      <button type="button" class="b-abrazo" aria-label="Descubrir tu abrazo" aria-controls="mensaje-abrazo" aria-expanded="false">
        <img src="assets/fotos/abrazo-dia-19.png" alt="Tú y yo, dándote un beso en la frente.">
        <span>Toca la foto para recibir tu abrazo.</span>
      </button>
      <div role="status"><blockquote id="mensaje-abrazo" hidden>Amorcito, si estuvieras aquí, ya te habría jalado de la mano para darte un abrazo de esos que duran un poquito más. Te debo ese abrazo para cuando nos veamos. ❤️</blockquote></div>`;
    const boton = host.querySelector('button');
    const mensaje = host.querySelector('blockquote');
    const imagen = boton.querySelector('img');
    imagen.onerror = () => {
      imagen.hidden = true;
      boton.querySelector('span').textContent = 'Recibir tu abrazo';
    };
    boton.onclick = () => {
      mensaje.hidden = !mensaje.hidden;
      boton.setAttribute('aria-expanded', String(!mensaje.hidden));
      boton.setAttribute('aria-label', mensaje.hidden ? 'Descubrir tu abrazo' : 'Cerrar el mensaje');
      boton.querySelector('span').textContent = mensaje.hidden ? (imagen.hidden ? 'Recibir tu abrazo' : 'Toca la foto para recibir tu abrazo.') : 'Cerrar el mensaje';
    };
  }

  function mirador(host) {
    host.innerHTML = `
      <figure>
        <div id="foto-mirador" class="b-panorama" role="region" aria-label="Foto del mirador de Cristo Rey"></div>
        <button type="button" aria-controls="foto-mirador" aria-expanded="false" hidden>Ampliar foto</button>
        <figcaption>Me encantaría que volver algún día juntos al mirador de Cristo Rey que se sienta igual de especial que la primera vez.</figcaption>
      </figure>`;
    const zona = host.querySelector('.b-panorama');
    const ampliar = host.querySelector('button');
    const foto = new Image();
    foto.alt = 'Escaleras de mosaicos de colores que suben hasta la estatua de Cristo Rey, en Cúcuta.';
    foto.draggable = false;
    foto.onload = () => {
      zona.replaceChildren(foto);
      ampliar.hidden = false;
    };
    ampliar.onclick = () => {
      const grande = zona.classList.toggle('ampliada');
      ampliar.textContent = grande ? 'Ver foto completa' : 'Ampliar foto';
      ampliar.setAttribute('aria-expanded',String(grande));
      if (grande) {
        zona.tabIndex = 0;
        zona.scrollLeft = (zona.scrollWidth - zona.clientWidth) / 2;
        zona.focus({preventScroll:true});
      } else {
        zona.removeAttribute('tabindex');
        zona.scrollLeft = 0;
      }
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

  function sobres(host) {
    const recuerdos = [
      ['Tus carita hermosa', 'Adoro esa carita que haces en nuestra foto. Yo intento darte un beso serio y tú sacas la lengua. Esa foto me sigue haciendo sonreír.'],
      ['Tu compañía', 'Adoro cada momento que paso junto a ti.'],
      ['Tu ternura', 'Adoro imaginarte abrazando a tu monito azul. Algún día quiero estar ahí para que me toque uno de esos abrazos a mí.'],
    ];
    host.innerHTML = '<p>Amorcito, guardé una cosita que adoro de ti en cada sobre. Abre el que quieras primero.</p>' +
      recuerdos.map(([titulo, texto]) => `<details class="b-sobre"><summary>${titulo}</summary><p>${texto}</p></details>`).join('');
  }

  function piano(host, { sonido, volumenPrincipal, activarSonido, ocuparAudio, notificar }) {
    const teclas = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si♭', 'Do agudo'];
    const atajos = 'asdfghjk';
    // Inicio en fa mayor: https://noobnotes.net/cant-help-falling-in-love-elvis-presley/
    const notas = [60, 62, 64, 65, 67, 69, 70, 72];
    const melodia = [3,7,4,3, 4,5,6,5,4, 0,1,2,3, 4,5,6,5,4,3];
    // Subdivisiones ternarias. El descenso sol–fa pertenece a la misma sílaba.
    const tiempos = [0,3,6,8, 12,15,18,21,24, 29,30,33,36, 41,42,45,48,51,54];
    const armonia = [
      [41,48,57], [45,52,60], [50,57,65], [46,53,62], [48,55,64],
      [46,53,62], [48,55,64], [41,48,57], [48,55,64], [41,48,57],
    ];
    host.innerHTML = `<p><i>Can’t Help Falling in Love</i> · Elvis Presley</p>
      <button class="b-reproducir">Reproducir canción</button>
      <p>Sigue las teclas resaltadas para tocar el inicio en piano.</p>
      <div class="b-piano" role="group" aria-label="Teclado de piano">
      ${teclas.map((tecla, indice) => `<button aria-keyshortcuts="${atajos[indice].toUpperCase()}" aria-label="${tecla}, tecla ${atajos[indice].toUpperCase()}"><span>${tecla.replace(' agudo', '′')}</span><kbd>${atajos[indice].toUpperCase()}</kbd></button>`).join('')}
      </div>
      <p aria-live="polite"></p><div class="b-acciones"><button hidden>Escuchar el dueto</button><button>Empezar de nuevo</button></div>`;
    const teclados = [...host.querySelectorAll('.b-piano button')];
    const aviso = host.querySelector('p[aria-live]');
    const reproducir = host.querySelector('.b-reproducir');
    const cancion = new Audio();
    cancion.preload = 'none';
    cancion.src = 'assets/audio/dia-23.mp3';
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
      pausarCancion();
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
      escuchar.textContent = 'Escuchar el dueto';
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
      pausarCancion();
      parar();
      siguiente = 0;
      actualizarPiano();
      teclados[0].focus();
    };
    function tocarArreglo() {
      if (reproduciendo) { parar(); actualizarPiano(); return; }
      pausarCancion();
      if (!sonido()) activarSonido?.();
      if (!sonido()) return notificar('Activa el sonido del álbum para escuchar el dueto.');
      if (!salida()) return notificar('Este navegador no puede reproducir el piano.');
      reproduciendo = true;
      escuchar.textContent = 'Detener dueto';
      aviso.textContent = 'Escuchando el dueto…';
      const inicio = audio.currentTime + 0.05;
      const pulso = 0.30;
      melodia.forEach((indice, posicion) => {
        const largo = (tiempos[posicion+1] ?? 60) - tiempos[posicion];
        nota(notas[indice], inicio + tiempos[posicion] * pulso, 0.60, largo * pulso + 0.16);
      });
      armonia.forEach((acorde, compas) => {
        acorde.forEach((midi, indice) => nota(midi, inicio + (compas * 6 + indice) * pulso, 0.10, 1.25));
      });
      espera = setTimeout(() => {
        parar();
        actualizarPiano();
      }, (60 * pulso + 0.3) * 1000);
    }
    function pausarCancion() {
      if (!cancion.paused) {
        cancion.pause();
        ocuparAudio(false);
      }
      reproducir.textContent = 'Reproducir canción';
    }
    cancion.onended = () => {
      reproducir.textContent = 'Reproducir canción';
      ocuparAudio(false);
    };
    reproducir.onclick = async () => {
      if (!cancion.paused) { pausarCancion(); return; }
      parar();
      actualizarPiano();
      ocuparAudio(true);
      if (!sonido()) activarSonido();
      cancion.volume = volumenPrincipal();
      try {
        await cancion.play();
        if (!cancion.paused) reproducir.textContent = 'Pausar canción';
      } catch (error) {
        if (error.name === 'AbortError' || !host.isConnected) return;
        ocuparAudio(false);
        notificar('No se pudo reproducir la grabación de Elvis.');
      }
    };
    escuchar.onclick = tocarArreglo;
    function sincronizarSonido() {
      if (sonido()) return;
      pausarCancion();
      parar();
      actualizarPiano();
    }
    actualizarPiano();
    function ajustarVolumen() {
      cancion.volume = volumenPrincipal();
      if (audio && salidas) salidas.gain.setTargetAtTime(volumenPrincipal(),audio.currentTime,0.025);
    }
    window.addEventListener('calendario:volumen', ajustarVolumen);
    window.addEventListener('calendario:sonido', sincronizarSonido);
    return () => {
      window.removeEventListener('calendario:volumen', ajustarVolumen);
      window.removeEventListener('calendario:sonido', sincronizarSonido);
      pausarCancion();
      cancion.onended = null;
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
    const actividades = [reto, cielo, jugadas, capsula, origami, museo, abrazo, mirador, cupon, sobres, piano, cartaFinal];
    const actividad = actividades[dia - 13];
    if (!actividad) return;
    const contenido = document.createElement('div');
    contenido.className = 'actividades-b';
    host.replaceChildren(contenido);
    return actividad(contenido, contexto);
  };
})();
