# Calendario de Adviento para Gabriela

Abre **index.html** en un navegador para ver el álbum en tu equipo. El índice sigue la fecha local del dispositivo. Del 1 al 24 de diciembre de 2026 abre una página cada día. A partir del 24 se puede leer entero.

El disco del día 3 reproduce la canción de JVKE y Leon Leiden desde `assets/audio/dia-03.mp3`. Tócalo para reproducir o pausar. También puedes avanzar con el control de audio, incluso sin conexión.

## Materiales de la copia local

| Día | Archivo que debes colocar |
| --- | --- |
| 9 · Nota de voz | `assets/audio/dia-09.m4a` o `assets/audio/dia-09.mp3` |
| 15 · Piedra, papel o tijera | `assets/videos/piedra.mp4`, `assets/videos/papel.mp4` y `assets/videos/tijera.mp4` |
| 20 · Cristo Rey | `assets/fotos/mirador-cristo-rey.jpg` |

Conserva esos nombres y vuelve a abrir la página correspondiente. En el día 20, «Ampliar foto» permite recorrer horizontalmente la imagen del monumento.

Mientras falten archivos, el día 9 muestra un aviso, el 15 permite jugar con el resultado escrito y el 20 conserva la dedicatoria. Los PNG, la carta de texto y el recordatorio del 5 de junio de 2027 se descargan en el dispositivo.

## Compartir el regalo

El sitio público está en https://heberyesid.github.io/calendario-de-adviento/. Para habilitar el guardado automático del día 16, comparte en privado esa dirección con `#invitacion=ID_DEL_DESPLIEGUE` al final. El calendario conserva el identificador en la pestaña durante la visita. Si la pestaña ya se cerró, vuelve a entrar con la invitación. El enlace público normal ofrece la descarga y el envío manual.

El botón de la invitación envía la carta al Apps Script configurado y muestra la confirmación cuando el servicio devuelve `ok: true` y la fecha prevista. Para el envío, el propietario debe tener instalado el activador de `sendDueLetters` en Apps Script. El enlace privado permite escribir a quien lo conozca.

El repositorio público incluye el código, las dedicatorias, las ilustraciones botánicas y la música de fondo. Para completar una copia recién clonada con tus materiales, crea las carpetas correspondientes y coloca la foto del día 2 en `assets/fotos/bajo-las-luces.jpg`, el recorte para el juego del día 11 en `assets/fotos/estrella.jpg` y la canción del día 3 en `assets/audio/dia-03.mp3`. Git excluye esos archivos, las grabaciones y las capturas.

El dispositivo guarda las marcas de lectura. El calendario también protege los enlaces directos durante el uso normal. Como el regalo es una web estática, cambiar el reloj o inspeccionar sus archivos permite descubrir sorpresas futuras.
