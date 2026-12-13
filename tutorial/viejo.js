/* Liber Vagatorum · el viejo del tutorial (juego 2D, rama claude/tutorial; diseño en claude/tutorial.md).
 * La primera partida empieza tres días antes del verano (del 29 al 31 de mayo). Un viejo que tose y tiembla (unas
 * calenturas) te enseña la ciudad: el primer día decide él y te dice qué hacer (al principio solo deja hacer lo suyo:
 * salir de la ribera, cruzar la puerta y la primera petición; después lo resalta, sin bloquear, y si haces otra cosa
 * comenta); el segundo te pregunta y comenta lo que eliges; el tercero no se levanta, te pide que vuelvas antes de que
 * cierren y muere esa noche. Lo que dice de la ronda sale de la partida (las costumbres de este verano; engine.js,
 * sabeViejo), para que no enseñe nada falso.
 * Aquí no hay reglas: solo qué dice, qué propone y qué deja hacer. El juego (juego.js) lo enseña. */
window.LV_VIEJO = (function () {
  const R = window.RULES, E = window.ENGINE, L = E.L, TX = window.TEXTOS, M = window.LV_MAPA;
  const fr = (f) => R.FRANJAS[f].nombre.toLowerCase();
  const nombre = (l) => L[l].nombre;
  const QUIEN_AVISA = { puerta: "el portero", escuelas: "el bedel", sanmartin: "el cura" };

  // ¿va contigo? (los dos primeros días, de día, si no ha caído el mozo)
  const tut = (s) => (s && s.tutorial && !s.verano ? s.tutorial : null);
  const dia1 = (s) => !!tut(s) && s.dia === -2;
  const dia2 = (s) => !!tut(s) && s.dia === -1;
  const conmigo = (s) => !!tut(s) && s.dia < 0 && s.tutorial.viejo === "vive" && s.quien && s.quien.id === "mozo";
  // el último día está tendido en la ribera
  const tendido = (s) => !!tut(s) && s.dia === 0 && s.tutorial.viejo === "vive";
  // el primer día, hasta la primera petición, solo deja hacer lo suyo
  const guia = (s) => conmigo(s) && dia1(s) && !s.tutorial.pidio;
  // el resto del primer día, lo que haría él va resaltado
  const resalta = (s) => conmigo(s) && dia1(s) && !!s.tutorial.pidio;
  const franja = (s) => E.franja(Math.min(s.t, E.FIN - 1));

  // ------------------------------------------------------------------ adónde pedir (lo que sabe un viejo de la ciudad)
  // Lo que «suele» haber a una hora (la gente de cada sitio, sin el azar del día), las costumbres de la ronda de este
  // verano, quién avisa y dónde te han visto pedir hoy. No adivina: no sabe dónde se desvía la ronda.
  function malo(s, l, f) {
    if (!L[l].dentro) return "fuera";
    if (E.genteDelDia(s, l, s.dia, f) < 2) return "gente";
    if ((s.circuito || [])[f] === l && f !== 2 && f !== 5) return "ronda";
    if (s.t < E.FIN && f === franja(s) && E.rondaAhora(s) === l) return "rondaAhora";
    if (s.pedidoHoy.some((p) => p.lugar === l)) return "visto";
    if (L[l].aviso >= 2) return "avisa";
    return null;
  }
  // ------------------------------------------------------------------ por dónde va (10-dic)
  const PASO = R.MODOS.A.paso, RATOS = R.RATOS;
  // ¿anda por ahí la ronda cuando llegarías? Sus costumbres de este verano (a sexta come; al anochecer, en su puerta) y
  // dónde está ahora. No adivina desvíos.
  function rondaAlli(s, l, t) {
    if (t >= E.FIN) return false;
    const f = E.franja(t);
    if ((s.circuito || [])[f] === l && f !== 2) return true;
    return f === franja(s) && E.rondaAhora(s) === l;
  }
  // el camino que haría él, desde a hasta b saliendo en el rato t0: el más corto que no pasa por donde anda la ronda; si
  // no lo hay, el más corto. Devuelve la lista de sitios (sin a) o null.
  function camino(s, a, b, t0) {
    if (a === b) return [];
    const t = t0 == null ? s.t : t0;
    const bfs = (evita) => {
      const prev = { [a]: null }, prof = { [a]: 0 }, cola = [a];
      while (cola.length) {
        const x = cola.shift();
        for (const v of E.VECINOS[x]) {
          if (v in prev || (evita && rondaAlli(s, v, t + (prof[x] + 1) * PASO))) continue;
          prev[v] = x; prof[v] = prof[x] + 1; cola.push(v);
        }
      }
      if (!(b in prev)) return null;
      const out = [];
      for (let x = b; x !== a; x = prev[x]) out.unshift(x);
      return out;
    };
    return bfs(true) || bfs(false);
  }
  const paso = (s, l) => (l && l !== s.lugar ? (camino(s, s.lugar, l) || [])[0] : null);
  // ¿pidiendo en l (llegando en el rato t) te da tiempo de volver a la ribera antes de que cierren?
  function daTiempo(s, l, t) {
    const sale = t + RATOS, c = camino(s, l, "ribera", sale);
    return !!c && sale + c.length * PASO <= E.FIN;
  }
  // ¿pedirías en l? (null si no; si sí, cuándo llegas y a qué franja). Aquí lo ve: si hoy no se puede, no. El primer día,
  // además, sabe dónde se podrá pedir al llegar (la gente que hay y los otros pobres), para que la primera vez que pides
  // no falle por mala suerte.
  function candidato(s, l) {
    if (l === s.lugar) {
      const pd = E.opciones(s).acc.find((a) => a.id === "pedir");
      if (!pd || !pd.ok || E.rondaEnTuZona(s) || malo(s, l, franja(s)) || !daTiempo(s, l, s.t)) return null;
      return { l, d: 0, t: s.t, f: franja(s) };
    }
    const c = camino(s, s.lugar, l);
    if (!c || c.length > (L[s.lugar].dentro ? 3 : 6)) return null; // desde fuera, por cualquiera de las dos puertas
    const t = s.t + c.length * PASO;
    if (t >= E.FIN) return null;
    const f = E.franja(t);
    if (malo(s, l, f) || !daTiempo(s, l, t)) return null;
    if (dia1(s) && E.estado(s, l, s.dia, f).da < 2) return null;
    return { l, d: c.length, t, f };
  }
  // el mejor sitio para pedir desde aquí: cerca, con gente a la hora de llegar, sin la ronda de costumbre, sin quien avise
  function objetivo(s) {
    let mejor = null;
    for (const l of R.LUGARES.map((x) => x.id)) {
      const c = candidato(s, l);
      if (!c) continue;
      const v = E.genteDelDia(s, l, s.dia, c.f) * 2 - L[l].aviso * 1.2 - c.d * 0.6 - (E.hayQuejas(s, l) ? 1.5 : 0);
      if (!mejor || v > mejor.v) mejor = { v, l };
    }
    return mejor ? mejor.l : null;
  }
  // de vuelta a la ribera, por donde no esté la ronda
  function haciaFuera(s) {
    if (s.lugar === "ribera") return { accion: "acabar" };
    return { salida: paso(s, "ribera") };
  }
  // ¿queda día para pedir después de esperar a la próxima campana?
  const quedaDia = (s) => { const t = (Math.floor(s.t / RATOS) + 1) * RATOS; return t < E.FIN && daTiempo(s, s.lugar, t); };

  // ------------------------------------------------------------------ lo que haría él (el primer día)
  // { salida: sitio } o { accion: id }, o null
  function sugerencia(s) {
    if (!conmigo(s) || !dia1(s) || s.fase !== "dia" || s.t >= E.FIN) return null;
    const t = s.tutorial;
    if (!t.pidio) {
      const o = t.objetivo;
      if (o && o === s.lugar) return { accion: "pedir" };
      if (o) return { salida: paso(s, o) };
      if (!L[s.lugar].dentro) return { salida: paso(s, "puerta") }; // sin sitio: a esperar dentro, en la puerta
      return t.espera ? { accion: "esperar" } : null;
    }
    // después: pide donde se puede (sin quejas, al principio de la franja), va adonde se puede, espera si aún queda día;
    // si no, a la ribera antes de que cierren
    if (candidato(s, s.lugar) && !E.hayQuejas(s, s.lugar) && s.t % RATOS <= 2) return { accion: "pedir" };
    const o = objetivo(s);
    if (o && o !== s.lugar) return { salida: paso(s, o) };
    if (L[s.lugar].dentro && quedaDia(s)) return { accion: "esperar" };
    return haciaFuera(s);
  }
  // al llegar dentro el primer día, antes de pedir: adónde te lleva (y si ya no vale, otro)
  // devuelve true si ha cambiado de sitio (y no estaba ya dicho); si no encuentra ninguno, deja de guiarte
  // si ahora no hay dónde, espera a la próxima campana; si ya no queda día, deja de guiarte (t.pidio = "nada")
  function fijarObjetivo(s) {
    const t = s.tutorial;
    if (!guia(s)) return false;
    if (t.objetivo && candidato(s, t.objetivo)) return false;
    if (!L[s.lugar].dentro && t.objetivo == null && t.yaFijado) return false; // fuera, sin sitio: a la puerta a esperar
    t.yaFijado = true;
    const antes = t.objetivo;
    t.objetivoAntes = antes;
    t.objetivo = objetivo(s);
    if (t.objetivo) { t.espera = false; return !!antes && antes !== t.objetivo; }
    t.perdido = antes || null; // por qué deja el sitio adonde ibais (lo dice dichoObjetivo)
    if (quedaDia(s)) { t.espera = true; return false; }
    t.pidio = "nada"; t.espera = false; // hoy ya no: desde aquí, decides tú
    return false;
  }

  // ------------------------------------------------------------------ lo que no deja hacer (el primer día, al principio)
  // devuelve null si te deja; si no, lo que dice
  function noDejaSalir(s, a) {
    if (!guia(s)) return null;
    const sg = sugerencia(s);
    if (sg && sg.salida === a) return null;
    if (sg && sg.accion === "pedir") return "Primero pide, muchacho. Para eso hemos venido.";
    if (sg && sg.accion === "esperar") return "Espera aquí, que a esta hora no hay dónde pedir.";
    if (!L[s.lugar].dentro) return `Por ahí no. Vamos ${TX.a(nombre(s.tutorial.objetivo && sg && sg.salida ? s.tutorial.objetivo : "puerta"))}.`;
    return sg && sg.salida ? `Por ahí no. Vamos ${TX.a(nombre(s.tutorial.objetivo || sg.salida))}.` : "Por ahí no.";
  }
  function noDejaHacer(s, id) {
    if (!guia(s) || id === "mirar") return null;
    const sg = sugerencia(s);
    if (sg && sg.accion === id) return null;
    if (sg && sg.accion === "pedir") return "Pide primero.";
    if (sg && sg.accion === "esperar") return "Todavía no. Esperemos a que toquen las campanas.";
    return L[s.lugar].dentro ? `Aquí no. Vamos ${TX.a(nombre(s.tutorial.objetivo || s.lugar))}.` : "Primero, a la ciudad.";
  }
  const noDejaMapa = (s) => (guia(s) ? "Vamos andando, que te enseño el camino." : null);

  // ------------------------------------------------------------------ lo que dice
  const dice = (txt) => ({ quien: "El viejo", txt });
  const tose = (s, k) => TX.elige(s, "tose|" + k, ["(Tose.)", "(Tose y escupe.)", "(Se para a toser.)", ""]);
  // al empezar el día (lo primero que oyes en la escena)
  function alEmpezar(s) {
    const t = tut(s);
    if (!t) return [];
    if (s.dia === -2 && conmigo(s)) { fijarObjetivo(s); return [dice("Levanta, muchacho. Aquí abajo solo hay pobres, y los pobres no dan. El pan está dentro de la muralla. Vamos al puente.")]; }
    if (s.dia === -1 && conmigo(s)) {
      const out = [dice(`${tose(s, "a2")} Hoy decides tú dónde pedimos. Yo te digo lo que veo.`)];
      if ((s.mazo || []).includes("voto")) out.push(dice("Y prueba el voto: en la Rúa, en San Pablo o en la Plaza. Lo que te den, en blancas, y con las blancas compras pan a la panadera."));
      return out;
    }
    if (s.dia === 0 && t.viejo === "vive" && s.lugar === "ribera") return [dice("Vuelve antes de que cierren. No me dejes morir solo.")];
    return [];
  }
  // al llegar a un sitio
  function alLlegar(s, a, de) {
    const t = tut(s), out = [];
    if (!t || !conmigo(s) || s.fase !== "dia" || s.t >= E.FIN) return out;
    const f = franja(s);
    t.vistoLugar = t.vistoLugar || {};
    const k = `${s.dia}|${f}|${a}`;
    if (guia(s)) {
      const cambia = fijarObjetivo(s);
      if (a === "puente" && !t.dijoPuente) {
        t.dijoPuente = true;
        const porOrilla = t.objetivo && paso(s, t.objetivo) === "orilla";
        out.push(dice(`Esa es la Puerta del Río: por ella se entra. Hay otra, la de San Pablo, por la orilla. El portero de esta avisa a la ronda en cuanto ve a uno pedir: en la puerta no se pide.${porOrilla ? " Hoy vamos por la orilla: por la del Río, a esta hora, se pasa por donde anda la ronda." : ""}`));
      }
      if (L[a].dentro) {
        if (!t.dijoRonda) {
          t.dijoRonda = true;
          const m = E.decirViejo(s, "manana");
          out.push(dice(`La ronda es un alguacil con dos corchetes. Si te ven pedir, a la cárcel. Si te los cruzas, a veces te paran; quieto, no te paran. ${m || ""}`.trim()));
        }
        out.push(...dichoObjetivo(s, cambia));
      }
      return out;
    }
    if (t.vistoLugar[k]) return out;
    t.vistoLugar[k] = true;
    // lo que se ve al llegar: si es mal sitio para pedir ahora, por qué; si es bueno, el segundo día, que es bueno
    const sg = t.sugerida || null;
    const aparte = dia1(s) && sg && sg.salida && sg.salida !== a && sg.de === de;
    if (aparte) t.desvios = (t.desvios || 0) + 1;
    if (E.rondaEnTuZona(s) === a) { out.push(dice("¡La ronda! Quieto, que quieto no te para. Y aquí, hoy, ni se te ocurra pedir.")); return out; }
    if (!L[a].dentro) return out;
    const mal = malo(s, a, f);
    const siguio = dia1(s) && sg && sg.salida === a && sg.de === de; // vas por donde dice él: de paso no comenta
    if (mal && siguio) return out;
    if (mal) out.push(dice(`${aparte ? "¿Aquí? " : ""}${razonMala(s, a, f, mal)}`));
    else if (dia2(s)) out.push(dice(`${razonBuena(s, a, f)} Aquí se puede pedir.`));
    else if (aparte) out.push(dice("Aquí también se puede pedir."));
    // los tuyos, la primera vez que coincidís con el viejo delante
    const tuyos = E.tuyosEn(s, a);
    if (tuyos.length && !t.dijoTuyos) { t.dijoTuyos = true; out.push(dice(`Ahí está ${tuyos[0].nombre}. Si pedís en el mismo sitio, os repartís lo que hay, y las quejas de los vecinos se juntan.`)); }
    return out;
  }
  // por qué deja el sitio adonde ibais (al llegar a él o de camino)
  function razonCambio(s, l) {
    if (!l) return "";
    if (l === s.lugar) {
      const pd = E.opciones(s).acc.find((a) => a.id === "pedir");
      if (E.rondaEnTuZona(s)) return "Aquí no: la ronda anda cerca.";
      if (pd && /más pobres/.test(pd.porque)) return "Aquí hoy hay más pobres que gente que dé: no sacaríamos nada.";
      return "Aquí ahora no hay quien dé.";
    }
    const c = camino(s, s.lugar, l), f = E.franja(Math.min(s.t + (c ? c.length : 1) * PASO, E.FIN - 1)), m = malo(s, l, f);
    const e = E.estado(s, l, s.dia, f);
    const por = { gente: "a esa hora allí no hay quien dé", ronda: "a esa hora anda por allí la ronda", rondaAhora: "allí está ahora la ronda", visto: "allí ya te han visto pedir hoy", avisa: `allí avisa ${QUIEN_AVISA[l] || "alguien"} en cuanto te ve` }[m]
      || (dia1(s) && e.da < 2 ? (e.pobres ? "a esa hora allí hay más pobres que gente que dé" : "a esa hora allí no hay quien dé") : c && !daTiempo(s, l, s.t + c.length * PASO) ? "no nos daría tiempo de volver antes de que cierren" : "para no cruzarnos con la ronda habría que dar mucha vuelta");
    if (m === "ronda") E.decirViejo(s, f <= 1 ? "manana" : f === 3 ? "nona" : f === 4 ? "visperas" : "cierra");
    return por ? `Mejor no vamos ${TX.a(nombre(l))}: ${por}.` : `Mejor no vamos ${TX.a(nombre(l))}.`;
  }
  // (lo de la ronda a esa hora lo dice una vez: queda dicho y va a Recuerdos; después no lo repite)
  const RONDA_DE = ["manana", "manana", "sexta", "nona", "visperas", "cierra"];
  // lo que dice de adónde vais (al llegar dentro, o al tocar las campanas si estabais esperando)
  function dichoObjetivo(s, cambia, campana) {
    const t = s.tutorial, out = [];
    const perdido = t.perdido ? razonCambio(s, t.perdido) + " " : "";
    t.perdido = null;
    if (!guia(s)) { if (!t.dijoSuelta) { t.dijoSuelta = true; t.dichoEn = s.t; out.push(dice(`${perdido}${perdido ? "Y hoy ya no da tiempo de pedir en otro sitio" : "Hoy ya no da tiempo de pedir"} y volver antes de que cierren. Vámonos a la ribera; mañana pides tú.`)); } return out; }
    if (cambia) t.dijoObjetivo = false;
    t.dichoEn = s.t;
    if (t.espera) {
      if (perdido) out.push(dice(`${perdido}Y a esta hora no hay otro sitio: esperemos aquí a que toquen las campanas.`));
      else if (!t.dijoEspera) out.push(dice("A esta hora no hay dónde pedir: o no hay gente, o hay más pobres que gente que dé, o anda la ronda. Esperemos aquí a que toquen las campanas."));
      else if (campana) out.push(dice("Todavía no hay dónde. Esperemos a la próxima campana."));
      t.dijoEspera = true;
      return out;
    }
    if (t.objetivo === s.lugar) out.push(dice(`${cambia ? razonCambio(s, t.objetivoAntes) + " " : ""}Aquí. ${razonBuena(s, s.lugar, franja(s))} Siéntate y pide. Adelante, muchacho, pide.`));
    else if (t.objetivo && !t.dijoObjetivo) {
      t.dijoObjetivo = true;
      const c = candidato(s, t.objetivo);
      out.push(dice(`${cambia ? razonCambio(s, t.objetivoAntes) + " " : ""}Vamos ${TX.a(nombre(t.objetivo))}. ${razonBuena(s, t.objetivo, c ? c.f : franja(s))}`));
    }
    return out;
  }
  function razonBuena(s, l, f) {
    const g = E.genteDelDia(s, l, s.dia, f), c = (s.circuito || [])[f];
    const gente = g >= 3 ? (f <= 1 && /Catedral|Martín|Esteban/.test(nombre(l)) ? "A esta hora hay misa y mucha gente." : "A esta hora hay mucha gente.") : "A esta hora suele haber gente.";
    const ronda = (c !== l || f === 2) && E.decirViejo(s, RONDA_DE[f]) || "";
    const avisa = L[l].aviso === 0 ? " Aquí no avisa nadie." : "";
    return `${gente} ${ronda}${avisa}`.trim();
  }
  function razonMala(s, l, f, mal) {
    if (mal === "gente") return f === 5 ? "A estas horas ya no da nadie." : "Aquí a esta hora no hay quien dé.";
    if (mal === "ronda") { E.decirViejo(s, f <= 1 ? "manana" : f === 3 ? "nona" : f === 4 ? "visperas" : "cierra"); return "A esta hora, este verano, por aquí anda la ronda. Aquí no se pide."; }
    if (mal === "rondaAhora") return "Ahí está la ronda. Ni se te ocurra.";
    if (mal === "visto") return "Aquí ya te han visto pedir hoy. Si vuelves a pedir, avisan.";
    if (mal === "avisa") return `Aquí avisa ${QUIEN_AVISA[l] || "alguien"} en cuanto te ve pedir, y la ronda viene enseguida.`;
    return "";
  }
  // después de hacer algo (lo que dice va en la tarjeta del resultado, o en el diálogo si no hay tarjeta)
  function trasAccion(s, id, antes) {
    const t = tut(s), out = [];
    if (!t || !conmigo(s)) return out;
    const det = s.detenidoHoy && !antes.detenido;
    if (id === "pedir" || id.startsWith("treta:")) {
      if (det) { out.push(dice("Te han cogido. Esta noche, en la cárcel. Yo te espero en la ribera.")); if (!t.pidio) t.pidio = true; t.explicado = true; return out; }
      const gana = s.pan - antes.pan, blancas = (s.blancas || 0) - (antes.blancas || 0);
      if (!t.explicado) {
        const guiado = !t.pidio;
        t.pidio = true; t.explicado = true;
        out.push(dice(`${gana > 0 ? (gana === 1 ? "Un pedazo. Algo es." : `${gana} pedazos. No está mal.`) : "Nada. A veces no cae nada, por eso no se pide en un solo sitio."} Ya te han visto pedir: alguno se habrá quejado, y la ronda va adonde avisan. Aquí no vuelvas hoy.`));
        if (guiado) out.push(dice("Desde ahora decides tú. Yo te digo lo que haría."));
        return out;
      }
      if (blancas > 0) out.push(dice(`${blancas === 1 ? "Una blanca" : blancas + " blancas"}. Las blancas no se comen: con ellas compras pan a la panadera de la Plaza o de la Rúa.`));
      else if (gana > 0) out.push(dice(gana === 1 ? "Algo es." : "Bien."));
      else out.push(dice("Nada. Otra vez será."));
      if (L[s.lugar].aviso >= 2) out.push(dice(`Te ha visto ${QUIEN_AVISA[s.lugar] || "alguien"}: la ronda vendrá aquí. Vámonos.`));
      else if (dia2(s)) out.push(dice("¿Dónde pedimos ahora?"));
    }
    return out;
  }
  // cuando tocan las campanas y cambia la franja (el primer día: lo de la ronda a esa hora; los dos: al cerrar)
  function franjaNueva(s, f) {
    const t = tut(s), out = [];
    if (!t || !conmigo(s) || s.fase !== "dia") return out;
    t.franjaDicha = t.franjaDicha || {};
    const k = `${s.dia}|${f}`;
    if (t.franjaDicha[k]) return out;
    t.franjaDicha[k] = true;
    if (dia1(s)) {
      if (f === 2) { const x = E.decirViejo(s, "sexta"); if (x) out.push(dice(`Sexta. ${x}`)); }
      if (f === 3) { const x = E.decirViejo(s, "nona"); if (x) out.push(dice(`Nona. ${x}`)); }
      if (f === 4) { const x = E.decirViejo(s, "visperas"), y = E.decirViejo(s, "cierra"); if (x || y) out.push(dice(`Vísperas. ${[x, y].filter(Boolean).join(" ")}`)); }
    }
    if (guia(s) && t.dichoEn !== s.t && L[s.lugar].dentro && (t.espera || !t.objetivo || !candidato(s, t.objetivo))) {
      out.push(...dichoObjetivo(s, fijarObjetivo(s), true));
    }
    if (f === 5 && L[s.lugar].dentro && !dia1(s)) out.push(dice(`${tose(s, "c" + s.dia)} Cierran las puertas. Si te quedas dentro, duermes en un portal, y la ronda de noche va adonde ha habido quejas. Yo me bajo a la ribera.`));
    return out;
  }
  // lo que se ve del viejo en la escena, al acercarte
  function linea(s) {
    if (tendido(s)) return "El viejo, tendido junto al fuego, tiembla y tose. «Vuelve antes de que cierren».";
    const sg = sugerencia(s);
    if (sg && sg.salida) return `El viejo: «Vamos ${TX.a(nombre(sg.salida))}».`;
    if (sg && sg.accion === "pedir") return "El viejo: «Aquí. Pide».";
    if (sg && sg.accion === "acabar") return "El viejo: «Por hoy, basta. Echémonos junto al fuego».";
    return TX.elige(s, "viejo-cerca", ["El viejo tose.", "El viejo tiembla. Tiene calentura.", "El viejo se apoya en el palo y mira a la gente."]);
  }

  // ------------------------------------------------------------------ las noches y los amaneceres
  function noche(s) {
    const t = tut(s);
    if (!t || t.viejo !== "vive" || s.dia > 0) return null;
    if (s.duerme !== "raso") return { lineas: ["El viejo se ha quedado solo en la ribera."] };
    const out = { lineas: [] };
    if (s.dia === -2) out.lineas.push("El viejo: «Una ración son dos pedazos. Con una entera, mañana te levantas con fuerzas. Sin cenar no te tienes en pie, y el que no se tiene en pie no saca nada».");
    if (s.dia === -1) out.lineas.push("El viejo tiene calentura: tiembla y no para de toser. «Mañana no sé si me levanto».");
    if (s.dia === 0) out.lineas.push("El viejo no ha probado bocado. Respira mal. No dice nada.");
    const tn = t.noche;
    if (tn && tn.pide && !tn.dado) out.pide = s.pan > 0 ? "El viejo no ha comido nada en todo el día. «Sé una cosa de la ronda que te conviene saber. ¿Me das un pedazo?»" : "El viejo no ha comido nada en todo el día. Te mira el hatillo: no llevas nada.";
    if (tn && tn.dado) out.lineas.push(...tn.lineas);
    return out;
  }
  // el amanecer: lo que dice o lo que ha pasado con él
  function amanecer(s) {
    const t = tut(s);
    if (!t) return [];
    if (s.dia === -1 && t.viejo === "vive") return ["El viejo ya está de pie, apoyado en el palo. Tose."];
    if (s.dia === 0 && t.viejo === "vive") return ["El viejo no se levanta. Tiene la frente ardiendo.", "El viejo: «Hoy vas solo, muchacho. Vuelve antes de que cierren. No me dejes morir solo»."];
    if (s.dia === 1 && t.viejo === "muerto") {
      const out = t.acompanado
        ? ["Enterráis al viejo junto a las aceñas. Lo que te dijo anoche lo llevas en la cabeza (Recuerdos, R)."]
        : ["El viejo murió anoche en la ribera. No estabas a su lado: lo que sabía de la ciudad se lo ha llevado."];
      return out.concat(["Desde hoy vas por tu cuenta."]);
    }
    return [];
  }
  // lo que te ha dicho, para Recuerdos
  function dicho(s) {
    const t = tut(s); // solo el verano del viejo: los siguientes tienen otras costumbres
    if (!t) return [];
    return E.sabeViejo(s).filter((x) => t.dicho[x.id] != null).map((x) => ({ txt: x.txt, dia: t.dicho[x.id] }));
  }

  return { tut, conmigo, tendido, guia, resalta, sugerencia, noDejaSalir, noDejaHacer, noDejaMapa, alEmpezar, alLlegar, trasAccion, franjaNueva, linea, noche, amanecer, dicho, fijarObjetivo };
})();
