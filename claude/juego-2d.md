# Juego 2D con moñigotes (rama `claude/juego2d`)

25 de noviembre de 2026. Prototipo de videojuego pedido por Sergio, con lo que decidió ese día en `claude/videojuego-escenas.md`: Salamanca en escenas de perfil unidas por salidas, y un mapa para ir lejos. Qué se quiere probar: si funciona como videojuego y si se entiende sin leer texto en cada turno. No cambia ninguna regla. Sale de `claude/vista`. El 26-nov, a petición de Sergio, se le juntó la rama `claude/tretas` tal como quedó el 25-nov: las tretas, la presión (los cierres) y el relevo A (apartado «Tretas y presión»). El 1-dic, tras su partida con tretas y presión, señales más visibles para los cierres y para lo que se usa (apartado «Señales en pantalla»), y todo jugable con el teclado, también la noche y las demás pantallas (apartado «El teclado»). Desde el 3-dic, lo nuevo del 2D se monta en la rama `claude/textos`, que sale de esta: la primera tanda de textos (`claude/textos-primera-tanda.md`) y, esa noche, los tres arreglos del 2-dic: el cartel del sitio, el cuerpo que avisa y el letrero de la salida con lo que sabes de la ronda (apartado «Los tres arreglos del 2-dic»).

**Para jugar (en el ordenador):** https://raw.githack.com/SergoGza/jueguito/claude/juego2d/juego.html; con los textos y los tres arreglos, https://raw.githack.com/SergoGza/jueguito/claude/textos/juego.html. Con `?semilla=N` la partida sale siempre igual.

## Qué hay

- **Una página nueva** (`juego.html`, `juego.js`, `juego-mapa.js`, `juego.css`) que carga `rules.js` y `engine.js` tal cual. Desde el 26-nov el motor es el de `claude/tretas` más la lectura de la vista (`ENGINE.vista.pobresAjenos`), que es lo único que añade y no cambia nada. Como `claude/tretas` trae el relevo A, en la cadena el heredero juega lo que queda de verano, también sin los botones nuevos. Phaser 3.90 va copiado en `lib/`, con su licencia MIT.
- **Doce escenas de perfil**, una por sitio. Las grandes son más anchas que la pantalla (la plaza, 1,5 pantallas; la Rúa y la catedral, 1,3); las de paso caben en una (la ribera, el puente, la orilla, las dos puertas y San Martín). Andas con ← → o A y D, o haciendo clic en el suelo, sin que pase el tiempo.
- **Las salidas son los caminos de las reglas, ni uno más**:
  - en los extremos sales al llegar al borde;
  - en una puerta al fondo, con W o ↑ delante de ella, o con un clic.
  - Cada una es un `mover` del motor (2 ratos), con un letrero que dice adónde lleva. Al acercarte: «Plaza · 2 ratos» o «no te da tiempo». Desde el 3-dic (rama `claude/textos`), encima del letrero, lo que sabes de la ronda en ese sitio.
  - Las puertas de la muralla son arcos al fondo.
- **El menú (E o clic en ti)**: pedir, pedir trabajo, hurtar, esperar, acabar el día y mirar el sitio, con su coste. Al pasar el ratón o al marcar una opción con el teclado, lo que decía «Antes de actuar». Se elige con el ratón, con el número o con ↑ ↓ e Intro.
- **Los resultados** («Te dan algo», «Te para la ronda») salen en una tarjeta encima de la escena, con los textos del motor. Los malos piden Intro; los demás se quitan al echar a andar. Si la ronda te echa al puente, la tarjeta sale en la escena donde te paró y, al seguir, apareces en el puente.
- **El mapa (M)** es el plano de la vista con lo que sabes:
  - lo de ahora, y lo de antes más claro;
  - la ronda donde la viste por última vez;
  - quién avisa y dónde te vieron pedir.
  
  Tocas adónde ir y, si quieres otro camino, antes un sitio por el que pasar. Dice cuántos pasos y ratos son y a qué hora llegas. Con «Ir», los mismos pasos de una vez. El viaje se para en el primer sitio donde te para la ronda, la ves o no te da tiempo de seguir, y ahí apareces, en esa escena.
- **En la escena, solo lo que ya hay:**
  - la gente según cuánta hay, vestida según quién es (estudiantes con bonete, frailes de blanco y negro, viajeros con hatillo, compradoras con cesta…);
  - los de paso, andando;
  - los otros pobres, sentados con el cuenco;
  - Pedro y Catalina, con su nombre;
  - la ronda (el alguacil de negro con golilla y vara, y dos corchetes con casco y pica), con un «!» encima;
  - el vecino asomado: con marco rojo y el puño en alto si te vieron pedir ahí hoy, y en gris si se quejaron de otro;
  - quien avisa enseguida, con un ojo encima: el portero, el bedel y el cura;
  - el capataz junto al andamio de la catedral, cuando cogen peones;
  - los puestos de la plaza a sus horas;
  - banderines el día del Corpus.
- **Al acercarte** a algo sale su línea, con los textos del juguete. Al tocar las fachadas, lo que sabes del sitio y lo que recuerdas de él.
- **HUD:** el día, la fecha, el sitio, las seis campanas (suena la de la franja nueva) con los ratos de la franja, el cuerpo, el pan, las detenciones y «te conocen». Botones Hacer (E), Mapa (M), Recuerdos (R), la ayuda y el menú.
- **La luz y el cielo** cambian con la franja.
- **Las demás pantallas** son las del juguete, como pantallas de menú: inicio, amanecer (Intro para empezar el día), noche, relevo, siega e invierno, y final con la encuesta. Desde el 1-dic, cada opción lleva su número (apartado «El teclado»). La partida se guarda aparte de la del juguete y de la vista.
- **El informe** es el del motor, con cuatro líneas delante:
  - «Juego 2D»;
  - lo andado: pasos del motor, salidas por el borde y por la puerta, pasos y viajes con el mapa y por qué paró cada viaje;
  - lo de las escenas: tiempo, píxeles andados, a qué se acercó, qué tocó, menú y Recuerdos;
  - la respuesta a una pregunta nueva de la encuesta: «¿Qué no supiste leer en las escenas o en el mapa? ¿Andar por las escenas era mirar o un trámite?».

## Tretas y presión (26-nov)

Los botones «Activar tretas» y «Activar presión» del inicio, como en el juguete de la rama `claude/tretas`. Las reglas son las de esa rama; aquí solo se ponen en las escenas.

- **Los que venden, en su sitio y a sus horas**, cada uno con lo suyo en la mano:
  - el estudiante pobre de las Escuelas, con cartas y manteos;
  - el buhonero de la plaza, con pliegos;
  - el mozo de Argel de la Puerta del Río, con cadenas;
  - el ropavejero de la Rúa, con ropa.
  
  Al acercarte dice qué vende y por cuánto. Lo que dice de cada cosa (para qué sirve), en el menú, al pasar por encima.
- **El pan:** la panadera de la plaza y la Rúa lo vende; la ventera de la Puerta del Río lo compra.
- **El mesón**, con su tablero y su ramo, en la Rúa y la plaza. Al acercarte, lo que cuesta y si el mesonero ya te ha avisado.
- **El menú (E):**
  - pedir con cada treta que llevas (las que no valen aquí, con su porqué);
  - ponerte o quitarte el atrezo;
  - comprar en blancas o en pan (si llevas tres, eligiendo cuál dejas);
  - comprar y vender pan;
  - «Acabar el día» dice si aquí hay mesón.
- **Tú, con el atrezo puesto:** con la ropa buena vas de paño oscuro y golilla; con las cadenas, se ven.
- **«Tus tretas» (T):** las que llevas, si las conocen, las pregonadas para tu gente y dejar una.
- **El HUD** lleva las blancas, en rojo si son más de las que la ronda te deja.
- **La presión, a su hora y en su sitio:**
  - el guarda de la puerta, con alabarda y gorro rojo, junto al arco;
  - los diputados de la parroquia, de golilla, con el libro;
  - los alguaciles del Estudio, de azul, con bonete y vara.
  
  Al acercarte dicen qué hacen y cuál es su llave, con el texto del motor (quién la vende, dónde, a qué hora y por cuánto).
- **En el mapa**, G, D y E junto a su sitio, con su hora (relleno, si es ahora), y en la tarjeta de cada sitio.
- **El guarda cierra la salida:** el letrero dice «el guarda de la puerta no deja pasar a los pobres a esta hora». El viaje del mapa se para ahí, con ese aviso.
- **Los avisos del motor** salen unos segundos arriba:
  - lo que pagas al comprar;
  - «el guarda te mira el paño y te deja pasar»;
  - cruzarte con la ronda sin que te pare.
- **Las pantallas** son las de la rama: el amanecer (el pregón de lo catalogado, los cierres nuevos y los que se mueven, la cita, el Corpus con la ronda de todo el día, despertar tras el mesón), la noche (la posada, la ropa robada, quien ofrece una treta, quedar para el muerto), el relevo A, el final con las tretas usadas y su pregunta, la ayuda, Recuerdos y el informe.

## Señales en pantalla (1-dic)

Sergio jugó el 30-nov una cadena con tretas y presión y no compró ninguna llave: se le olvidaron. Pidió «alguna señal más visible en la pantalla» y hacer «más atractivo y más diferenciador lo que es interactuable de lo que no» [Sergio, 1-dic]. Montado [Claude, 1-dic, sin revisar]; las reglas no cambian:

- **Lo que se usa con E lleva un rótulo dorado encima y un corro de luz en el suelo:** quien vende («E · comprar»), la panadera («E · comprar pan»), la ventera («E · vender pan»), el mesón («E · dormir aquí»), el capataz («E · trabajo») y los puestos con hurtar («E · hurtar»). En gris si ahora no te llega (no tienes con qué, no te da tiempo). El rótulo va por encima de la luz de la franja, como el HUD. La demás gente no lleva nada: a ella se le pide desde el menú.
- **E junto a algo que se usa** (o un clic encima) abre el menú con lo suyo primero, y la previsión de abajo es lo que dice quien vende (para qué sirve).
- **Las llaves se llaman por lo que compras** («Comprar la ropa buena», «Comprar la carta», «Comprar el manteo»), con «· la llave del guarda», «· la llave de los diputados» o «· la llave del Estudio». Antes el menú decía «Comprar el pobre vergonzante». Lo mismo al acercarte a quien vende.
- **Los cierres, todo el día en su sitio:** fuera de su hora, la garita del guarda junto al arco o la mesa con el libro de los diputados y del Estudio, con un rótulo («D · Diputados a nona · sin la carta»); al acercarte, a qué hora vienen, qué hacen y su llave (quién la vende, dónde, cuándo y por cuánto). A su hora, ellos delante, con un corro rojo y el rótulo en rojo lleno (en verde si llevas la llave).
- **La barra de arriba lleva los cierres de hoy:** «hoy · E Escuelas · tercia · D Rúa · nona · G Puerta · completas». Con borde grueso el del sitio donde estás; en rojo lleno si es aquí y ahora; en verde con ✓ si llevas su llave; apagados los que ya pasaron. Al pasar el ratón, su llave.
- **Al llegar a un sitio que hoy cierra alguien** (ahora o más tarde) y sin su llave, un aviso arriba unos segundos con lo mismo. Una vez al día por sitio, y otra si llegas cuando ya están.
- **El menú marca «Pedir aquí» y las tretas** si te van a echar, como marca la ronda: «· ¡te echan los diputados!» o «(llegan a nona)», en rojo, y la línea del cierre va la primera en la previsión. Antes solo estaba, la última, en la previsión.
- **Cuando te echan** los diputados o los del Estudio, o el guarda no te deja pasar, se añade su llave y dónde se compra.
- **«Tus tretas» (T)** tiene un apartado «Las llaves»: cada cierre de hoy, con su sitio, su hora y su llave.
- **La ayuda** dice qué son los rótulos dorados y los rojos.

Lo que decidí yo: los colores (dorado lo que se usa, rojo lo que cierra, verde si tienes la llave), la garita y la mesa como sitio de los cierres, que el aviso salga una vez al día por sitio, y que el rótulo de lo que se usa desaparezca cuando estás al lado (lo tapa lo que dice). No he atenuado a la gente que no se usa: con Phaser, un muñeco medio transparente se transparenta por dentro (los brazos sobre el cuerpo); si hace falta, se le pinta con colores más apagados. La versión del informe pasa a «g3».

## El teclado (1-dic)

Sergio pidió que «en todo momento se pueda jugar con el teclado», con opciones también «para los menús de la noche y cosas así» [Sergio, 1-dic]. Antes, con el teclado se andaba, se abría el menú (con 1-9 para elegir), el mapa y Recuerdos, y se empezaba el día con Intro; el destino del mapa, la noche, el relevo, la siega, el inicio y el final solo iban con el ratón. Montado [Claude, 1-dic, sin revisar]; las reglas no cambian:

- **En todas las pantallas y ventanas** (inicio, amanecer, noche, relevo, siega, final; la ayuda, Recuerdos, «Tus tretas» y el menú ⋯), cada opción lleva su número, del 1 al 9 y el 0. Con ↑ ↓ (o W y S) se marca una y con Intro o Espacio se hace. Si solo hay una opción («Empezar el día», «Seguir como Pedro», «Bajar a Salamanca»), va marcada e Intro la hace. Abajo, una línea dice las teclas.
- **De noche, cenar es siempre el 1 (ración entera), el 2 (media) y el 3 (nada)**, aunque falte alguna; lo demás (la llaga, la posada, aprender una treta, quedar para el muerto, darles pan a los tuyos) va del 4 en adelante, en el orden en que sale.
- **Esc** cierra lo que esté abierto (el menú de E, el mapa, una ventana) y, si no hay nada abierto, abre el menú ⋯ (la ayuda, ir al inicio, abandonar). **H** (o ?) abre la ayuda en cualquier momento. **R**, Recuerdos, en el día y al amanecer. **T**, «Tus tretas», en el día y también en las pantallas del amanecer, la noche, el relevo y la siega, donde además hay un botón nuevo arriba; de noche sirve para saber qué dejas al aprender otra.
- **En el día, E o Intro** abren el menú de lo que puedes hacer, con la primera opción que se puede hacer ya marcada; se recorre con ↑ ↓ (o W y S), Intro la hace, y los números siguen. Con más de diez opciones (con tres tretas y alguien que vende salen veinte), las del final solo con las flechas. Intro o Espacio cierran también la tarjeta de «Mirar este sitio».
- **En el mapa**, las flechas (o WASD) mueven un recuadro de un sitio al más cercano en esa dirección y el lado dice lo que sabes de él; Intro lo marca como destino (o como sitio por el que pasar) y, otra vez, vas; Retroceso borra el camino; M o Esc lo cierran.
- **En los campos de texto** (el nombre, la encuesta del final) se escribe normal; Esc (o Intro, en el nombre) pasa a lo siguiente.
- **Al cerrar una ventana** vuelve a estar marcado lo que lo estaba: de noche puedes marcar «Darle un pedazo a Catalina», mirar tus tretas con T y volver.
- **Para no saltarse nada sin querer:** dejar una tecla pulsada no repite lo que hace (solo andar y moverse por los menús), y durante un cuarto de segundo después de cambiar de pantalla Intro y los números no hacen nada. Así un Intro de más al acabar el día no se come la cena ni empieza el día siguiente.
- **En el móvil** no salen los números ni la línea de las teclas.

Lo que decidí yo: las teclas (los números, ↑ ↓ e Intro, Esc para el menú, H para la ayuda), la cena fija en 1, 2 y 3, que solo vaya marcada una opción cuando es la única (en la noche, un Intro sin mirar podría comer la cena o hacerte la llaga), el recuadro del mapa que salta al sitio más cercano en la dirección de la flecha, y el botón de «Tus tretas» en las pantallas de la noche y el amanecer. También arreglé que en el mapa se montaran las horas de dos cierres en el mismo sitio («víspprima»). La versión del informe pasa a «g4»; el informe no cuenta nada nuevo.

### Lo que decidió Claude al juntarlo [Claude, 26-nov, sin revisar]

- **Dónde se pone cada uno y cómo va vestido**, para que se distinga sin leer.
  - Los que venden y la panadera tienen sitio fijo.
  - El guarda va junto al arco de la puerta.
  - Los diputados y los alguaciles del Estudio van donde se pone la ronda en ese sitio; si está la ronda, a su lado.
- **Las líneas de interfaz** se componen con los textos del motor:
  - lo que dicen el guarda, los diputados y el Estudio, con `llaveTxt`;
  - el que vende, qué y por cuánto;
  - el mesón;
  - la panadera y la ventera.
- **Se ven a su hora, no antes.** El guarda, los diputados y el Estudio solo están en la escena a su hora; antes, solo en el mapa y en el aviso al pedir. Los que venden, a las horas en que venden. (Cambiado el 1-dic: ahora su sitio se ve todo el día, con la hora; apartado «Señales en pantalla».)
- **El muerto fingido** se hace desde el menú con el tuyo que quedó; en la escena el tuyo no se dibuja tendido.
- **Las ventanas de la noche de los tuyos que no estaban contigo** ya no salen vacías.
- **El menú ya no tiene la transformación de centrado.** Con muchas opciones salía un recuadro negro encima en Chrome sin pantalla; ahora puede ocupar casi toda la altura.

## Lo que decidió Claude al montarlo [Claude, 25-nov, sin revisar]

- **La ronda entra por la salida del lado de donde venía**, como dice la decisión 2, y **se va por una calleja** que no lleva a ningún sitio vecino. Así no dice adónde va; lo contrario cambiaría lo que sabes. Se lo pregunté a Sergio el 25-nov y respondió «sin preferencia». Se cambia en una línea (`animarCambios`).
- **Cada camino tiene sus salidas en lados opuestos** (o una es puerta al fondo): si sales por la izquierda, entras por la derecha. La primera versión tenía la catedral y la Rúa del mismo lado, y con la tecla pulsada se volvía a salir.
- **Al llegar a una escena, el borde no te saca hasta que sueltas la tecla.** Así cada salida (2 ratos) es un gesto, no una tecla que se queda pulsada.
- **Si la ronda está en la escena pero fuera de cuadro**, sale un aviso «! ▶» en el borde de la pantalla. Sin él, en la plaza no la veías.
- **El viaje del mapa también para si no te da tiempo** de dar el paso siguiente.
- **Los textos son los del juguete**, salvo los de interfaz: la ayuda de los mandos y de quién es quién, los letreros de las salidas, «· 2 ratos», «no te da tiempo», «Lo viste a tercia: …», «Aquí viste a la ronda por última vez…», «Aquí avisan enseguida a la ronda (el portero)», el resumen del camino en el mapa y la pregunta nueva de la encuesta.
- **Los colores y las siluetas** son para distinguir quién es quién, no un estilo: los canónigos van en pardo y no en negro, para que no se confundan con el alguacil.

## Probado

- **En Chrome sin pantalla, a 1280 × 800:** siete partidas enteras jugadas con teclado, menú y mapa (con los tuyos y, a veces, llaga, varios veranos y hurtar). Ningún error. Cada salida llega adonde lleva, y los viajes paran donde deben: por la ronda, por la noche, porque no da tiempo o porque te paró. Miré capturas de la ribera, el puente, la Puerta del Río, la catedral, las Escuelas, la plaza y San Esteban, con la ronda, los tuyos, el vecino y los resultados.
- **En el móvil**, solo de prueba a 844 × 390 y 390 × 844: tocando se anda y se sale, y los botones abren el menú y el mapa. En horizontal se juega justo; en vertical la escena queda en una franja y sale un aviso para girarlo.
- **No probado** en un ordenador ni en un móvil de verdad, ni en Firefox ni en Safari. Phaser usa WebGL; sin él, dibuja en canvas.
- **El 26-nov, con tretas y presión:**
  - nueve partidas enteras jugadas al azar con menú, mapa y salidas, con varios veranos en la mitad;
  - una llevada hasta los tres cierres para fotografiarlos (el guarda no deja pasar; con la ropa buena, sí);
  - una con el muerto fingido y la posada;
  - dos sin los botones, que dan lo mismo que antes.
  
  Ningún error. El bot al azar casi no llega a usar tretas por sí solo, así que en la mitad se le dieron al empezar (es una prueba de pantalla, no de reglas).
- **El 1-dic, las señales:** con dos semillas, llevadas hasta los tres cierres, cada cierre fuera de su hora y a su hora, la barra, el menú con pedir marcado, el resultado con la llave y el aviso al llegar; y quien vende, la panadera, la ventera, el mesón y el capataz con E al lado (lo suyo sale primero). Miradas las capturas a 1280 × 800 y a 844 × 390. Cinco partidas al azar con tretas y presión, sin errores.
- **El 1-dic, el teclado:** siete partidas jugadas al azar solo con teclas, del inicio al final: cinco cortas (sin nada; con tretas, presión y varios veranos; con los tuyos, hurtar y la llaga; con varios veranos, hurtar y tretas) y dos largas con varios veranos, a las que se les daba pan al amanecer para que duraran (las dos llegaron a 1557). En ellas: el nombre, los botones del inicio por su número, el amanecer con Intro, el menú de E con números y con flechas, el mapa con el recuadro, la noche con los números y las flechas, el relevo, la siega, el final, la ayuda, Recuerdos y las tretas. Aparte: dejar una treta desde «Tus tretas», un menú de veinte opciones recorrido entero, que al cerrar una ventana vuelve lo marcado, que mantener Intro no se salta el amanecer, y que en el móvil no salen los números. Salió un fallo, arreglado: cuando se quitaba el aviso de arriba, el menú abierto perdía la opción marcada. Sin errores después.
- **No he jugado yo con el teclado:** lo que digo del andar sale de los anchos de las escenas y de los bots, no de haberlo sentido.
- **El 3-dic, los tres arreglos** (rama `claude/textos`), en Chrome sin pantalla a 1280 × 800: capturas del letrero con la ronda vista a esa hora dos días, del detalle al acercarte a la salida, del Corpus (la procesión en la salida a la Rúa), del cartel al llegar, del cuerpo débil y muy débil en el día y al amanecer, y de la noche en que media ración y no cenar matan (y en la que dar pan no). Y ocho partidas que el motor adelanta hasta un día al azar y después se juegan con el teclado un rato (andar, salir por los bordes y las puertas, el menú, el mapa, la noche), con todas las combinaciones de botones: sin errores. Con `bot.js`, las mismas cifras que antes. No lo he visto en el móvil.

## Cuánto se anda (valoración de Claude)

**Lo medido.** Se anda a 400 px por segundo. Cruzar una escena de una salida a otra:
- unos 3 segundos las que caben en una pantalla (la ribera, el puente, la orilla, las dos puertas y San Martín) y algo más las Escuelas, la calle de San Pablo y San Esteban;
- unos 4 la catedral y la Rúa;
- unos 4,5 la plaza de punta a punta.
- Desde el puente, la puerta del fondo está a un segundo y medio.

De la ribera a la catedral por las salidas son unos 4,5 segundos con la tecla pulsada y tres escenas (6 ratos). Con el mapa, un clic e Intro. El veterano de los bots da 7,1 pasos al día: por las salidas serían de 15 a 25 segundos al día con la tecla pulsada.

**Lo que cambió el 26-nov.** Sergio, al jugarlo: le gusta, pero los sitios son demasiado largos; sirven para ver cómo funciona y qué hay, pero a veces el recorrido de una salida a otra se hace largo [Sergio, 26-nov]. Las escenas eran de 1,15 a 2,3 pantallas y se andaba a 330 px por segundo (la plaza, casi 9 segundos; de la ribera a la catedral, unos 7). Ahora son de 1 a 1,5 pantallas y se anda a 400 [Claude, 26-nov, sin revisar]: las travesías largas quedan en la mitad. Lo que hay en cada escena está en el mismo sitio relativo; la gente se reparte en menos ancho, con la misma densidad.

**Si andar es mirar o trámite.** Lo que hace falta para decidir se ve al llegar, sin andar: la gente, los pobres, la ronda, el vecino y quién avisa. Andar dentro de una escena sirve para:
- leer lo que dice cada cosa al acercarte;
- descubrir lo que queda fuera de cuadro en las escenas anchas (la plaza, la Rúa, la catedral), para lo que está el aviso del borde con la ronda;
- llegar a la salida.

Mi previsión: en las escenas pequeñas y en el camino de la ribera a la puerta, andar será trámite y se usará el mapa. En la plaza y la Rúa, andar es mirar las primeras veces y trámite cuando ya sabes qué hay. La impresión de Sergio del 26-nov va en esa línea.

**Cuántas veces se usa el mapa** (los informes de Sergio). Con las escenas largas (26-nov, 1545 y 1553 sin tretas): 97 de 164 pasos con el mapa, en viajes de 1,8 pasos de media, y el mapa abierto 81 veces; Recuerdos, 9. Con las escenas cortas (30-nov, 1545 con tretas y presión): 13 de 85 pasos con el mapa y 10 aperturas; Recuerdos, 1. Acortar hizo que se ande por las salidas; a cambio, lo que solo estaba en el mapa (G, D y E con su hora) casi no se veía, y por eso el 1-dic los cierres pasan también a la escena y a la barra. Lain (1-dic, abajo): 71 pasos, todos por las salidas, y el mapa abierto 21 veces sin viajar nunca con él; Recuerdos, 0.

## El informe de Laín (1-dic, g4)

El primer informe del 2D de alguien que no es Sergio. Un verano de 1545 sin nada activado (semilla 69023371). Llega a la siega con 3 de cuerpo (la hoz le toca en la tirada de la mitad) y dos detenciones. Su pregunta: «Las dos veces que me han pillado ha sido en la catedral y no entiendo muy bien por qué, porque no estaba pidiendo, y otras veces he ido a la catedral y estaba la ronda y no me han detenido».

**Por qué** (repasado en la crónica):
- Ese verano la costumbre de la ronda por la mañana era la Catedral: estuvo allí a prima los diez días y a tercia casi todos. Y desde la Puerta del Río la única entrada a la ciudad es la Catedral (`CAMINOS`). Cada mañana que durmió en la ribera, entrar era meterse donde estaba la ronda.
- Llegar adonde está la ronda es una tirada: 1 de cada 4 si no te conoce y 1 de cada 3 si te conoce. Estar quieto cuando llega no lo es: no te para nunca. Llegó 10 veces adonde estaba (6 en la Catedral) y le pararon 3; la vio llegar estando quieto 7 veces y no le pasó nada.
- La primera parada (día 2, en la Catedral a prima) le echó y le fichó; el resultado lo decía («Ya te conoce la cara. Si vuelve a pararte, te lleva a la cárcel»). Desde ahí, cada parada era cárcel: el día 5 a tercia (la costumbre de la mañana) y el día 7 a vísperas, cuando la ronda ya le había aprendido la costumbre de pedir en la Catedral a vísperas (pidió allí los días 1 y 3).
- Tiene razón en que no estaba pidiendo: las dos detenciones son por llegar, no por pedir.

**Lo que dicen los bots de eso** (3.000 veranos por bot, partidos según dónde pasa la ronda la mañana, que es la Catedral un tercio de los veranos): el veterano tiene 0,65 detenciones por partida en la Catedral por la mañana cuando la costumbre es la Catedral, frente a 0,15 cuando es la Plaza o San Martín, y 1,44 detenciones en total frente a 0,86; llega a la siega lo mismo (53 % frente a 51-56 %), porque lo compensa comiendo mejor. El novato, que no lo lee, llega el 30 % frente al 43-45 %. Es el problema de «La Puerta» del 30-oct (un paso obligado donde se juega casi todo el riesgo), que pasó de la Puerta a la Catedral cuando las costumbres empezaron a cambiar por verano (j0.9). Había salidas: dormir dentro o entrar por la orilla y la Puerta de San Pablo (un paso más); el día 1 lo hizo.

**Valoración de Claude:** la regla (llegar te expone; quieto, no; y es una tirada) se aprende en el juguete por «Antes de actuar» y la ayuda. En el 2D el momento de riesgo es cruzar una salida, y el letrero de la salida solo dice «Catedral · 2 ratos»: lo que sabes de la ronda en ese sitio no está ahí. Desde su silla, entrar en la Catedral era una moneda al aire. La había visto allí por la mañana nueve veces, así que la información la tenía; no la tenía donde decide.

**Más del informe:**
- Es el primero que usa las obras: preguntó dos veces y le cogieron el día 9.
- El día 10 no entró en la ciudad ni comió, y bajó de 5 a 3 de cuerpo: con 5 tenía la hoz segura y con 3 se la jugó a la mitad. Es el último día de siempre (Sergio hizo lo mismo).
- El 21 % del tiempo, esperando o acabando el día antes (los días 4 y 6 lo dio por acabado a tercia y a vísperas).
- Se acercó mucho a la gente y a las salidas (180 y 189 veces) y abrió el menú 34 veces para 21 acciones.

Laín dijo además, por mensaje, que acaba el juego dos días antes: si va bien de cuerpo y tiene 4 pedazos, pasa dos veces el día en la orilla y va a la siega.

## El segundo informe de Laín (2-dic, g4)

Semilla 972405347. 1545 con la llaga activada y nada más; no se la hizo. Llega a la siega con hoz (4 de cuerpo) y dos detenciones. La encuesta, vacía otra vez. Por mensaje: «he jugado ahora con la llaga y no entiendo muy bien lo que es ni he visto ninguna opción»; «sigo sin entender muy bien lo de por qué me para la ronda sin pedir, porque creo que la primera me han parado en la puerta»; «¿es donde te han visto pedir, si vuelves y está la ronda te cogen?».

**La llaga:** durmió cinco noches en la ribera (los días 2, 3, 4, 5 y 10) y las cinco tuvo al viejo y el botón «Hacerte una llaga como la suya», encima de la cena y a la vista sin bajar la pantalla (comprobado en Chrome a 1280×800 y 1366×650). No lo vio como una opción. Es la primera respuesta de alguien que no conoce las reglas a una de las preguntas de la tanda (si el viejo se entiende como invitación): no.

**La ronda** (repasado en la crónica):
- La primera parada fue el día 3, a completas, en la Puerta de San Pablo: ese verano la ronda cerraba esa puerta, y él iba a salir por ella a esa hora. Le echó y le quedó la cara. El día 4 volvió a salir por allí a la misma hora con la ronda delante y no le paró.
- La primera detención (día 8) fue de noche, en un portal de la Puerta del Río donde habían pedido otros pobres (fichado, 1 de cada 4). No tiene que ver con haber pedido allí.
- La segunda (día 9, vísperas, en la Rúa) es la ronda que aprende: pidió en la Catedral a prima y en la Rúa a vísperas los días 7 y 8, y el 9 la ronda le esperaba en los dos sitios a esa hora. En la Catedral no le paró (y le cogieron en las obras con la ronda delante); en la Rúa sí, y como ya le conocía, detención y azotes. Oyó «Sabía que te encontraría aquí».

**Valoración de Claude:** la ronda que aprende funcionó como se diseñó con alguien que no conoce las reglas, y la frase del alguacil le llegó a medias: lo asocia a «donde te han visto pedir», sin lo de la misma hora en dos días. Lo de llegar adonde está la ronda sigue sin entenderlo, como el 1-dic: es la misma propuesta sin respuesta (que el letrero de la salida diga lo que sabes de la ronda en ese sitio). La llaga, con un solo informe, no pide cambios todavía; sí dice que entre las opciones de la cena parece interfaz y no un encuentro.

**Más del informe:** otra vez trabajó en las obras (los días 9 y 10, después de dormir dentro, y le cogieron los dos); todo andando (88 pasos por las salidas, ninguno con el mapa); el día 5 lo dio por acabado a nona (16 ratos esperando); esta vez no pasó los últimos días en la orilla.

## El tercer informe de Laín (2-dic, g4)

Semilla 669252767. 1545 con los tuyos y nada más, jugado justo después del anterior (sin haber leído la respuesta). Desterrado el día 5, con 1 de cuerpo; Pedro, desterrado el mismo día. La encuesta, vacía. Ese verano la ronda pasaba la mañana y las vísperas en la Catedral (como en su primera partida) y cerraba la Puerta del Río.

**La cadena de detenciones** (repasado en la crónica):
- Día 1: al entrar en la Catedral a tercia, la ronda le echa y le queda la cara.
- Día 3: entra en la Catedral a prima con la ronda delante (no le para), no le cogen en las obras, va a la Rúa y vuelve a la Catedral a tercia, donde seguía la ronda: detención.
- Día 4, Corpus: el amanecer dice por dónde va la ronda todo el día (tercia, sexta y nona en la Rúa). Pide en la plaza a tercia y después se va a pedir a la Rúa a sexta; ese rato la ronda estaba en la calle de San Pablo por un desvío, pero a nona vuelve a la Rúa y le ve con la mano tendida: segunda detención y azotes (de 4 a 2 de cuerpo).
- Día 5: le sueltan en la Puerta del Río con 2 de cuerpo y sin pan. La única entrada es la Catedral, donde está la ronda; entra, no le para, y pide con la ronda delante: tercera detención y destierro. Sin comer esa noche se moría; pedir delante de la ronda era la mitad de las veces la cárcel.

**Los tuyos no llegaron a salir:** durmió en portales y en la cárcel, nunca en la ribera; ninguna noche con ellos y nada contado.

**Lo que dicen los bots de la Catedral por la mañana para los tuyos** (3.000 veranos; el jugador se queda en la ribera y cena siempre, así que lo que les pasa es cosa suya y de la ronda): cuando la ronda pasa la mañana en la Catedral, a Pedro lo destierran el 23 % de los veranos (1,5 detenciones de media); cuando la pasa en la plaza o en San Martín, el 5-8 % (0,7-0,8 detenciones). A Catalina, el 35 % frente al 23-26 %. Script en `/tmp/vt/tuyos-catedral.js` (fuera del repositorio).

**Valoración de Claude (tercer informe):** es la tercera partida de alguien de fuera y la segunda en un verano de Catedral por la mañana; en las dos se juega casi todo ahí. Y hay una espiral: la cárcel te suelta en la Puerta del Río, fichado, sin pan y con menos cuerpo, al lado del sitio donde la ronda pasa la mañana. De las cuatro paradas, dos se podían leer con lo que ya sabía (la ronda seguía en la Catedral a tercia; el Corpus en la Rúa, que solo lo dice el amanecer y en el día ya no se ve), una era la primera vez y la última fue desesperación.

## Un amigo que lo dejó (2-dic, audio)

Un amigo de Sergio le mandó un audio de tres minutos y medio después de jugar dos partidas. Sin informe. Es el primero que lo deja. Lo que dice (transcrito con Whisper y resumido):

- **Empezó leyendo «Cómo se juega» y no la terminó**: no le gustaba cómo está escrito, «como en la antigüedad»; si te gusta ese rollo bien, pero lo ve para un público muy concreto. La ayuda tiene unas 1.070 palabras sin nada activado y 2.400 con todo.
- **Se perdía entre los sitios:** sales por la izquierda, apareces por la derecha, y no sabía si estaba en el mismo sitio o en otro.
- **No entendía cuándo pedir y cuándo no.** «Te suelta muy rápido en la jungla»: pide que el juego te enseñe poco a poco al principio, en vez de darlo todo de primeras.
- **Primera partida:** intentó sacar pan, le pillaron y murió la segunda noche.
- **Segunda partida, «más en serio»:** cambió pan por una blanca sin saber qué era («seguro que vale más»), consiguió la ropa buena, pidió con ella, cenó media ración y murió. No entendió por qué: creía que estaba jugando bien. Jugó, por tanto, con las tretas activadas.
- **Su conclusión:** si no te sabes las mecánicas no te enteras de nada, no te diviertes y lo cierras.

**Valoración de Claude:** el prototipo quería probar si el juego se entiende sin leer texto en cada turno. Con las tres personas de fuera que lo han jugado (Laín tres veces y este amigo), no: ninguna entiende las reglas del núcleo (cuándo te para la ronda, el hambre y el cuerpo), y una lo deja. La pantalla de inicio enseña seis interruptores de prueba a quien llega por primera vez; la ayuda es el único sitio donde están las reglas, y es larga; y la muerte por hambre no avisa (con 1 de cuerpo, media ración es morir, y la noche solo dice «−1 de cuerpo»).

## La partida de Sergio con las señales (2-dic, g4)

Semilla 911349031. Todo activado menos hurtar: 1545 entero, siega con hoz (con 3 de cuerpo, la tirada de la mitad), ninguna detención; la dejó al empezar 1553. Catalina murió de hambre el día 7; Pedro, a la siega.

**Las señales y las llaves:** compró las tres llaves (la ropa buena el día 1, por 3 pedazos; la carta el día 4, por 2; el hábito el día 7, por 4 blancas). Abrió el menú junto a quien vende 4 veces y junto a la panadera otras 4, y le saltaron 3 avisos de cierre al llegar. Ni los diputados ni el Estudio le echaron nunca. Pero las llaves hicieron poco: la carta le abrió paso una vez (los diputados, el día 9), el hábito no lo usó, y la ropa buena la usó para pedir, se la catalogaron el día 3 y desde entonces no le abría la puerta del guarda; queda quemada para su gente en 1553.

**Lo que dijo:** le gustan las llaves, pero cree que le han obligado un poco a vivir dentro de la ciudad; si llegas al día 9 con buen cuerpo lo tienes medio hecho, haya presión o no; y al final, cuando le empezó a bajar el cuerpo, sintió que tuvo mala suerte.

**Valoración de Claude:**
- **Vivir dentro:** esta vez la presión no le cerraba la salida. El guarda estaba en la Puerta de San Pablo solo a vísperas y la ronda cerraba la del Río a completas, así que a completas la de San Pablo estaba libre; dos noches durmió en el portal de esa misma puerta. Le convenía quedarse: empieza el día dentro, se ahorra una franja de camino, y de noche la ronda le pilla 1 de cada 12 en un portal tranquilo o 1 de cada 6 donde hay pobres. Nueve noches en portal sin detención salen 1 de cada 3 veces. Lo que preocupa es que la ribera se queda vacía: una noche con los tuyos, ningún pan para ellos, ninguna oferta de tretas, ninguna posada. En 1553, una detención de noche es galeras, y ahí lo dejó.
- **El día 9:** es real, lo mismo que dijo Laín. En esta partida no le pasó: llegó al día 8 sin pan.
- **La mala suerte:** los días 8 y 9 pidió seis veces con poca gente, y desde el día 6, con poca gente, la mitad de las veces no dan nada. Lo esperable eran unos 5 pedazos y sacó 1: eso o peor pasa 1 de cada 13 veces. Que solo le quedaran sitios con poca gente fue la ciudad cerrándose: la ronda se había aprendido que pedía en la Rúa a prima y a vísperas, los diputados estaban en la Rúa y la Catedral era de la ronda por la mañana y a vísperas. En lo demás la suerte se compensó: las noches en portal y la hoz con 3 de cuerpo.
- **Un fallo, encontrado repasando la partida:** la ropa buena catalogada seguía engañando a la ronda. Arreglado el 2-dic (abajo).

**Decidido (Sergio, 2-dic):** la presión se queda; se arregla lo de la ropa buena (en `claude/tretas`, commit `8a40ec3`, y juntado aquí; detalle en `claude/tretas.md`, apartado 12); y el juego no avisa de que pedir con una treta que es llave la acaba quemando también como llave.

## Los tres arreglos del 2-dic (3-dic, noche; rama `claude/textos`)

De lo que no entendieron Laín y el amigo de Sergio (apartados de arriba), tres cosas que no dependen del tutorial. Sergio pidió montarlas el 3-dic encima de la rama `claude/textos` [Sergio, 3-dic]; cómo, lo decidí yo [Claude, 3-dic, sin revisar]. Commit `04b34c3`. No cambian ninguna regla: el motor no se toca, y `bot.js` da exactamente lo mismo que antes (un verano con los tuyos, novato y veterano, y la cadena).

- **El cartel del sitio.** Al entrar en una escena (por una salida, al acabar un viaje con el mapa, al empezar el día o cuando la ronda te echa al puente) sale arriba, en grande, el nombre del sitio, y debajo «dentro de la muralla» o «fuera de la muralla». Se va solo a los dos segundos y medio, y no sale al rehacer la escena tras una acción. Es lo del amigo: salía por la izquierda, aparecía por la derecha y no sabía si estaba en otro sitio.
- **El letrero de la salida dice lo que sabes de la ronda en el sitio al que lleva**, con un rótulo rojo encima:
  - «! ronda ahí ahora», en rojo lleno, si la has visto allí en esta franja (la ronda está en un solo sitio cada franja: si la has visto en otro, no sale nada);
  - «! ronda ahí: la procesión», en rojo lleno, el día del Corpus, donde pasa la procesión a esa hora (lo pregonado al amanecer);
  - «! ronda a esta hora · vista 2 días», en rojo apagado, si este verano la has visto allí a esta misma hora otros días; «y contada» o «te lo contaron» si te lo han contado los tuyos.
  - Al acercarte a la salida, debajo de «Catedral y obras · 2 ratos», el detalle: «La viste ahí a tercia (lunes 1, miércoles 3)», y lo que te contaron, quién y qué día.

  Solo lo de este verano y solo a la misma hora: no junta prima con tercia aunque sean la misma costumbre, ni dice nada de lo que no has visto. Es la propuesta del 1-dic para lo de Laín: la información la tenía (había visto la ronda nueve veces en la Catedral por la mañana), pero no donde decidía.
- **El cuerpo avisa cuando estás débil, y la cena que te mata lo dice.**
  - En el día, junto al cuerpo, «débil» si sin cenar esta noche mueres y «muy débil» si sin una ración entera mueres; y un rótulo fijo arriba a la izquierda de la escena con la cuenta: «MUY DÉBIL · sin una ración entera esta noche, mueres · te falta 1 pedazo». Late unos segundos cuando aparece o empeora. Cuenta lo que ya se sabe de esta noche (el trabajo y las obras sin paga, los azotes de la calle, la fiebre de la llaga recién hecha), no lo que puede pasar o no (la ronda de noche, que la llaga se encone).
  - Al amanecer, lo mismo junto al cuerpo, y el narrador cuenta cómo te levantas: con 2, «Te levantas con las piernas flojas»; con 1, «Al ponerte en pie se te va la vista. Tienes que esperar a que se te pase».
  - De noche, la cena que te mata va en rojo y lo dice: «1 pedazo · −1 de cuerpo · no pasas de esta noche». Si darles pan a los tuyos o pagar una treta en pan te deja sin la cena que necesitas, el botón lo dice: «te quedas sin cena para pasar la noche».
  - De paso: el cambio de cuerpo que anunciaba la noche no contaba los azotes de la calle (a la mujer); ahora sí.

  Es lo del amigo: con 1 de cuerpo cenó media ración y murió sin saber por qué.

**Lo que decidí yo:** las palabras y los colores; que en el día el aviso del cuerpo vaya en dos sitios (la palabra junto al cuerpo y la cuenta en la escena), porque en la barra no cabe a 1280 de ancho sin empujar la escena hacia abajo; que el letrero cuente días y no diga «suele estar»; que no se avise del riesgo que no es una cuenta (la ronda de noche, la llaga enconada); y lo de «dentro» o «fuera de la muralla» en el cartel. El informe pasa a «g5» y cuenta cuántas veces cruzaste una salida con la ronda en el letrero (ahí ahora o a esa hora) y cuántos carteles salieron.

## Qué falta

- **Las tretas y la presión están desde el 26-nov.** Lo de la noche (quien ofrece tretas, la posada, quedar para el muerto) sigue en la pantalla de la noche, en texto. El modo antiguo de la presión, los corchetes por quejas, no tiene muñecos: está apagado en las reglas.
- **Nada nuevo fuera de la muralla:** los carros, el ciego y los segadores van después.
- **La noche, el viejo de la llaga y lo que cuentan los tuyos** siguen en texto, en la pantalla de la noche.
- **Sin sonido.** Las campanas solo se mueven.
- **No se instala ni funciona sin conexión.** Phaser pesa 1,2 MB.
- **Solo la prueba A.** La ronda no se ve moverse por la ciudad (solo ves donde estás).

## Qué mirar al jugar

1. **El primer minuto sin leer la ayuda:** si se entiende que andar no gasta y salir sí, y dónde están las salidas.
2. **Si la ronda, el vecino asomado y el del ojo se leen de un vistazo**, sin acercarte ni tocar.
3. **Si te acercas a la gente para leer su línea**, o si la línea de cada cosa sobra.
4. **El camino de la ribera a la puerta:** si lo andas o abres el mapa, y desde qué día.
5. **Si el viaje del mapa que para al ver a la ronda se entiende**, o se siente como un corte.
6. **En la plaza y la Rúa**, si andar es mirar o es trámite.
7. **Con tretas y presión:** si encuentras a quien vende y entiendes para qué sirve cada llave antes de comprarla, si ves a tiempo al guarda y a los diputados (en el mapa, con su hora) y si compras alguna llave. Es lo que dijiste que decidiría si la presión se queda.
8. **Las señales del 1-dic:** si el dorado y el rojo se distinguen sin leer, si la barra de cierres se mira, si el aviso al llegar ayuda o molesta, y si con todo eso te acuerdas de las llaves. El informe cuenta cuántas veces abres el menú junto a algo que se usa y cuántos avisos de cierre salen.
9. **El teclado:** si puedes jugar una partida entera sin tocar el ratón, si los números de la noche (cenar siempre 1, 2 y 3) se aprenden, si el recuadro del mapa va adonde esperas con las flechas, y si alguna vez un Intro hizo algo que no querías.
10. **Los tres arreglos del 3-dic** (rama `claude/textos`): si el cartel del sitio ayuda o estorba; si con el rótulo de la ronda en el letrero dejas de entrar donde está, o entras sabiéndolo; y si el aviso del cuerpo se ve antes de la noche y la cena en rojo se entiende. El informe cuenta las salidas cruzadas con la ronda en el letrero.

## Cómo probarlo con alguien que no conoce el juego

**Qué decirle, lo mínimo:**

> Eres un pobre en la Salamanca de 1545. Aguanta diez días hasta la siega. Pedir está prohibido. Andas con las flechas; con E ves qué puedes hacer; con M, el mapa. Di en voz alta lo que piensas.

Que empiece sin activar nada en el inicio.

**Qué apuntar:**

- **El principio:** cuánto tarda en salir de la ribera y si descubre solo las puertas del fondo.
- **Qué cree que es cada muñeco** cuando lo dice en voz alta, sobre todo la ronda, los corchetes, el del ojo y el vecino.
- **La primera vez que ve a la ronda:** qué hace.
- **Cuándo abre el mapa por primera vez, y para qué.**
- **Cuándo deja de acercarse a la gente** a leer.
- **Al acabar:** que conteste la primera pregunta de la encuesta y te mande el informe.
