# Calendario de Adviento para Gabriela

Abre **index.html** en un navegador para ver el álbum en tu equipo. El índice sigue la fecha local del dispositivo. Del 1 al 24 de diciembre de 2026 abre una página cada día. A partir del 24 se puede leer entero.

El disco del día 3 reproduce la canción de JVKE y Leon Leiden desde `assets/audio/dia-03.mp3`. Tócalo para reproducir o pausar. También puedes avanzar con el control de audio, incluso sin conexión.

## Materiales incluidos en el sitio

| Día | Archivo publicado |
| --- | --- |
| 9 · Nota de voz | `assets/audio/dia-09.mp3` |
| 15 · Piedra, papel o tijera | `assets/videos/piedra.mp4`, `assets/videos/papel.mp4` y `assets/videos/tijera.mp4` |
| 20 · Cristo Rey | `assets/fotos/mirador-cristo-rey.jpg` |

Conserva esos nombres y vuelve a abrir la página correspondiente. En el día 20, «Ampliar foto» permite recorrer horizontalmente la imagen del monumento.

Mientras falten archivos, el día 9 muestra un aviso, el 15 permite jugar con el resultado escrito y el 20 conserva la dedicatoria. Los PNG, la carta de texto y el recordatorio del 5 de junio de 2027 se descargan en el dispositivo.

## Compartir el regalo

El sitio público está en https://heberyesid.github.io/calendario-de-adviento/. Para habilitar el guardado automático del día 16, comparte en privado esa dirección con `#invitacion=ID_DEL_DESPLIEGUE` al final. El calendario conserva el identificador en la pestaña durante la visita. Si la pestaña ya se cerró, vuelve a entrar con la invitación. El enlace público normal ofrece la descarga y el envío manual.

El botón de la invitación envía la carta al Apps Script configurado y muestra la confirmación cuando el servicio devuelve `ok: true` y la fecha prevista. Para el envío, el propietario debe tener instalado el activador de `sendDueLetters` en Apps Script. El enlace privado permite escribir a quien lo conozca.

El repositorio público incluye las fotos, canciones y videos que usan las actividades. Git sigue excluyendo las capturas y los archivos nuevos que se añadan a las carpetas de medios.

El dispositivo guarda las marcas de lectura. El calendario también protege los enlaces directos durante el uso normal. Como el regalo es una web estática, cambiar el reloj o inspeccionar sus archivos permite descubrir sorpresas futuras.
