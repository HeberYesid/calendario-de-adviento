(() => {
  const activities = {
    1: welcome,
    2: photo,
    3: record,
    4: crossword,
    5: candles,
    6: portrait,
    7: recipe,
    8: story,
    9: voice,
    10: room,
    11: stars,
    12: poem,
  };

  window.actividadesA = (day, host, context) => {
    const page = document.createElement('div');
    page.className = 'acta';
    host.replaceChildren(page);
    return activities[day]?.(page, context);
  };

  function welcome(page, context) {
    page.innerHTML = '<div class="acta-letter"><p class="acta-script">Cara mia,</p>' +
      '<p>Te hice este calendario de adviento para acompañarte en diciembre. Entre sus hojas guardé recuerdos de los dos, juegos para hacerte sonreír y algunos deseos que me gustaría vivir contigo.</p>' +
      '<p>Abre una página cada día. Cada una tiene algo que quise guardar para ti.</p>' +
      '<p class="acta-script acta-signature">Con todo mi amor,<br>Heber</p>' +
      '<div class="acta-letter-flower" aria-hidden="true">' + context.flor('gerbera') + '</div></div>';
  }

  function photo(page) {
    page.innerHTML = '<figure class="acta-photo-frame"><div class="acta-portrait-frame">' +
      '<img src="assets/fotos/bajo-las-luces.jpg" alt="Nuestra foto bajo las luces"><canvas aria-hidden="true"></canvas></div>' +
      '<figcaption>Me encantaría poder pasar Navidad contigo y, algún día, prender las velitas juntos.</figcaption></figure>' +
      '<p>Desliza el dedo sobre el cristal para desempañarlo.</p>' +
      '<button type="button">Revelar la foto</button>';
    const canvas = page.querySelector('canvas');
    const button = page.querySelector('button');
    const brush = canvas.getContext('2d');
    canvas.width = 480;
    canvas.height = 360;
    const mist = brush.createLinearGradient(0, 0, 480, 360);
    mist.addColorStop(0, '#eee9dd');
    mist.addColorStop(1, '#c4cbc3');
    brush.fillStyle = mist;
    brush.fillRect(0, 0, 480, 360);
    const droplets = Array.from({ length: 155 }, (_, i) => ({
      x: (i * 97.3) % 480,
      y: (i * 47.9) % 360,
      radius: 0.7 + (i % 7) * 0.35,
    }));
    brush.fillStyle = '#687a742b';
    for (const droplet of droplets) {
      brush.beginPath();
      brush.ellipse(droplet.x, droplet.y, droplet.radius, droplet.radius * 1.5, 0, 0, Math.PI * 2);
      brush.fill();
    }
    brush.globalCompositeOperation = 'destination-out';
    brush.lineWidth = 78;
    brush.lineCap = 'round';
    let pointer;
    let last;
    function wipe(event) {
      const next = canvasPoint(canvas, event);
      brush.beginPath();
      brush.moveTo(last?.x ?? next.x, last?.y ?? next.y);
      brush.lineTo(next.x + 0.01, next.y);
      brush.stroke();
      last = next;
    }
    canvas.addEventListener('pointerdown', (event) => {
      if (pointer !== undefined || event.button !== 0) return;
      pointer = event.pointerId;
      canvas.setPointerCapture(pointer);
      wipe(event);
    });
    canvas.addEventListener('pointermove', (event) => {
      if (event.pointerId === pointer) wipe(event);
    });
    canvas.addEventListener('lostpointercapture', (event) => {
      if (event.pointerId !== pointer) return;
      pointer = undefined;
      last = undefined;
    });
    button.addEventListener('click', () => {
      canvas.hidden = !canvas.hidden;
      button.textContent = canvas.hidden ? 'Volver a cubrir la foto' : 'Revelar la foto';
      if (!canvas.hidden) {
        brush.globalCompositeOperation = 'source-over';
        brush.fillStyle = mist;
        brush.fillRect(0, 0, 480, 360);
        brush.globalCompositeOperation = 'destination-out';
      }
    });
  }

  // Texto de la dedicatoria y tiempos del remix de Leon Leiden (LRCLIB 8484809).
  // Una pausa sin texto deja el panel sin verso resaltado durante el instrumental.
  const letraDisco = [
    [16.25, 'Feel like sun'],
    [18.71, 'On my skin'],
    [20.73, 'So this is love'],
    [23.06, 'I know it is'],
    [24.95, 'I know it sounds super cliché'],
    [27.15, 'But you make me feel some type of way'],
    [29.20, 'This is falling, falling in love'],
    [34.37, 'Acaso no te has dado cuenta'],
    [35.80, 'De lo bien que me complementas'],
    [37.70, 'Si quieres te invito un helado'],
    [39.26, 'Y te explico lo chido que haces que me sienta'],
    [41.48, 'Contigo estoy high sin avión (eh)'],
    [43.47, 'Me haces perder la razón (eh-eh)'],
    [45.22, 'Estoy todo el día pensándote'],
    [46.82, 'Con mariposas en el corazón'],
    [48.47, 'Y tú (tú)'],
    [50.46, 'Me pones todo de cabeza'],
    [52.54, 'Tú (tú)'],
    [54.16, 'Eras esa última pieza'],
    [56.31, 'Tú (tú)'],
    [57.66, 'Eres tan diferente'],
    [59.68, 'Y no hay nadie que me vuele así la mente'],
    [62.46, 'Como lo haces tú'],
    [67.06, 'Feel like sun'],
    [68.04, 'On my skin'],
    [71.24, 'So this is love'],
    [73.30, 'I know it is'],
    [75.68, 'I know it sounds super cliché'],
    [77.44, 'But you make me feel some type of way'],
    [79.29, 'This is falling, falling in love'],
    [84.53, 'I know it sounds super cliché'],
    [86.58, 'But you make me feel some type of way'],
    [88.31, 'This is falling, falling in love, yeah'],
    [94.10, ''],
    [97.06, 'This is falling, falling in love'],
    [102.27, ''],
    [106.05, 'This is falling, falling in love'],
    [111.26, ''],
  ];

  function seguirLetra(audio, panel) {
    const pista = audio.addTextTrack('metadata', 'Letra sincronizada');
    pista.mode = 'hidden';
    let anterior = null;
    for (const [i, [inicio, texto]] of letraDisco.entries()) {
      if (!texto) continue;
      const linea = document.createElement('p');
      linea.textContent = texto;
      const marca = new VTTCue(inicio, letraDisco[i + 1][0], texto);
      marca.id = String(panel.children.length);
      panel.append(linea);
      pista.addCue(marca);
    }
    function actualizarLetra() {
      const marca = pista.activeCues?.[0];
      const actual = marca ? panel.children[Number(marca.id)] : null;
      if (actual === anterior) return;
      anterior?.removeAttribute('aria-current');
      anterior = actual;
      if (actual) {
        actual.setAttribute('aria-current', 'true');
        panel.scrollTop = actual.offsetTop - (panel.clientHeight - actual.offsetHeight) / 2;
      }
    }
    pista.oncuechange = actualizarLetra;
    audio.addEventListener('seeked', () => {
      actualizarLetra();
      if (audio.currentTime < letraDisco[0][0]) panel.scrollTop = 0;
    });
  }

  function record(page, context) {
    page.innerHTML = '<div class="acta-disc-area"><button type="button" class="acta-disc" aria-label="Reproducir la canción" aria-pressed="false"><span>Para<br><em>Cara mia</em></span></button></div>' +
      '<p class="acta-centered"><i>This is what falling in love feels like</i><br>JVKE · Leon Leiden Remix</p>' +
      '<audio class="acta-player" controls preload="metadata" src="assets/audio/dia-03.mp3" aria-label="Canción dedicada de JVKE y Leon Leiden"></audio>' +
      '<p class="acta-centered acta-disc-hint" role="status">Toca el disco para escuchar.</p>' +
      '<section class="acta-letra"><h3 id="titulo-letra">Letra</h3>' +
      '<div class="acta-versos-disco" role="region" aria-labelledby="titulo-letra" tabindex="0"></div></section>';
    const disc = page.querySelector('button');
    const audio = page.querySelector('audio');
    const hint = page.querySelector('.acta-disc-hint');
    seguirLetra(audio, page.querySelector('.acta-versos-disco'));
    function actualizar() {
      const sonando = !audio.paused && !audio.ended;
      disc.setAttribute('aria-pressed', String(sonando));
      disc.setAttribute('aria-label', sonando ? 'Pausar la canción' : 'Reproducir la canción');
      hint.textContent = sonando ? 'Toca el disco para pausar.' : 'Toca el disco para escuchar.';
    }
    function errorAudio() { hint.textContent = 'No se pudo reproducir la canción.'; }
    disc.onclick = () => {
      if (audio.paused) audio.play().catch(error => { if (error.name !== 'AbortError') errorAudio(); });
      else audio.pause();
    };
    audio.onplay = () => { if (!context.sonido()) context.activarSonido(); actualizar(); };
    audio.onpause = audio.onended = actualizar;
    audio.onerror = errorAudio;
    const silenciar = () => { if (!context.sonido()) audio.pause(); };
    window.addEventListener('calendario:sonido',silenciar);
    return () => {
      window.removeEventListener('calendario:sonido',silenciar);
      audio.pause();
    };
  }

  function crossword(page) {
    const words = [
      { answer: 'CARAMIA', row: 3, column: 0, vertical: false, clue: 'Así te llamo yo.' },
      { answer: 'TENISDEMESA', row: 0, column: 5, vertical: true, clue: 'Donde nos conocimos.' },
      { answer: 'PARQUEPLAYA', row: 6, column: 0, vertical: false, clue: 'Donde te pedí que fueras mi novia.' },
    ];
    page.innerHTML = '<p>Elige una pista y escribe la respuesta sin espacios.</p><ol class="acta-clues"></ol>' +
      '<div class="acta-crossword" role="group" aria-label="Casillas del crucigrama"></div>' +
      '<button type="button" class="acta-check">Comprobar respuestas</button><p class="acta-status" role="status"></p>';
    const grid = page.querySelector('.acta-crossword');
    const clues = page.querySelector('.acta-clues');
    const status = page.querySelector('.acta-status');
    const cells = new Map();
    let active = words[0];

    for (const [wordIndex, word] of words.entries()) {
      word.cells = [...word.answer].map((letter, index) => {
        const x = word.column + (word.vertical ? 0 : index);
        const y = word.row + (word.vertical ? index : 0);
        const key = y * 11 + x;
        if (!cells.has(key)) cells.set(key, { x, y, letter, words: [] });
        const cell = cells.get(key);
        cell.words.push(word);
        return cell;
      });
      const item = document.createElement('li');
      word.button = document.createElement('button');
      word.button.type = 'button';
      word.button.textContent = word.clue;
      word.button.addEventListener('click', () => {
        selectWord(word);
        word.cells[0].input.focus();
      });
      item.append(word.button);
      clues.append(item);
      word.cells[0].number = wordIndex + 1;
    }

    for (const [, cell] of [...cells].sort(([a], [b]) => a - b)) {
      const wrapper = document.createElement('label');
      wrapper.className = 'acta-cell';
      wrapper.style.gridArea = (cell.y + 1) + ' / ' + (cell.x + 1);
      if (cell.number) {
        const number = document.createElement('span');
        number.textContent = cell.number;
        number.setAttribute('aria-hidden', 'true');
        wrapper.append(number);
      }
      const input = document.createElement('input');
      cell.input = input;
      input.maxLength = 1;
      input.autocomplete = 'off';
      input.autocapitalize = 'characters';
      input.spellcheck = false;
      input.setAttribute('aria-label', 'Fila ' + (cell.y + 1) + ', columna ' + (cell.x + 1));
      input.addEventListener('focus', () => {
        if (!cell.words.includes(active)) selectWord(cell.words[0]);
        input.select();
      });
      input.addEventListener('input', () => {
        input.value = normalize(input.value);
        input.removeAttribute('aria-invalid');
        status.textContent = '';
        if (input.value) active.cells[active.cells.indexOf(cell) + 1]?.input.focus();
      });
      input.addEventListener('paste', (event) => {
        event.preventDefault();
        const letters = normalize(event.clipboardData.getData('text'));
        const from = active.cells.indexOf(cell);
        const target = active.cells.slice(from, from + letters.length);
        for (const [index, destination] of target.entries()) {
          destination.input.value = letters[index];
          destination.input.removeAttribute('aria-invalid');
        }
        status.textContent = '';
        target.at(-1)?.input.focus();
      });
      input.addEventListener('keydown', (event) => {
        const steps = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
        const step = steps[event.key];
        if (step) {
          event.preventDefault();
          const [dx, dy] = step;
          const x = cell.x + dx;
          const next = x >= 0 && x < 11 ? cells.get((cell.y + dy) * 11 + x) : null;
          const word = cell.words.find((candidate) => candidate.vertical === (dy !== 0));
          if (word) selectWord(word);
          next?.input.focus();
        }
        if (event.key === 'Backspace' && !input.value) active.cells[active.cells.indexOf(cell) - 1]?.input.focus();
      });
      wrapper.append(input);
      grid.append(wrapper);
    }

    function selectWord(word) {
      active = word;
      for (const candidate of words) candidate.button.setAttribute('aria-pressed', candidate === word);
      for (const cell of cells.values()) cell.input.classList.toggle('acta-cell-active', cell.words.includes(word));
    }

    function normalize(value) {
      return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z]/g, '');
    }

    selectWord(active);
    page.querySelector('.acta-check').addEventListener('click', () => {
      let solved = true;
      let empty = false;
      for (const cell of cells.values()) {
        empty ||= !cell.input.value;
        const wrong = cell.input.value !== cell.letter;
        if (wrong && cell.input.value) cell.input.setAttribute('aria-invalid', 'true');
        else cell.input.removeAttribute('aria-invalid');
        solved &&= !wrong;
      }
      status.textContent = solved ? '¡Lo resolviste! Tres recuerdos en un solo crucigrama.' :
        empty ? 'Todavía quedan casillas por llenar. Las letras marcadas necesitan un cambio.' : 'Revisa las letras marcadas e inténtalo de nuevo.';
    });
  }

  function candles(page) {
    page.innerHTML = '<p class="acta-centered">7 de diciembre de 2027</p><div class="acta-candles">' +
      [1, 2].map((number) => '<button type="button" class="acta-candle" aria-label="Velita ' + number + '" aria-pressed="false">' +
        '<span class="acta-flame" aria-hidden="true"></span><span class="acta-wick"></span><span class="acta-wax"></span>' +
        '<span class="acta-candle-caption">Encender velita ' + number + '</span></button>').join('') +
      '</div><div role="status"><blockquote hidden>Cara mia, ojalá el próximo 7 de diciembre podamos prender las velitas juntos. Ese es mi deseo.</blockquote></div>';
    const buttons = [...page.querySelectorAll('button')];
    for (const [index, button] of buttons.entries()) {
      button.addEventListener('click', () => {
        const lit = button.getAttribute('aria-pressed') === 'true';
        button.setAttribute('aria-pressed', !lit);
        button.querySelector('.acta-candle-caption').textContent = (lit ? 'Encender' : 'Apagar') + ' velita ' + (index + 1);
        page.querySelector('blockquote').hidden = !buttons.every((candle) => candle.getAttribute('aria-pressed') === 'true');
      });
    }
  }

  function canvasPoint(canvas, event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * canvas.width / rect.width,
      y: (event.clientY - rect.top) * canvas.height / rect.height,
    };
  }

  function portrait(page, context) {
    page.innerHTML = '<p>Dibújame en 20 segundos y de un solo trazo. La tinta aparecerá cuando termines. También puedes dibujar con las flechas.</p>' +
      '<p class="acta-counter"><output aria-live="off" aria-label="Segundos restantes">20</output> s</p>' +
      '<div class="acta-drawing-frame"><canvas width="480" height="330" tabindex="0" aria-label="Papel para dibujar. Las flechas mueven el lápiz. Pulsa Enter para terminar."></canvas></div>' +
      '<div class="acta-actions"><button type="button" data-draw>Empezar</button><button type="button" data-save hidden>Guardar dibujo</button></div>' +
      '<p class="acta-status" role="status"></p>';
    const canvas = page.querySelector('canvas');
    const frame = canvas.parentElement;
    const brush = canvas.getContext('2d');
    const start = page.querySelector('[data-draw]');
    const save = page.querySelector('[data-save]');
    const output = page.querySelector('output');
    const status = page.querySelector('[role="status"]');
    let timer;
    let deadline;
    let pointer;
    let mode;
    let phase = 'ready';
    let point;
    let drew;

    function resetPaper() {
      brush.fillStyle = '#fff9e9';
      brush.fillRect(0, 0, canvas.width, canvas.height);
      brush.strokeStyle = '#452a37';
      brush.lineWidth = 3.5;
      brush.lineCap = 'round';
    }

    function begin() {
      resetPaper();
      phase = 'drawing';
      mode = undefined;
      pointer = undefined;
      point = { x: 240, y: 165 };
      drew = false;
      frame.classList.add('acta-drawing-blind');
      start.textContent = 'Terminar dibujo';
      save.hidden = true;
      status.textContent = 'El lápiz está listo.';
      deadline = performance.now() + 20000;
      output.textContent = 20;
      timer = setInterval(() => {
        const seconds = Math.max(0, Math.ceil((deadline - performance.now()) / 1000));
        if (Number(output.textContent) !== seconds) output.textContent = seconds;
        if (!seconds) finish();
      }, 120);
      canvas.focus();
    }

    function finish() {
      if (phase !== 'drawing') return;
      clearInterval(timer);
      phase = 'done';
      frame.classList.remove('acta-drawing-blind');
      start.textContent = 'Volver a dibujar';
      save.hidden = !drew;
      status.textContent = drew ? 'Aquí está tu retrato.' : 'El papel quedó en blanco. Puedes volver a intentarlo.';
      if (document.activeElement === canvas) start.focus();
    }

    function draw(next) {
      brush.beginPath();
      brush.moveTo(point.x, point.y);
      brush.lineTo(next.x + 0.01, next.y);
      brush.stroke();
      point = next;
      drew = true;
    }

    resetPaper();
    start.addEventListener('click', () => phase === 'drawing' ? finish() : begin());
    canvas.addEventListener('pointerdown', (event) => {
      if (phase !== 'drawing' || mode || event.button !== 0) return;
      mode = 'pointer';
      pointer = event.pointerId;
      canvas.setPointerCapture(pointer);
      point = canvasPoint(canvas, event);
      draw(point);
    });
    canvas.addEventListener('pointermove', (event) => {
      if (phase === 'drawing' && event.pointerId === pointer) draw(canvasPoint(canvas, event));
    });
    canvas.addEventListener('lostpointercapture', (event) => {
      if (event.pointerId === pointer) finish();
    });
    canvas.addEventListener('keydown', (event) => {
      if (phase !== 'drawing' || mode === 'pointer') return;
      if (event.key === 'Enter') {
        event.preventDefault();
        finish();
        return;
      }
      const move = { ArrowUp: [0, -8], ArrowDown: [0, 8], ArrowLeft: [-8, 0], ArrowRight: [8, 0] }[event.key];
      if (!move) return;
      event.preventDefault();
      mode = 'keyboard';
      draw({
        x: Math.max(2, Math.min(canvas.width - 2, point.x + move[0])),
        y: Math.max(2, Math.min(canvas.height - 2, point.y + move[1])),
      });
    });
    save.addEventListener('click', () => {
      const download = document.createElement('a');
      download.href = canvas.toDataURL('image/png');
      download.download = 'mi-retrato-a-ciegas.png';
      download.click();
      context.notificar('El retrato está listo para guardar.');
    });
    return () => clearInterval(timer);
  }

  function recipe(page) {
    page.innerHTML = '<article class="acta-recipe"><div class="acta-recipe-intro"><div><p class="acta-eyebrow">Para dos personas</p>' +
      '<h3>Arepas de pollo y queso</h3></div><div class="acta-arepa" aria-hidden="true"><span></span></div></div>' +
      '<h4>Ingredientes</h4><ul>' +
      '<li>1 taza de harina de maíz precocida</li><li>1¼ tazas de agua tibia</li>' +
      '<li>¼ cucharadita de sal y 1 cucharadita de aceite</li>' +
      '<li>150 g de pollo cocido y desmechado</li><li>80 g de queso que se derrita, rallado</li></ul>' +
      '<h4>Preparación</h4><ol><li>Disuelve la sal en el agua. Agrega la harina poco a poco y amasa hasta que no queden grumos. Deja reposar 5 minutos.</li>' +
      '<li>Forma dos arepas de unos 2 cm de grosor. Úntalas con aceite y cocínalas en una sartén a fuego medio, de 5 a 7 minutos por lado, hasta que se doren.</li>' +
      '<li>Ábrelas por un costado, rellénalas con pollo y queso y vuelve a ponerlas en la sartén, tapadas y a fuego bajo, hasta que el queso se derrita.</li></ol></article>';
  }

  function story(page) {
    page.innerHTML = '<form class="acta-story-form"><p>Escribe tres palabras para inventar una aventura.</p>' +
      '<label>Un animal <input name="animal" placeholder="Un pingüino" maxlength="45" required></label>' +
      '<label>Un lugar <input name="place" placeholder="La Luna" maxlength="65" required></label>' +
      '<label>Un verbo <input name="verb" placeholder="Bailar" maxlength="45" required></label>' +
      '<button type="submit">Leer nuestro cuento</button></form><div class="acta-story acta-letter" hidden tabindex="-1"><h3>El partido imposible</h3><p></p></div>';
    const form = page.querySelector('form');
    const result = page.querySelector('.acta-story');
    form.addEventListener('input', (event) => event.target.setCustomValidity?.(''));
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const fields = [...form.querySelectorAll('input')];
      for (const field of fields) {
        if (field.value.trim()) continue;
        field.setCustomValidity('Escribe algo para seguir con el cuento.');
        field.reportValidity();
        return;
      }
      const [animal, place, verb] = fields.map((field) => field.value.trim());
      result.querySelector('p').textContent = 'Estábamos jugando tenis de mesa cuando la pelota rebotó tres veces y abrió un portal. El letrero decía «' + place + '». Al cruzar, un árbitro con silbato se presentó así: «' + animal + '». Nos retó a conjugar «' + verb + '» mientras hacíamos el saque. Nos dio tanta risa que fallamos el saque y la pelota abrió otro portal. ¿Dónde terminamos? En Parque Playa, tú y yo, todavía riéndonos.';
      result.hidden = false;
      result.focus();
    });
  }

  function voice(page, context) {
    page.innerHTML = '<div class="acta-letter acta-voice"><div class="acta-soundwave" aria-hidden="true">' +
      [11, 24, 36, 54, 31, 46, 61, 34, 42, 23, 11].map((height) => '<i style="--bar-height:' + height + 'px"></i>').join('') +
      '</div><p class="acta-script">Te dejé unas palabras, Cara mia.</p><audio controls preload="metadata" aria-label="Nota de voz de Heber">' +
      '<source src="assets/audio/dia-09.m4a" type="audio/mp4"><source src="assets/audio/dia-09.mp3" type="audio/mpeg">' +
      '</audio><div class="acta-actions"><button type="button" data-replay>Volver al principio</button></div><p class="acta-status" role="status"></p></div>';
    const audio = page.querySelector('audio');
    const sources = [...audio.querySelectorAll('source')];
    const replay = page.querySelector('[data-replay]');
    const status = page.querySelector('[role="status"]');
    function unavailable() {
      status.textContent = 'Esta nota de voz aparecerá aquí cuando esté lista.';
      audio.hidden = true;
      replay.hidden = true;
    }
    sources.at(-1).addEventListener('error', unavailable);
    audio.addEventListener('error', unavailable);
    audio.muted = !context.sonido();
    function ajustarSonido() { audio.muted = !context.sonido(); }
    audio.addEventListener('play', () => { if (!context.sonido()) context.activarSonido(); });
    window.addEventListener('calendario:sonido', ajustarSonido);
    replay.addEventListener('click', async () => {
      audio.currentTime = 0;
      try {
        await audio.play();
      } catch {
        if (page.isConnected) context.notificar('Usa el control de reproducción de la nota de voz.');
      }
    });
    return () => {
      window.removeEventListener('calendario:sonido', ajustarSonido);
      audio.pause();
      for (const source of sources) source.remove();
      audio.load();
    };
  }

  function room(page) {
    page.innerHTML = '<p>Hay una pista en el escritorio. Explora la habitación.</p>' +
      '<div class="acta-room"><div class="acta-room-window" aria-hidden="true"></div>' +
      '<div class="acta-room-lamp" aria-hidden="true"></div><div class="acta-room-desk" aria-hidden="true"></div>' +
      '<button class="acta-desk-note" type="button" aria-label="Leer la nota del escritorio">Nota</button>' +
      '<button class="acta-book" type="button" aria-controls="acta-room-paper" aria-expanded="false" disabled>Libro</button></div>' +
      '<p class="acta-status" role="status"></p><div id="acta-room-paper" class="acta-room-paper" hidden tabindex="-1">Te amo 3 millones</div>';
    const note = page.querySelector('.acta-desk-note');
    const book = page.querySelector('.acta-book');
    const hint = page.querySelector('.acta-status');
    const paper = page.querySelector('.acta-room-paper');
    note.addEventListener('click', () => {
      hint.textContent = 'La nota dice «Busca entre las páginas del libro verde».';
      book.disabled = false;
    });
    book.addEventListener('click', () => {
      paper.hidden = false;
      book.setAttribute('aria-expanded', 'true');
      paper.focus();
    });
  }

  function stars(page) {
    page.innerHTML = '<p>Atrapa estrellas durante 20 segundos. Arrastra la tacita o muévela con las flechas. La estrella con mi cara vale 3 puntos.</p>' +
      '<div class="acta-score"><span><output data-score aria-live="off" aria-label="Puntos">0</output> puntos</span><span><output data-time aria-live="off" aria-label="Segundos restantes">20</output> s</span></div>' +
      '<div class="acta-sky" tabindex="0" role="group" aria-label="Cielo del juego. Usa las flechas izquierda y derecha para mover la tacita.">' +
      '<span class="acta-cup" aria-hidden="true"></span></div>' +
      '<div class="acta-actions"><button type="button" data-start>Jugar</button>' +
      '<button type="button" data-left aria-label="Mover la tacita a la izquierda">←</button>' +
      '<button type="button" data-right aria-label="Mover la tacita a la derecha">→</button>' +
      '</div><p class="acta-status" role="status"></p>';
    const sky = page.querySelector('.acta-sky');
    const cup = page.querySelector('.acta-cup');
    const time = page.querySelector('[data-time]');
    const score = page.querySelector('[data-score]');
    const start = page.querySelector('[data-start]');
    const status = page.querySelector('[role="status"]');
    let position = 50;
    let animation;
    let started;
    let points;
    let lastSpawn;
    let totalStars;
    let falling = [];
    let pointer;
    let running = false;

    function place(next) {
      position = Math.max(8, Math.min(92, next));
      cup.style.left = position + '%';
    }

    function move(step) {
      if (running) place(position + step);
    }

    function spawn(elapsed) {
      const bonus = totalStars === 6;
      const star = document.createElement('span');
      star.className = 'acta-falling';
      star.setAttribute('aria-hidden', 'true');
      if (bonus) {
        star.classList.add('acta-bonus');
        star.innerHTML = '<img src="assets/fotos/estrella.jpg" alt="">';
      } else {
        star.textContent = '✦';
      }
      const x = 12 + Math.random() * 76;
      star.style.left = x + '%';
      sky.append(star);
      falling.push({ star, x, from: elapsed, bonus });
      totalStars++;
    }

    function frame(now) {
      const elapsed = now - started;
      const remaining = Math.max(0, Math.ceil((20000 - elapsed) / 1000));
      if (Number(time.textContent) !== remaining) time.textContent = remaining;
      if (elapsed >= 20000) {
        running = false;
        for (const item of falling) item.star.remove();
        falling = [];
        start.textContent = 'Volver a jugar';
        start.disabled = false;
        status.textContent = '¡Tiempo! Atrapaste ' + points + (points === 1 ? ' punto.' : ' puntos.');
        if (document.activeElement === sky) start.focus();
        return;
      }
      if (elapsed - lastSpawn > 1040 && elapsed < 17100) {
        lastSpawn = elapsed;
        spawn(elapsed);
      }
      falling = falling.filter(({ star, x, from, bonus }) => {
        const progress = (elapsed - from) / 2550;
        star.style.top = progress * 89 + '%';
        if (progress >= 1) {
          if (Math.abs(x - position) < 10) {
            points += bonus ? 3 : 1;
            score.textContent = points;
          }
          star.remove();
          return false;
        }
        return true;
      });
      animation = requestAnimationFrame(frame);
    }

    start.addEventListener('click', () => {
      running = true;
      place(50);
      started = performance.now();
      points = 0;
      lastSpawn = -1100;
      totalStars = 0;
      score.textContent = 0;
      time.textContent = 20;
      status.textContent = '';
      sky.focus();
      start.disabled = true;
      animation = requestAnimationFrame(frame);
    });
    page.querySelector('[data-left]').addEventListener('click', () => move(-11));
    page.querySelector('[data-right]').addEventListener('click', () => move(11));
    sky.addEventListener('keydown', (event) => {
      if (!running || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -7 : 7);
    });
    function aim(event) {
      const rect = sky.getBoundingClientRect();
      place((event.clientX - rect.left) * 100 / rect.width);
    }
    sky.addEventListener('pointerdown', (event) => {
      if (!running || pointer !== undefined || event.button !== 0) return;
      pointer = event.pointerId;
      sky.setPointerCapture(pointer);
      aim(event);
    });
    sky.addEventListener('pointermove', (event) => {
      if (running && event.pointerId === pointer) aim(event);
    });
    sky.addEventListener('lostpointercapture', () => { pointer = undefined; });
    return () => cancelAnimationFrame(animation);
  }

  function poem(page, context) {
    const verses = [
      'Gabriela, si cierro los ojos,',
      'Aún te veo al otro lado de la mesa.',
      'Basta que alguien diga «Parque Playa» para',
      'Recordar el día que te pedí que fueras mi novia.',
      'Imagino un diciembre contigo.',
      'En la ventana hay dos velitas.',
      'La primera la prendes tú.',
      'A mí déjame la otra, Cara mia.',
    ];
    page.innerHTML = '<div class="acta-letter acta-poem"><div class="acta-verses">' +
      verses.map((line) => '<p><span>' + line[0] + '</span>' + line.slice(1) + '</p>').join('') +
      '</div><button type="button" aria-pressed="false" aria-label="Peonía: resaltar las iniciales"><span aria-hidden="true">' +
      context.flor('peonía') + '</span></button><div role="status" class="acta-acrostic" ></div></div>';
    const button = page.querySelector('button');
    button.addEventListener('click', () => {
      const active = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', active);
      page.classList.toggle('acta-highlight', active);
      page.querySelector('[role="status"]').textContent = active ? 'Gabriela' : '';
    });
  }
})();
