// Liber Vagatorum · los textos del mundo y del narrador (primera tanda, claude/textos-primera-tanda.md, aprobada el 3-dic).
// Tres capas: la interfaz lleva las cifras y el estado (eso sigue en engine.js y en las vistas); aquí van lo que dice la
// gente (el mundo, en voz seca, con el trato de la época: el alguacil y el alcalde tratan de vos al pobre) y lo que
// cuenta el narrador (solo lo que pasa).
// La versión de cada frase se elige con una cuenta propia sobre la partida, el día, el rato y el sitio: no toca el azar
// del juego, así que las partidas y los bots dan exactamente lo mismo que antes.
(function () {
  "use strict";
  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13;
    return h >>> 0;
  }
  const clave = (s, k) => `${s.semilla}|${s.anio || ""}|${s.dia}|${s.t}|${s.lugar}|${k}`;
  // una de la lista, siempre la misma para la misma partida, día, rato, sitio y situación
  function elige(s, k, lista) {
    const xs = (lista || []).filter(Boolean);
    if (!xs.length) return "";
    return xs.length === 1 ? xs[0] : xs[hash(clave(s, k)) % xs.length];
  }
  // un número de 0 a 1 con la misma cuenta (para «a veces»)
  const azar = (s, k) => hash(clave(s, k)) / 4294967296;

  // el artículo de cada sitio: «en la Plaza», «en las Escuelas», «del Convento»
  const art = (n) => (/^(Plaza|Rúa|Catedral|Puerta|Iglesia|Calle|Ribera|Orilla)/.test(n) ? "la " : /^Escuelas/.test(n) ? "las " : /^(Convento|Puente)/.test(n) ? "el " : "");
  const en = (n) => `en ${art(n)}${n}`;
  const de = (n) => (art(n) === "el " ? `del ${n}` : `de ${art(n)}${n}`);
  const a = (n) => (art(n) === "el " ? `al ${n}` : `a ${art(n)}${n}`);
  const por = (n) => `por ${art(n)}${n}`;
  const En = (n) => `En ${art(n)}${n}`;

  // quien avisa enseguida (los sitios con aviso 2)
  const VIGIA = { puerta: "el portero", escuelas: "el bedel", sanmartin: "el cura" };
  const mayus = (t) => (t ? t[0].toUpperCase() + t.slice(1) : t);

  // ------------------------------------------------------------------ 2. pedir: te dan
  // o: { lugar, gana, llaga, f (franja) }
  function dan(s, o) {
    const { lugar, gana, f } = o;
    if (o.llaga) return gana === 1 ? "Miran la pierna, no a ti. Te dan un pedazo." : "Miran la pierna, no a ti. Te dan dos pedazos.";
    if (gana >= 2) {
      const dos = {
        plaza: ["Una regatona te da un mendrugo, y detrás un arriero, otro.", "Una mujer con cesta te deja dos pedazos en la mano y no te mira."],
        rua: ["Un canónigo manda a su criado que te dé dos pedazos.", "Un mercader te echa dos pedazos desde la puerta de la tienda."],
        catedral: ["Un canónigo manda a su criado que te dé dos pedazos.", "Una beata te pone dos pedazos en la mano y se santigua."],
        sanmartin: ["Un canónigo manda a su criado que te dé dos pedazos.", "Una beata te pone dos pedazos en la mano y se santigua."],
        escuelas: ["Dos estudiantes te dan cada uno su pedazo, riéndose.", "Un estudiante te da media torta."],
        sanpablo: ["Una hilandera te da un pedazo, y su vecina otro."],
        puerta: ["Una hilandera te da un pedazo, y su vecina otro."],
        sanesteban: ["En la portería, un lego te da dos mendrugos."],
      }[lugar] || ["Te dan dos pedazos, uno detrás de otro."];
      return elige(s, "dan2", dos.concat(["Te dan dos veces: una mujer y, detrás, su hija."]));
    }
    const misa = f === 0 ? "Al salir de misa, una mujer te da un mendrugo." : f === 4 && lugar === "catedral" ? "Al salir del oficio, una mujer te da un mendrugo." : null;
    const uno = {
      plaza: ["Una regatona te da un mendrugo sin dejar de vocear lo suyo.", "Una mujer con cesta te deja un pedazo en la mano y no te mira."],
      rua: ["Un mercader te echa un pedazo desde la puerta de la tienda.", "Te cae un pedazo. El que te lo da ya va calle abajo."],
      catedral: ["Una beata te pone un pedazo en la mano y se santigua.", misa],
      sanmartin: ["Una beata te pone un pedazo en la mano y se santigua.", misa],
      escuelas: ["Un estudiante parte su pan y te da la mitad."],
      sanpablo: ["Una hilandera te da un pedazo de su pan.", "Te cae un pedazo. El que te lo da ya va calle abajo."],
      puerta: ["Una hilandera te da un pedazo de su pan.", "Te cae un pedazo. El que te lo da ya va calle abajo."],
      sanesteban: ["En la portería, un lego te da un mendrugo.", "Una devota te da un pedazo a la puerta del convento."],
    }[lugar] || ["Te cae un pedazo. El que te lo da ya va calle abajo."];
    return elige(s, "dan1", uno);
  }

  // ------------------------------------------------------------------ 3. pedir: no te dan
  // o: { mujer, sano, pobres, escasez, yoHombre }
  function niegan(s, o) {
    const her = o.yoHombre === false ? "hermana" : "hermano";
    const xs = [`«Dios te ayude, ${her}».`, "Nadie te da nada."];
    if (o.sano) xs.push("Un hombre, sin pararse: «¿Por qué no sirves a un amo?».", "«Busca, busca un amo a quien sirvas».");
    if (o.mujer) xs.push("«Ponte a servir, que casas hay».", "Una mujer, sin pararse: «Ponte a servir, que casas hay».");
    if (o.pobres) xs.push("«Ya he dado a aquel».", "Una mujer, señalando al otro pobre: «Ya he dado a aquel».");
    if (o.escasez) xs.push("«Con lo que vale el pan, Dios te ayude».", "«Con lo que vale el pan, Dios te ayude».");
    return elige(s, "niegan", xs);
  }

  // ------------------------------------------------------------------ 4. quien te ve y quien avisa
  // después de pedir, si te han visto y la ronda no ha llegado todavía
  function visto(s, lugar, aviso) {
    if (aviso >= 2) return {
      puerta: "El portero manda a un chico corriendo hacia la Catedral.",
      escuelas: "El bedel deja la puerta y se va calle abajo, deprisa.",
      sanmartin: "El cura te mira desde el pórtico y llama al sacristán.",
    }[lugar] || "Te han visto, y aquí avisan enseguida.";
    return elige(s, "visto", ["Una vecina te mira desde la ventana y cierra el postigo de golpe.",
      lugar === "plaza" || lugar === "rua" ? "Un tendero te mira desde su puerta y no te quita ojo." : "Un hombre se te queda mirando desde una esquina."]);
  }
  // donde no avisa nadie
  function nadieAvisa(s, lugar) {
    return { sanesteban: "Un fraile te ve y sigue con lo suyo.", sanpolo: "Los guardas miran los carros, no a ti." }[lugar] || "Nadie va a avisar.";
  }
  // la ronda llega cuando acabas, por el aviso que diste aquí
  function rondaAlAcabar(s, lugar, conPan) {
    const q = VIGIA[lugar];
    return `${conPan ? "Cuando te guardas el pan" : "Cuando te levantas"}, asoma la vara del alguacil por la esquina.${q ? ` ${mayus(q)} va con él, señalándote.` : ""}`;
  }

  // ------------------------------------------------------------------ 6. te pillan pidiendo
  // o: { llega, nom (el sitio donde está la ronda, si no es este) }: la ronda (no el corchete)
  function pillado(s, o) {
    const nom = o.nom;
    if (o.llega) return nom ? `Estás con la mano tendida cuando asoma la ronda ${por(nom)}. El alguacil te ve.` : "Estás con la mano tendida cuando llega la ronda.";
    return nom ? `Pides con la ronda a la vista, ${en(nom)}. El alguacil te ve.` : "Pides con la ronda delante. El alguacil te ve.";
  }
  // lo que dice el alguacil (o el corchete) al cogerte pidiendo; si ya ha hablado, sin «dice»
  function cedula(s, quien, yaHablo) {
    const x = elige(s, "cedula", ["«Pidiendo por Dios sin cédula. Ya está pregonado»", "«¿Y la cédula? ¿No tenéis? Andad delante»"]);
    return yaHablo ? `${x}.` : `${x}, dice ${quien}.`;
  }
  const costumbre = (contado) => (contado ? "«Ya me han contado dónde pedís»" : "«Sabía que os encontraría aquí»");

  // ------------------------------------------------------------------ 7. la detención: lo que dice el alcalde
  function alcalde(n, max) {
    if (n >= max) return "El alcalde: «Fuera de la ciudad, y no volváis».";
    if (n === 2) return "El alcalde: «Ya se os avisó. Esta noche, azotes. A la otra, desterrado».";
    return "El alcalde: «Esta noche, cárcel. Si os vuelven a traer, azotes. Y a la tercera, fuera de la ciudad».";
  }
  // de noche: el alcalde lo dice por la mañana
  function alcaldeNoche(n) {
    if (n === 2) return "Por la mañana, el alcalde: «Ya se os avisó». Te azotan. «A la otra, desterrado».";
    return "Por la mañana, el alcalde: «Si os vuelven a traer, azotes. Y a la tercera, fuera de la ciudad».";
  }
  // el pie de la tarjeta (interfaz): la cuenta, sin voz
  function pieDetencion(n, max, pan) {
    const p = [`detención ${n} de ${max}`];
    if (pan) p.push(`sin pan (−${pan})`);
    if (n >= max) p.push("mañana, destierro");
    else p.push(n === 2 ? "azotes esta noche · mañana en la Puerta del Río" : "mañana te sueltan en la Puerta del Río");
    return p.join(" · ");
  }

  // ------------------------------------------------------------------ 8. llegar donde está la ronda
  // o: { cubre (la llaga), donde (nombre del sitio si la ronda no está aquí), lugar }
  function pasas(s, o) {
    const pre = o.donde ? `La ronda está ${en(o.donde)}. ` : "";
    if (o.cubre) return `${pre}El alguacil te mira la pierna y sigue su camino.`;
    const xs = ["El alguacil te sigue con los ojos. No dice nada.", "Los corchetes te miran pasar."];
    if (!o.donde && (o.lugar === "plaza" || o.lugar === "rua")) xs.push("El alguacil está hablando con un tendero. No te ve, o no quiere.");
    return pre + elige(s, "pasas", xs);
  }
  // la primera vez que te para (hombre o mujer, sin conocerte): de dónde sois y de qué vivís
  function primeraParada(nombreSitio, dice, mujer) {
    const lin = dice ? [`${En(nombreSitio)} te para el alguacil: ${dice}.`, "«¿Qué hacéis aquí?». «Busco amo, señor». «¿De dónde sois?». «De La Armuña». «¿Y de qué vivís?»."]
      : [`${En(nombreSitio)} te para el alguacil: «¿Qué hacéis aquí?».`, "«Busco amo, señor». «¿De dónde sois?». «De La Armuña». «¿Y de qué vivís?»."];
    lin.push("No contestas.");
    lin.push(`«Pues a La Armuña. Y que no os vea yo otra vez, que ya tengo vuestra cara. La próxima, ${mujer ? "azotes" : "a la cárcel"}».`);
    lin.push("Te lleva del brazo hasta la puerta y te echa al puente.");
    return lin;
  }
  // lo que dice cuando te reconoce: la llaga gastada y tu costumbre
  function diceAlguacil(pierna, sabia, contado) {
    if (pierna && sabia) return `«Otra vez vos, el de la pierna. Esa llaga ya me la sé, y ${contado ? "ya me han contado dónde pedís" : "sabía que os encontraría aquí"}»`;
    if (pierna) return "«Otra vez vos, el de la pierna. Esa llaga ya me la sé»";
    if (sabia) return costumbre(contado);
    return null;
  }
  // al que busca la justicia por ladrón
  const senas = (malsin) => (malsin ? "«A vos os conozco yo de oídas: alargáis la mano en los puestos. A vos os busca la justicia»" : "«Vos sois el de las señas. A vos os busca la justicia»");

  // ------------------------------------------------------------------ 10. la noche
  const cena = (comido) => (comido === 2 ? "Comes hasta quitarte el hambre." : comido === 1 ? "Comes poco." : "Te acuestas sin cenar.");
  // ya: si ya se ha dicho que bajas a la ribera
  function ribera(s, conLosTuyos, ya) {
    // (10-dic) los días del viejo, su fuego
    if (s && s.tutorial && !s.verano && s.dia <= 0 && s.tutorial.viejo === "vive") return `${conLosTuyos ? "Os echáis" : "Te echas"}${ya ? "" : " en la ribera,"} junto al fuego del viejo.`;
    if (conLosTuyos) return ya ? "Os echáis junto al fuego de otros." : "Os echáis en la ribera, junto al fuego de otros.";
    return elige(s, "ribera", ya ? ["Duermes entre los juncos.", "Te echas junto al fuego de otros."] : ["Duermes en la ribera, entre los juncos.", "Te echas en la ribera, junto al fuego de otros."]);
  }
  const rondaNoche = { vigilada: "«Ya me han dicho que andabais pidiendo por aquí», dice el alguacil.", pobres: "«Venimos a limpiar esto de pordioseros. Vos también venís», dice el alguacil." };

  // (3-dic, noche) tu cuerpo al levantarte, cuando estás débil: lo que se siente, no la cuenta (esa va en la interfaz)
  function cuerpoYo(s) {
    if (s.cuerpo <= 1) return elige(s, "cuerpo1", ["Al ponerte en pie se te va la vista. Tienes que esperar a que se te pase.", "Te tiemblan las piernas. Tardas en ponerte en pie."]);
    if (s.cuerpo === 2) return elige(s, "cuerpo2", ["Te levantas con las piernas flojas.", "Te cuesta ponerte en pie. Tienes el estómago pegado al espinazo."]);
    return "";
  }

  // ------------------------------------------------------------------ 11. los tuyos te piden pan
  // el cuerpo, por cómo se le ve (3: flaco; 2: los huesos de la cara; 1: no se tiene en pie)
  function cuerpoTuyo(tu) {
    if (tu.cuerpo <= 1) return "No se tiene en pie.";
    if (tu.cuerpo === 2) return "Se le ven los huesos de la cara.";
    if (tu.cuerpo === 3) return `Está flac${tu.el ? "o" : "a"}.`;
    return "";
  }
  // o: { yoHombre, tengoPan }
  function tuyoPide(s, tu, o) {
    const lin = [];
    const nada = tu.pan === 0 ? `${tu.nombre} no ha sacado nada.` : `${tu.nombre} solo ha sacado un pedazo.`;
    const c = cuerpoTuyo(tu);
    lin.push(c ? `${nada} ${c}` : nada);
    if (!o.tengoPan) { lin.push(`${tu.nombre} te mira el hatillo. No llevas nada.`); return lin; }
    const her = o.yoHombre === false ? "hermana" : "hermano";
    const prudente = tu.manera ? tu.manera === "prudente" : !!tu.el;
    const xs = prudente ? ["«No te pido nada. Pero hoy no he comido».", "«Si me das un pedazo, mañana te lo devuelvo»."]
      : ["«¿Es tuyo todo ese pan?».", "«Qué bien huele eso que llevas».", `«¿Te sobra algo, ${her}?».`];
    lin.push(`${tu.nombre}: ${elige(s, "tuyo|" + tu.id, xs)}`);
    return lin;
  }
  // el que no pide, pero se le ve
  function tuyoSeVe(tu) {
    if (tu.cuerpo <= 1) return `${tu.nombre} no se tiene en pie.`;
    if (tu.cuerpo === 2) return `A ${tu.nombre} se le ven los huesos de la cara.`;
    return `${tu.nombre} está flac${tu.el ? "o" : "a"}.`;
  }

  // ------------------------------------------------------------------ en la calle (vista 2D): lo que se oye al acercarte
  // la gente que da: lo que ves (o: { dentro, ok, da, pobres, porque })
  function gente(s, o) {
    if (!o.dentro) return "Gente de paso. Van a lo suyo y no dan.";
    if (!o.ok) {
      if (/más pobres/.test(o.porque)) return "Más pobres que gente. Aquí ya no cae nada.";
      if (/no hay gente/.test(o.porque)) return "Ahora no pasa nadie que dé.";
      return `${mayus(o.porque)}.`;
    }
    if (o.da >= 3) return elige(s, "gente3", ["Mucha gente. Algo caerá.", "Mucha gente, y sin prisa."]);
    // con otros pobres, la gente que hay se reparte: da como si hubiera poca
    return o.pobres ? "Gente hay, pero también otros pobres pidiendo." : "Poca gente, y con prisa.";
  }
  // los otros pobres (o: { da, pobres, f, vigia (quién avisa aquí), mitad, primeras }). Las primeras veces te avisan
  // de quien avisa y de las campanas; después, lo suyo
  function pobres(s, o) {
    if (o.vigia && o.primeras) return `Un pobre, por lo bajo: ${{ "el bedel": "«Ojo con el bedel, que es de los que avisan».", "el portero": "«El portero no deja pasar una».", "el cura": "«Al cura de San Martín no le pidas delante»." }[o.vigia]}`;
    if (o.mitad && o.primeras) return "Un pobre: «No empieces ahora, que van a tocar. Con las campanas se mueve la ronda».";
    if (o.da === 2 && o.pobres) return `Un pobre: ${elige(s, "pobres-sitio", ["«Aquí ya estamos servidos, hermano. Busca otra puerta».", "«Esta puerta es mía desde Pascua»."])}`;
    if (o.da <= 1) return `Un pobre: ${elige(s, "pobres-poca", o.f >= 1 ? ["«Desde prima aquí, y ni un mendrugo».", "«Hoy pasan todos con prisa»."] : ["«Hoy pasan todos con prisa»."])}`;
    return elige(s, "pobres-pide", ["Un pobre, con la mano tendida: «¡Por amor de Dios!».", "Otros pobres, pidiendo."]);
  }
  // quien avisa, visto de cerca
  function vigia(s, lugar) {
    return { puerta: "El portero no te quita ojo.", escuelas: "El bedel no te quita ojo.", sanmartin: "El cura te mira desde el pórtico." }[lugar] || "Alguien no te quita ojo.";
  }
  // el vecino que se queja (acusa, con un caso que ha visto él)
  function queja(s, f) {
    const xs = ["«Ese de la pierna, el domingo corría como un galgo».", "«El que pide aquí no tiene más mal que la pereza»."];
    if (f >= 1) xs.push("«Otra vez pordioseros. Esta mañana había uno a gatas en esa misma puerta».");
    return `Un vecino rezonga: ${elige(s, "queja", xs)}`;
  }
  // la ronda, de cerca: lo dice el alguacil
  function ronda(s, conocido) {
    return `El alguacil: ${conocido ? "«Tened las manos quietas, que os estoy viendo»." : elige(s, "ronda-cerca", ["«Aquí no se pide. Andad con Dios».", "«Tened las manos quietas, que os estoy viendo»."])}`;
  }

  // ------------------------------------------------------------------ 12. el viejo de la llaga (vista 2D)
  const viejo = {
    primera: "Junto al fuego, un viejo se descubre la pierna: una llaga abierta, en carne viva. «Esta me da de comer. Ranúnculo y sal, un trapo sucio encima, y no dejarla cerrar nunca».",
    otra: "El viejo de la llaga se calienta junto al fuego, con la pierna al aire.",
    aviso: "«Necio. Te va a doler más que el hambre. Y no te fíes: el alguacil acaba sabiéndose las llagas como se sabe las caras».",
    no: "El viejo se encoge de hombros y se vuelve al fuego.",
  };

  // ------------------------------------------------------------------ 13. el viejo del tutorial (10-dic)
  // Tose y tiembla desde el primer día (unas calenturas, decisión 11). Te enseña la ciudad tres días y muere la última noche.
  // Lo que dice de la ronda sale de la partida (engine.js, sabeViejo); aquí, lo que no cambia.
  const viejoVoto = "El viejo saca una estampa de San Roque, muy sobada. «Esto no cuesta nada. Pides para la cera del santo, que a eso no se niega nadie, y lo que te dan es dinero: blancas. Con blancas compras pan. Pide sencillo, y no repitas calle, que el vecino se acuerda».";
  function muerteViejo(o) {
    const lin = ["El viejo tiembla toda la noche. De madrugada te agarra del brazo y, entre la tos, te dice lo que sabe."];
    if (o.dice.length) lin.push(`El viejo: «${o.dice.join(" ")}»`);
    lin.push(`Antes del alba deja de toser.${o.con ? ` ${o.con} ${/ y /.test(o.con) ? "estaban" : "estaba"} también.` : ""}`);
    return lin;
  }

  window.TEXTOS = {
    viejoVoto, muerteViejo,
    elige, azar, VIGIA, en, de, a, por, En,
    dan, niegan, visto, nadieAvisa, rondaAlAcabar, pillado, cedula, costumbre, alcalde, alcaldeNoche, pieDetencion,
    pasas, primeraParada, diceAlguacil, senas, cena, ribera, rondaNoche, cuerpoYo, tuyoPide, tuyoSeVe,
    gente, pobres, vigia, queja, ronda, viejo,
  };
})();
