/* Liber Vagatorum · el juguete. Pantallas y botones. Las reglas están en rules.js y el motor en engine.js. */
(function () {
  const R = window.RULES, E = window.ENGINE, P = R.PARAMS, HU = P.hurto || {}, TR = P.tretas || {};
  const LS = { partida: "lvj-partida", historial: "lvj-historial", tema: "lvj-tema", nombre: "lvj-nombre", llaga: "lvj-llaga", tuyos: "lvj-tuyos", cadena: "lvj-cadena", hurto: "lvj-hurto", tretas: "lvj-tretas", presion: "lvj-presion" };
  const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } };
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const app = document.getElementById("app");
  const modal = document.getElementById("modal");

  let s = load(LS.partida, null);
  if (s && (!s.v || !s.hoy)) s = null;
  const ui = { pantalla: s && s.fase !== "fin" ? "juego" : "inicio", pestana: "acciones" };
  let faseAntes = null;
  let instalar = null;
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); instalar = e; });

  // ------------------------------------------------------------------ piezas
  const L = E.L;
  const gtxt = (g, l) => `${E.GENTE_TXT[g]}${g >= 1 && l.quien ? ` (${l.quien})` : ""}`;
  function btn(act, titulo, detalle, opts) {
    const o = opts || {};
    const data = Object.entries(o.data || {}).map(([k, v]) => ` data-${k}="${esc(v)}"`).join("");
    return `<button class="btn ${o.cls || ""}" data-act="${act}"${data}${o.disabled ? " disabled" : ""}><span class="t">${esc(titulo)}</span>${detalle ? `<span class="d">${esc(detalle)}</span>` : ""}</button>`;
  }
  function memTxt(m, l) {
    if (!m) return "";
    const partes = [l.dentro ? (m.da < 2 && m.gente >= 2 && m.pobres ? `${E.GENTE_TXT[m.gente]}, pero más pobres que gente que dé` : E.GENTE_TXT[m.gente] + (m.pobres && m.da >= 2 ? ", con otros pobres pidiendo" : "")) : E.GENTE_TXT[m.gente]];
    if (m.trabajo) partes.push("cogen peones");
    if (m.ronda) partes.push("la ronda");
    return partes.join(" · ");
  }
  const franjaAct = () => E.franja(Math.min(s.t, E.FIN - 1));

  function cabecera(ancho) {
    const d = E.dia(s), m = R.MODOS[s.modo];
    const f = franjaAct();
    const chips = [
      `<div class="chip${s.cuerpo <= 2 || s.llaga ? " alerta" : ""}">${s.llaga ? "Cuerpo · llaga" : "Cuerpo"}<b>${s.cuerpo}/${E.cuerpoMax(s)}</b></div>`,
      `<div class="chip${s.pan === 0 ? " alerta" : ""}">Pan<b>${s.pan}</b></div>`,
      // las tretas: las blancas se guardan, pero con muchas encima la ronda te las quita
      s.conTretas ? `<div class="chip${s.blancas > TR.registro ? " alerta" : ""}">Blancas<b>${s.blancas}</b></div>` : "",
      `<div class="chip${s.conocido ? " alerta" : ""}">Fichado<b>${s.conocido ? "sí" : "no"}</b></div>`,
      `<div class="chip${s.detenciones ? " alerta" : ""}">Detenciones<b>${s.detenciones}/${P.detencionesMax}</b></div>`,
      // hurtar (j0.12): te buscan por tus señas, y lo sabes (te vieron la cara, o te lo han dicho en la ribera)
      s.conHurto && s.buscado && s.buscadoSabe ? `<div class="chip alerta ancha">Te busca la justicia<b>día ${Math.min(HU.buscaDias, s.dia - (s.buscadoDia || s.dia) + 1)} de ${HU.buscaDias}</b></div>` : "",
    ].join("");
    let barra = "";
    if (s.fase === "dia" || s.fase === "resultado") {
      barra = `<div class="dia-barra" aria-hidden="true">${R.FRANJAS.map((fr, i) => {
        const ratos = Array.from({ length: R.RATOS }, (_, k) => {
          const t = i * R.RATOS + k;
          return `<div class="rato ${t < s.t ? "gastado" : t === s.t ? "ahora" : ""}"></div>`;
        }).join("");
        return `<div><div class="fr ${i === f && s.t < E.FIN ? "act" : ""}">${fr.nombre}</div><div class="ratos">${ratos}</div></div>`;
      }).join("")}</div>`;
      barra += `<p class="small muted hora">${s.t >= E.FIN ? "Ya es de noche." : `${R.FRANJAS[f].nombre}, rato ${E.ratoEnFranja(s.t) + 1}/${R.RATOS} · quedan ${E.FIN - s.t} ratos para que cierren las puertas`}</p>`;
    }
    return `<header class="top"><div class="top-in${ancho ? " ancho" : ""}">
      <div class="top-row">
        <div class="top-title">Día ${s.dia} de ${R.DIAS} · ${esc(d.fecha)}<span>${s.conCadena && s.quien && s.quien.id !== "mozo" ? esc(s.quien.nombre) + " · " : ""}${R.CONFIG.pruebas.includes(s.modo) ? `Salamanca, ${s.anio || 1545}` : esc(m.nombre)}${d.fiesta && d.tipo !== "domingo" ? " · " + esc(d.fiesta) : ""}</span></div>
        <div class="estado">${chips}</div>
        <div class="top-btns">${s.fase === "dia" || s.fase === "amanecer" ? `<button class="icon-btn" data-act="recuerdo" aria-label="Lo que recuerdas">Recuerdos</button>` : ""}<button class="icon-btn" data-act="ayuda" aria-label="Cómo se juega">?</button>
        <button class="icon-btn" data-act="menu" aria-label="Menú">⋯</button></div>
      </div>
      ${barra}
    </div></header>`;
  }

  // ------------------------------------------------------------------ mapa
  function mapa(o) {
    const modoB = R.MODOS[s.modo].zona === "barrio";
    const posibles = new Set((o ? o.movs : []).filter((m) => m.ok).map((m) => m.destino));
    const costeDe = {};
    (o ? o.movs : []).filter((m) => m.ok).forEach((m) => (costeDe[m.destino] = m.tipo === "libre" ? "gratis" : m.tipo === "cruce" ? "1 franja" : `${m.coste} ratos`));
    const movil = window.innerWidth < 760;
    const fs = movil ? 12 : 10;
    let g = `<svg viewBox="0 0 360 320" aria-hidden="true" role="img">`;
    // río y puente
    g += `<path d="M0,296 C60,286 120,304 180,294 S300,286 360,296 L360,320 L0,320Z" fill="var(--river)"/>`;
    g += `<path d="M20,306 q12,-4 24,0 t24,0 M250,308 q12,-4 24,0 t24,0" fill="none" stroke="var(--river-line)" stroke-width="1"/>`;
    g += `<text x="300" y="316" font-size="10" fill="var(--river-line)" font-style="italic">Tormes</text>`;
    g += `<rect x="172" y="262" width="16" height="58" fill="var(--g1)" stroke="var(--wall)" stroke-width="1"/>`;
    // barrios (prueba B)
    if (modoB) {
      for (const b of R.BARRIOS) {
        const ls = E.DEL_BARRIO[b.id].map((id) => L[id]);
        const x0 = Math.min(...ls.map((l) => l.x)) - 26, x1 = Math.max(...ls.map((l) => l.x)) + 26;
        const y0 = Math.min(...ls.map((l) => l.y)) - 24, y1 = Math.max(...ls.map((l) => l.y)) + 28;
        const mio = b.id === L[s.lugar].barrio;
        // la ronda vigila todo su barrio: si la ves ahora en él, se pinta el barrio entero
        const vigilado = E.DEL_BARRIO[b.id].some((id) => { const m = s.memoria[id]; return m && m.ronda && E.edad(s, m).nivel === 0; });
        g += `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="16" fill="${vigilado ? "var(--bad-bg)" : "var(--barrio)"}" stroke="${vigilado ? "var(--bad)" : mio ? "var(--accent)" : "var(--line)"}" stroke-width="${mio || vigilado ? 2 : 1}" stroke-dasharray="${mio || vigilado ? "" : "4 3"}"/>`;
        if (vigilado) g += `<text x="${x1 - 8}" y="${y1 - 6}" font-size="9.5" fill="var(--bad)" font-weight="700" text-anchor="end">vigilado</text>`;
        g += `<text x="${x0 + 8}" y="${y0 + 12}" font-size="9.5" fill="var(--muted)" font-weight="700">${esc(b.nombre)}</text>`;
      }
    }
    // muralla
    // (huecos: la Puerta del Río, en 180, y la de San Pablo, en 318)
    g += `<path d="M166,240 L34,236 L16,130 L28,30 L330,20 L346,150 L332,238 L328,238.1 M308,238.4 L194,240" fill="none" stroke="var(--wall)" stroke-width="4" stroke-linejoin="round"/>`;
    // caminos
    for (const [a, b] of R.CAMINOS) {
      const la = L[a], lb = L[b];
      const cruce = la.barrio !== lb.barrio;
      g += `<line x1="${la.x}" y1="${la.y}" x2="${lb.x}" y2="${lb.y}" stroke="var(--muted)" stroke-width="${modoB && !cruce ? 1 : 1.6}" stroke-dasharray="${modoB && !cruce ? "2 3" : ""}" opacity="0.7"/>`;
    }
    // sitios
    const pedidos = {};
    s.pedidoHoy.forEach((p) => (pedidos[p.lugar] = (pedidos[p.lugar] || 0) + 1));
    for (const l of R.LUGARES) {
      const m = s.memoria[l.id], ed = E.edad(s, m);
      const op = [1, 0.55, 0.4, 0.3][ed.nivel];
      const fill = m ? `var(--g${Math.max(0, Math.min(3, l.dentro ? m.da : 0))})` : "var(--surface)";
      const aqui = l.id === s.lugar;
      g += `<g class="nodo" data-mapa="${l.id}">`;
      g += `<circle cx="${l.x}" cy="${l.y}" r="18" fill="transparent"/>`;
      if (aqui) g += `<circle cx="${l.x}" cy="${l.y}" r="16" fill="none" stroke="var(--accent)" stroke-width="3"/>`;
      else if (posibles.has(l.id)) g += `<circle cx="${l.x}" cy="${l.y}" r="15" fill="none" stroke="var(--accent)" stroke-width="1" stroke-dasharray="2 2"/>`;
      g += `<circle cx="${l.x}" cy="${l.y}" r="10" fill="${fill}" fill-opacity="${m ? op : 1}" stroke="var(--wall)" stroke-width="1.2" stroke-dasharray="${m ? "" : "3 2"}"/>`;
      if (m && m.pobres && l.dentro) g += `<circle cx="${l.x - 4}" cy="${l.y + 4}" r="1.6" fill="var(--ink)" opacity="${op}"/><circle cx="${l.x + 1}" cy="${l.y + 5}" r="1.6" fill="var(--ink)" opacity="${op}"/><circle cx="${l.x + 5}" cy="${l.y + 2}" r="1.6" fill="var(--ink)" opacity="${op}"/>`;
      if (m && m.ronda) g += `<path d="M${l.x + 10},${l.y - 20} l7,7 l-7,7 l-7,-7z" fill="var(--bad)" opacity="${op}"/><text x="${l.x + 10}" y="${l.y - 10}" font-size="8" fill="#fff" text-anchor="middle" font-weight="700" opacity="${op}">R</text>`;
      // la presión: los corchetes que vigilan a esta hora (se saben: los pregonaron)
      if (s.conPresion && s.t < E.FIN && E.corcheteEn(s, l.id, E.franja(s.t))) g += `<rect x="${l.x - 21}" y="${l.y - 20}" width="11" height="11" rx="2" fill="var(--bad)"/><text x="${l.x - 15.5}" y="${l.y - 11.5}" font-size="8" fill="#fff" text-anchor="middle" font-weight="700">C</text>`;
      // los cierres: el guarda de la puerta (G) y los diputados (D), a esta hora (se saben: los pregonaron)
      // (25-nov) todo el día, con su hora; relleno cuando es su hora
      const cis = s.conPresion ? E.cierresActivos(s).filter((c) => c.lugar === l.id) : [];
      cis.forEach((c, i) => {
        const ya = s.t < E.FIN && c.f === E.franja(s.t), x0 = l.x - 21 - i * 14, y0 = l.y - 20;
        const letra = c.tipo === "puerta" ? "G" : c.tipo === "estudio" ? "E" : "D";
        const hora = ({ 0: "prima", 1: "tercia", 2: "sexta", 3: "nona", 4: "vísp.", 5: "compl." })[c.f];
        g += `<rect x="${x0}" y="${y0}" width="11" height="11" rx="2" fill="${ya ? "var(--bad)" : "var(--surface)"}" stroke="var(--bad)" stroke-width="1"/><text x="${x0 + 5.5}" y="${y0 + 8.5}" font-size="8" fill="${ya ? "#fff" : "var(--bad)"}" text-anchor="middle" font-weight="700">${letra}</text><text x="${x0 + 5.5}" y="${y0 - 2}" font-size="6" fill="var(--bad)" text-anchor="middle" paint-order="stroke" stroke="var(--surface)" stroke-width="2">${hora}</text>`;
      });
      if (pedidos[l.id]) g += `<ellipse cx="${l.x - 13}" cy="${l.y - 12}" rx="6" ry="3.6" fill="none" stroke="var(--bad)" stroke-width="1.2"/><circle cx="${l.x - 13}" cy="${l.y - 12}" r="1.6" fill="var(--bad)"/>`;
      if (aqui) g += `<circle cx="${l.x}" cy="${l.y}" r="3.5" fill="var(--accent)"/>`;
      g += `<text x="${l.x}" y="${l.y + 25}" font-size="${fs}" text-anchor="middle" fill="var(--ink)" font-weight="${aqui ? 700 : 400}" paint-order="stroke" stroke="var(--surface)" stroke-width="3">${esc(l.corto)}</text>`;
      if (costeDe[l.id] && !aqui) g += `<text x="${l.x}" y="${l.y + 25 + fs}" font-size="${fs - 2}" text-anchor="middle" fill="var(--accent)" font-weight="700" paint-order="stroke" stroke="var(--surface)" stroke-width="3">${costeDe[l.id]}</text>`;
      g += `</g>`;
    }
    g += `</svg>`;
    const ley = `<div class="leyenda" aria-hidden="true"><span><i style="background:var(--g3)"></i>mucha gente</span><span><i style="background:var(--g2)"></i>poca</span><span><i style="background:var(--g1)"></i>nadie que dé</span><span><i style="border-style:dashed"></i>sin ver</span><span style="color:var(--bad)">◆ ronda</span>${s.conPresion ? `<span style="color:var(--bad)">■ ${s.conPresion && s.presion && s.presion.cierres ? "G guarda · D diputados · E Estudio, con su hora (relleno, si es ahora)" : "corchete (a esta hora)"}</span>` : ""}<span style="color:var(--bad)">◉ te vieron pedir hoy</span><span>••• otros pobres pidiendo</span><span>Lo que no ves ahora sale más claro: es de cuando lo viste y puede haber cambiado.</span><span><b>Toca un sitio con borde discontinuo para ir.</b></span></div>`;
    return `<div class="mapa">${g}${ley}</div>`;
  }

  // las pruebas que se ofrecen: las de CONFIG y, si la dirección lo pide (?prueba=B), esa también
  function pruebasVisibles() {
    const extra = new URLSearchParams(location.search).get("prueba");
    const v = R.CONFIG.pruebas.slice();
    if (extra && R.MODOS[extra] && !v.includes(extra)) v.push(extra);
    return v;
  }

  // ------------------------------------------------------------------ pantallas
  function pantallaInicio() {
    const nombre = load(LS.nombre, "");
    const enCurso = s && s.fase !== "fin";
    const hist = load(LS.historial, []);
    let h = `<div class="wrap">
      <h1>Liber Vagatorum</h1>
      <p class="muted">El juguete · versión ${esc(R.version)}</p>
      <p>Una prueba mínima del juego: un mendigo, el hambre y la ronda. Y, si los activas, los tuyos.</p>
      <p>Al acabar, contesta las preguntas y manda el informe. Cada partida sirve, aunque mueras el primer día.</p>
      <label class="campo" for="nombre">Tu nombre (para el informe)</label>
      <input type="text" id="nombre" value="${esc(nombre)}" autocomplete="name">
      <div class="btns">
        ${enCurso ? btn("continuar", "Seguir la partida en curso", `${R.MODOS[s.modo].nombre} · ${s.conCadena ? `${s.anio} · ` : ""}día ${s.dia}${s.conLlaga ? " · con llaga" : ""}${s.conCadena ? " · varios veranos" : s.conTuyos ? " · con los tuyos" : ""}${s.conHurto ? " · con hurtar" : ""}${s.conTretas ? " · con tretas" : ""}${s.conPresion ? " · con presión" : ""}`, { cls: "primary" }) : ""}
        ${load(LS.llaga, false) ? btn("llagaOnOff", "Llaga activada", "La tendrán las partidas que empieces. Toca para quitarla.", { cls: "activo" }) : btn("llagaOnOff", "Activar llaga", "Prueba nueva: fingir. Mejor si ya has jugado sin ella.")}
        ${load(LS.cadena, false) ? "" : load(LS.tuyos, false) ? btn("tuyosOnOff", "Con los tuyos", "Las partidas que empieces los tendrán. Toca para quitarlos.", { cls: "activo" }) : btn("tuyosOnOff", "Jugar con los tuyos", "Prueba nueva: dos que bajaron contigo. Mejor si ya has jugado sin ellos.")}
        ${load(LS.cadena, false) ? btn("cadenaOnOff", "Varios veranos", "1545, 1553 y 1557, con los tuyos. Toca para jugar uno solo.", { cls: "activo" }) : btn("cadenaOnOff", "Jugar varios veranos", "Prueba nueva: 1545, 1553 y 1557, con los tuyos. Mejor si ya has jugado con ellos.")}
        ${load(LS.hurto, false) ? btn("hurtoOnOff", "Hurtar activado", "Lo tendrán las partidas que empieces, solo o con lo demás. Toca para quitarlo.", { cls: "activo" }) : btn("hurtoOnOff", "Activar hurtar", "Prueba nueva: coger pan de un puesto, y la justicia. Vale solo o con lo demás.")}
        ${!P.tretas ? "" : load(LS.tretas, false) ? btn("tretasOnOff", "Tretas activadas", "Las tendrán las partidas que empieces, solas o con lo demás. Toca para quitarlas.", { cls: "activo" }) : btn("tretasOnOff", "Activar tretas", "Prueba nueva: maneras de pedir que se aprenden, cuestan y se queman, y las blancas. Trae la llaga.")}
        ${!P.presion ? "" : load(LS.presion, false) ? btn("presionOnOff", "Presión activada", "La ciudad se endurece en las partidas que empieces. Toca para quitarla.", { cls: "activo" }) : btn("presionOnOff", "Activar presión", (P.presion.modo === "cierres" ? "Prueba nueva: un guarda en la puerta por la que más sales y diputados donde más te dan. Mejor con las tretas." : "Prueba nueva: el corregidor pone corchetes donde más quejas hay y en tu puerta. Mejor con las tretas."))}
        ${pruebasVisibles().map((id) => btn("empezar", pruebasVisibles().length > 1 ? `Empezar la ${R.MODOS[id].nombre.toLowerCase()}` : "Empezar una partida", pruebasVisibles().length > 1 ? R.MODOS[id].resumen : "", { data: { id }, cls: enCurso ? "" : "primary" })).join("")}
        ${btn("ayuda", "Cómo se juega", "")}
      </div>`;
    if (hist.length) {
      h += `<div class="panel"><h3>Partidas acabadas en este móvil</h3><div class="btns">`;
      hist.slice().reverse().forEach((x, i) => {
        const idx = hist.length - 1 - i;
        h += `<div><p class="small" style="margin:6px 0 2px">${esc(x.fecha.slice(0, 16).replace("T", " "))} · ${esc(x.modo)} · ${esc(x.final)}</p>
          <div class="fila-btn">${btn("hDescargar", "Descargar informe", "", { cls: "secundario", data: { i: idx } })}${navigator.share ? btn("hCompartir", "Compartir", "", { cls: "secundario", data: { i: idx } }) : btn("hCopiar", "Copiar", "", { cls: "secundario", data: { i: idx } })}</div></div>`;
      });
      h += `</div></div>`;
    }
    h += `</div>`;
    return h;
  }

  // varios veranos (j0.11): lo que sabes al bajar otra vez a Salamanca. Lo cuenta el mundo: los años, el pregón, el pan.
  const mayus = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const ANIOS = (n) => ["cero", "un", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez"][n] || String(n);
  const PREGON = {
    // j0.13: el verano de las galeras es 1553. La pragmática se pregonó en la Corte en diciembre de 1552; que se pregonara
    // en Salamanca ese invierno es inferido. Con la vergüenza y a la primera, como dice el impreso.
    1553: "En la ribera cuentan que este invierno pregonaron en la plaza una pragmática del rey: al vagabundo sano de más de veinte años ya no lo azotan. La primera vez que lo prenden, a la vergüenza y cuatro años de galeras.",
    // con hurtar (j0.12): la pragmática nombra también a los ladrones, y a las mujeres las deja fuera de las galeras
    "1553h": "En la ribera cuentan que este invierno pregonaron en la plaza una pragmática del rey: al vagabundo sano de más de veinte años ya no lo azotan. La primera vez que lo prenden, a la vergüenza y cuatro años de galeras. Y al ladrón, lo mismo desde el primer hurto. A las mujeres las deja fuera de las galeras, para castigarlas conforme a las leyes: para ellas sigue el verdugo.",
    1557: "El año pasado la cosecha fue mala y el pan está carísimo: en la ciudad la gente da poco desde el primer día. En la ribera cuentan que este invierno se llevaron a galeras a varios mozos.",
  };
  function introVerano() {
    const q = s.quien || {}, el = q.el !== false;
    const antes = R.VERANOS[s.verano - 1];
    const p = [`Junio de ${s.anio}. Han pasado ${ANIOS(s.anio - antes.anio)} años. Otra vez se ha acabado el pan en La Armuña antes de la siega, y otra vez bajas a Salamanca. Duermes en la ribera, fuera de la muralla.`];
    if (q.antes && q.desde === antes.anio) {
      const lo = q.antesEl ? "lo" : "la";
      const aQ = q.antes.startsWith("el ") ? "Al " + q.antes.slice(3) : "A " + q.antes;
      const que = { galeras: `${aQ} se ${lo} llevaron a galeras`, desterrado: `${aQ} ${lo} desterraron de la ciudad` }[q.antesFin] || `${mayus(q.antes)} murió`;
      p.push(`Eres ${q.nombre}. ${que} en junio de ${antes.anio}.`);
    }
    const vivos = E.tuyosVivos(s).map((t) => t.nombre);
    p.push(vivos.length ? `Contigo ${vivos.length > 1 ? "bajan" : "baja"} ${vivos.join(" y ")}.` : `Bajas ${el ? "solo" : "sola"}.`);
    const pregon = (s.conHurto && PREGON[s.anio + "h"]) || PREGON[s.anio];
    if (pregon) p.push(pregon);
    if (s.conTretas && (s.pregonInvierno || []).length) p.push(`Y cuentan que en la plaza se pregonó que se prenda a los que piden ${s.pregonInvierno.map((id) => E.TT[id].pregon).join(", a los que piden ")}.`);
    return p.map((x) => `<p>${esc(x)}</p>`).join("") + `<p><b>Aguanta diez días.</b> El 11 de junio empieza la siega${el ? ", y en la siega hay trabajo para quien pueda con la hoz" : ", y en la siega se puede espigar detrás de los segadores"}.</p>`;
  }
  const TIT = (tipo) => ({ siega: "Te cogen para la siega", aguanta: "Aguantas, pero no te cogen", espiga: "Espigas en la siega", hambre: "Mueres de hambre", muerto: "Mueres",
    desterrado: s && E.esHombre(s) ? "Desterrado" : "Desterrada", galeras: "A galeras", ahorcado: "La horca", abandona: "Partida abandonada" }[tipo] || "Fin");
  function panelNoche(mal) {
    if (!s.noche) return "";
    return `<div class="panel${mal || s.noche.detenido ? " res mal" : ""}"><h3>La noche</h3>${s.noche.lineas.map((x) => `<p>${esc(x)}</p>`).join("")}<p>Cuerpo: ${s.noche.antes} → <b>${s.noche.despues}</b>.</p></div>`;
  }
  // se acaba tu personaje y sigue uno de los tuyos
  function pantallaRelevo() {
    const r = s.relevo;
    let h = cabecera() + `<div class="wrap"><h2>Noche del día ${s.dia}</h2>`;
    h += panelNoche(true);
    h += `<div class="panel res mal"><h2>${esc(TIT(r.tipo))}</h2><p>${esc(r.texto)}</p></div>`;
    if (P.cadena && P.cadena.relevo === "juega" && s.dia < R.DIAS) h += `<p>Lo que queda de verano lo juegas con quien elijas, desde mañana: con su cuerpo, su pan y sus detenciones.</p>`;
    h += `<div class="btns">`;
    for (const id of r.candidatos) {
      const tu = s.tuyos.find((t) => t.id === id);
      h += btn("heredero", `Seguir como ${tu.nombre}`, `cuerpo ${tu.cuerpo}/${P.cuerpoMax} · ${tu.pan} ${tu.pan === 1 ? "pedazo" : "pedazos"} · detenciones ${tu.detenciones}/${P.detencionesMax}`, { cls: r.candidatos.length > 1 ? "" : "primary", data: { id } });
    }
    return h + `</div></div>`;
  }
  // la siega y el invierno, hasta el verano siguiente
  function pantallaInvierno() {
    const iv = s.invierno, el = E.esHombre(s);
    let h = cabecera() + `<div class="wrap"><h2>La siega de ${iv.anio}</h2>`;
    if (!iv.relevo) h += panelNoche(false);
    h += `<div class="panel">${iv.lineas.map((x) => `<p>${esc(x)}</p>`).join("")}</div>`;
    const como = { hoz: "Con el jornal de la siega pasas el invierno: llegarás a junio con fuerzas y con algo de pan guardado.",
      espiga: "Con lo que espigaste vas tirando el invierno: llegarás a junio con un poco de pan.",
      nada: `Sin siega, el invierno se hace largo: llegarás a junio ${el ? "flaco" : "flaca"} y sin pan.` }[s.siega.yo];
    const vivos = E.tuyosVivos(s).length;
    h += `<div class="panel"><p>Después de la siega ${vivos ? "volvéis" : "vuelves"} a La Armuña. ${esc(como)}</p><p>Pasan ${ANIOS(iv.siguiente - iv.anio)} años.</p></div>`;
    return h + `<div class="btns">${btn("siguienteVerano", `Bajar a Salamanca en junio de ${iv.siguiente}`, "", { cls: "primary" })}</div></div>`;
  }

  // dónde va la ronda el día del Corpus, franja a franja (25-nov: que el aviso lo diga entero)
  function rondaCorpus() {
    const c = R.RONDA.circuitoCorpus || [], fr = (f) => R.FRANJAS[f].nombre.toLowerCase(), partes = [];
    for (let f = 0; f < c.length - 1; f++) {
      if (!c[f]) continue;
      let g = f; while (g + 1 < c.length - 1 && c[g + 1] === c[f]) g++;
      const fs = []; for (let k = f; k <= g; k++) fs.push(fr(k));
      const n = L[c[f]].nombre, art = /^(Plaza|Rúa|Catedral|Puerta|Iglesia|Calle)/.test(n) ? "la " : /^Escuelas/.test(n) ? "las " : "";
      partes.push(`a ${fs.length > 1 ? fs.slice(0, -1).join(", a ") + " y a " + fs[fs.length - 1] : fs[0]}, en ${art}${n}`);
      f = g;
    }
    return partes.join("; ") + "; al anochecer, a cerrar su puerta";
  }
  function pantallaAmanecer() {
    const d = E.dia(s);
    let h = cabecera() + `<div class="wrap">`;
    h += `<h2>${esc(d.fecha[0].toUpperCase() + d.fecha.slice(1))}</h2>`;
    if (s.dia === 1 && !s.noche && !s.verano) {
      h += `<p>Eres un mozo de La Armuña. Has bajado a Salamanca porque en tu aldea no queda pan hasta la siega. Duermes en la ribera del Tormes, fuera de la muralla.</p>
        ${s.conTuyos ? `<p>No has bajado solo: contigo vinieron Pedro y Catalina, de tu misma aldea. Duermen en la ribera, como tú.</p>` : ""}
        <p>Desde la orden de pobres del año pasado, en la ciudad está prohibido pedir. Pero el pan está dentro, y no hay otra manera de comer.</p>
        <p><b>Aguanta diez días.</b> El 11 de junio empieza la siega, y en la siega hay trabajo para quien pueda con la hoz.</p>`;
    } else if (s.dia === 1 && !s.noche) h += introVerano();
    if (s.noche) {
      // una detención de noche tiene que verse: es fácil no enterarse
      h += `<div class="panel${s.noche.detenido ? " res mal" : ""}"><h3>${s.noche.detenido ? (E.esHombre(s) ? "La noche: detenido" : "La noche: detenida") : "La noche"}</h3>${s.noche.lineas.map((x) => `<p>${esc(x)}</p>`).join("")}<p>Cuerpo: ${s.noche.antes} → <b>${s.noche.despues}</b>.</p></div>`;
    }
    const notas = [];
    // (25-nov) has caído y sigues el mismo verano como uno de los tuyos
    const rh = s.relevoHoy;
    if (rh && rh.dia === s.dia && rh.anio === s.anio) { const aQ = rh.antes.startsWith("el ") ? "Al " + rh.antes.slice(3) : "A " + rh.antes; notas.push(`Desde hoy eres ${rh.nombre}. ${rh.tipo === "galeras" ? `${aQ} se lo llevaron a galeras` : rh.tipo === "desterrado" ? `${aQ} ${rh.antesEl ? "lo" : "la"} echaron de la ciudad` : `${rh.antes.charAt(0).toUpperCase() + rh.antes.slice(1)} murió anoche`}; lo que queda de verano es tuyo.`); }
    if (d.tipo === "domingo") notas.push(`Es domingo${d.fiesta && d.fiesta !== "Domingo" ? " de " + d.fiesta : ""}: no hay obra. Las iglesias se llenan a prima y a tercia; la plaza está tranquila.`);
    if (d.tipo === "corpus") notas.push(`Es Corpus Christi: hay procesión y la ronda va con ella todo el día: ${rondaCorpus()}. No hay obra.`);
    if (E.mercado(s)) notas.push("Es jueves, día de mercado: la plaza está llena de puestos hasta nona.");
    if (s.dia === E.escasezDesde(s) && s.dia > 1) notas.push("El pan ha subido en la plaza. Desde hoy, la gente da menos.");
    // las tretas: lo que la autoridad catalogó ayer se pregona hoy
    if (s.conTretas) for (const x of (s.pregon || []).filter((p) => p.anio === s.anio && p.dia === s.dia - 1)) notas.push(`Al amanecer pregonan en la plaza: la orden manda prender a los que piden ${E.TT[x.id].pregon}.`);
    if (s.conTretas && s.cita && s.cita.dia === s.dia) notas.push(`Quedaste con ${(s.tuyos.find((x) => x.id === s.cita.id) || {}).nombre} ${E.citaTxt(s.cita)}.`);
    // la presión: los corchetes nuevos de hoy (se sabe por la ciudad)
    if (s.conPresion && s.presion.hoy) {
      const fr = (f) => R.FRANJAS[f].nombre.toLowerCase();
      for (const c of (s.presion.hoy.nuevos || []).filter((x) => !x.tipo)) notas.push(`Por la ciudad se dice que el corregidor ha puesto un corchete en ${L[c.lugar].nombre}, a ${fr(c.f)}: allí se quejaban mucho de los pobres.`);
      const QUIEN = { puerta: (c) => `un guarda en ${L[c.lugar].nombre}, a ${fr(c.f)}: no deja pasar a los pobres, ni entrar ni salir`, parroquia: (c) => `a los diputados de la parroquia en ${L[c.lugar].nombre}, a ${fr(c.f)}: andan escribiendo pobres y piden la cédula`, estudio: (c) => `a los alguaciles del Estudio en ${L[c.lugar].nombre}, a ${fr(c.f)}: echan a los que piden sin ser estudiantes` };
      for (const c of s.presion.hoy.nuevos || []) if (c.tipo) notas.push(`Por la ciudad se dice que el corregidor ha puesto ${QUIEN[c.tipo](c)}. ${E.llaveTxt(s, c.tipo)}`);
      for (const { c, antes } of s.presion.hoy.mueve || []) notas.push(c.tipo === "estudio" ? `Los alguaciles del Estudio ya no andan por ${L[antes.lugar].nombre} a ${fr(antes.f)}: desde hoy, a ${fr(c.f)}.` : c.tipo === "puerta" ? `El guarda ya no está en ${L[antes.lugar].nombre} a ${fr(antes.f)}: desde hoy está en ${L[c.lugar].nombre}, a ${fr(c.f)}. «Por ahí salen los pordioseros», le han dicho.` : `Los diputados ya no andan por ${L[antes.lugar].nombre} a ${fr(antes.f)}: desde hoy, por ${L[c.lugar].nombre}, a ${fr(c.f)}. «Ahí es donde les dan», les han dicho.`);
      const pu = s.presion.hoy.puerta, q = s.presion.hoy.quita;
      if (pu) notas.push(`${q ? `Han quitado el corchete de ${L[q.lugar].nombre}. ` : ""}Desde hoy vigila un corchete en ${L[pu.lugar].nombre} a ${fr(pu.f)}: «Ese mozo pasa por aquí todos los días», le han dicho.`);
    }
    if (s.yaNoBuscan) notas.push("Han pasado tres días de aquello. En la plaza ya han dado otras señas: por las tuyas no pregunta nadie.");
    if (s.lugar === "puerta" && s.cronica.some((c) => c.dia === s.dia - 1 && c.anio === s.anio && c.tipo === "prendido")) notas.push("Después, te sueltan en la Puerta del Río.");
    else if (s.lugar === "puerta" && s.cronica.some((c) => c.dia === s.dia - 1 && c.anio === s.anio && c.tipo === "detenido")) notas.push("Te sueltan al amanecer en la Puerta del Río.");
    else if ((s.porDia[s.porDia.length - 1] || {}).duerme === "posada") notas.push("El mesonero te echó antes del alba por la Puerta del Río. Esperas en el puente a que abran.");
    else if (L[s.lugar].dentro) notas.push(`Te despiertas en un portal de ${L[s.lugar].nombre}.`);
    else notas.push("Te despiertas en la ribera.");
    h += `<div class="panel">${notas.map((x) => `<p>${esc(x)}</p>`).join("")}</div>`;
    h += `<div class="btns">${btn("empezarDia", "Empezar el día", "", { cls: "primary" })}</div></div>`;
    return h;
  }

  function panelAqui(o) {
    const l = L[s.lugar], f = franjaAct();
    let h = `<div class="panel"><h2>${esc(l.nombre)}</h2><p class="small muted">${esc(E.BARRIO[l.barrio].nombre)}${l.dentro ? "" : " · fuera de la muralla"}</p><p class="small">${esc(E.descLugar(s, s.lugar))}</p>`;
    if (s.t < E.FIN) {
      const zona = E.lugaresZona(s, E.zonaDe(s, s.lugar));
      const r = E.rondaEnTuZona(s);
      h += `<h3>Lo que ves ahora</h3><ul class="vivo">`;
      for (const id of zona) {
        const e = E.estado(s, id, s.dia, f), li = L[id];
        const partes = [gtxt(e.gente, li)];
        if (e.pobres) partes.push("otros pobres pidiendo");
        if (e.trabajo) partes.push("las obras cogen peones");
        if (r === id) partes.push(`<span class="ronda-txt">la ronda</span>`);
        if (s.conPresion && E.corcheteEn(s, id, f)) partes.push(`<span class="ronda-txt">un corchete vigilando</span>`);
        const ci = s.conPresion && E.cierreEn(s, id, f);
        if (ci) partes.push(`<span class="ronda-txt">${ci.tipo === "puerta" ? "un guarda en la puerta" : ci.tipo === "estudio" ? "los alguaciles del Estudio" : "los diputados de la parroquia"}</span>`);
        h += `<li>${zona.length > 1 ? `<b>${esc(li.corto)}${id === s.lugar ? " (aquí)" : ""}:</b> ` : ""}${partes.map((p) => (p.startsWith("<span") ? p : esc(p))).join(" · ")}</li>`;
      }
      h += `</ul>`;
      if (!r) h += `<p class="small">No ves a la ronda${zona.length > 1 ? " en el barrio" : " aquí"}.</p>`;
      else if (zona.length > 1) h += `<p class="small ronda-txt">La ronda está en ${esc(L[r].nombre)} y vigila todo el barrio.</p>`;
      const vistos = s.pedidoHoy.filter((p) => p.lugar === s.lugar);
      if (vistos.length) h += `<p class="small ronda-txt">Hoy te han visto pedir aquí (${vistos.map((p) => R.FRANJAS[p.f].nombre.toLowerCase()).join(", ")}).</p>`;
      for (const x of E.tuyosEn(s, s.lugar)) h += `<p class="small">${esc(x.nombre)} ${x.pide ? "está pidiendo aquí" : "anda por aquí"}.</p>`;
      if (E.hayQuejas(s, s.lugar)) h += `<p class="small ronda-txt">Un vecino rezonga: «Otra vez pordioseros por aquí».</p>`;
    }
    return h + `</div>`;
  }

  // lo que se sabe antes de actuar: para leer, sin botones
  function panelAcciones(o) {
    let h = `<div class="panel"><h3>Antes de actuar</h3>`;
    const pd = o.acc.find((a) => a.id === "pedir");
    const lin = pd.ok ? E.previsionPedir(s) : [`Pedir: ${pd.porque}.`];
    const tr = o.acc.find((a) => a.id === "trabajo");
    if (tr) lin.push(tr.ok ? `Obras: si te cogen, cargas piedra hasta el final de nona por ${P.trabajo.paga} pedazos de pan. Preguntar cuesta 1 rato.` : `Obras: ${tr.porque}.`);
    const hu = o.acc.find((a) => a.id === "hurtar");
    if (hu) lin.push(hu.ok ? `Hurtar: una hogaza de un puesto, ${HU.gana} pedazos, ${HU.ratos} ratos. Con poca gente hay más ojos sobre ti, pero si gritan puedes correr; con mucha te ven menos, pero si te ven hay manos para sujetarte.` : `Hurtar: ${hu.porque}.`);
    if (s.conTretas) for (const id of s.mazo) lin.push(...E.previsionTreta(s, id));
    lin.push("Esperar: quieto, la ronda no te para; si llega, la verás.");
    lin.push(L[s.lugar].dentro ? "Si acabas el día aquí, dormirás en un portal, dentro de la muralla." : s.lugar === "ribera" ? "Si acabas el día aquí, dormirás al raso en la ribera." : `${s.lugar === "puente" ? "En el puente" : "Aquí"} no se puede dormir: si acabas el día aquí, bajarás a la ribera.`);
    if (s.conTretas && s.mazo.includes("vergonzante") && !L[s.lugar].dentro) lin.push("En la ribera te roban la ropa buena: no duermas con ella fuera de la muralla.");
    if (s.conTretas && TR.posada && TR.posada.en.includes(s.lugar)) lin.push(`Aquí hay un mesón: si acabas el día aquí, por ${TR.posada.blancas} blancas duermes en el pajar y la ronda de noche no entra.`);
    return h + `<ul class="prev">${lin.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>`;
  }
  function barraAcciones(o) {
    const pd = o.acc.find((a) => a.id === "pedir");
    const e = s.t < E.FIN ? E.estado(s, s.lugar, s.dia, E.franja(s.t)) : null;
    const r = E.rondaEnTuZona(s) || (s.conPresion && s.t < E.FIN && E.corcheteEn(s, s.lugar, E.franja(s.t)) ? s.lugar : null);
    const tr = o.acc.find((a) => a.id === "trabajo");
    let h = `<div class="barra-acc">`;
    // el trabajo solo aparece aquí cuando se puede pedir; por qué no se puede está en «Antes de actuar»
    if (tr && tr.ok) h += btn("trabajo", "Pedir trabajo en las obras", "1 rato · si te cogen, hasta nona", { cls: "accion" });
    h += btn("pedir", "Pedir aquí", pd.ok ? `1 franja · ${e.da >= 3 ? "mucha gente" : "poca gente"}${r ? " · ¡ronda!" : ""}` : pd.porque, { disabled: !pd.ok, cls: pd.ok ? (r ? "riesgo" : "accion") : "" });
    // hurtar (j0.12): solo aparece cuando hay qué coger; por qué no, en «Antes de actuar»
    const hu = o.acc.find((a) => a.id === "hurtar");
    if (hu && hu.ok) h += btn("hurtar", "Hurtar una hogaza", `${HU.ratos} ratos · ${e.gente >= 3 ? "mucha gente" : "poca gente"}${r ? " · ¡ronda!" : ""}`, { cls: r ? "riesgo" : "" });
    // las tretas: solo las que se pueden usar aquí y ahora; por qué no las otras, en «Antes de actuar»
    for (const a of o.acc.filter((x) => x.id === "treta" && x.ok)) {
      const t = E.TT[a.treta];
      const tit = a.misa ? "Leer tu carta en misa" : t.cita ? `${t.boton} con ${esc((s.tuyos.find((x) => x.id === s.cita.id) || {}).nombre || "")}` : t.boton;
      h += btn("pedirCon", tit, `${a.coste / R.RATOS === 1 ? "1 franja" : a.coste / R.RATOS + " franjas"}${E.catalogada(s, a.treta) ? " · ya la conocen" : ""}${r ? " · ¡ronda!" : ""}`, { cls: r ? "riesgo" : "accion", data: { t: a.treta } });
    }
    if (s.t < E.FIN) {
      const f = E.franja(s.t), es = o.acc.find((a) => a.id === "esperar");
      h += btn("esperar", f + 1 < R.FRANJAS.length ? `Esperar a ${R.FRANJAS[f + 1].nombre.toLowerCase()}` : "Esperar a la noche", `${es.coste} ${es.coste === 1 ? "rato" : "ratos"}`);
    }
    const posadaAqui = s.conTretas && TR.posada && TR.posada.en.includes(s.lugar);
    h += btn("acabar", "Acabar el día", posadaAqui ? (s.blancas >= TR.posada.blancas ? `aquí hay mesón: ${TR.posada.blancas} blancas, sin ronda de noche` : "en un portal (el mesón cuesta blancas)") : L[s.lugar].dentro ? "en un portal: ronda de noche" : "dormir en la ribera");
    return h + `</div>`;
  }

  // las tretas: las que llevas, lo que se vende aquí y el pan
  function panelTretas() {
    let h = `<div class="panel"><h3>Tus tretas</h3>`;
    if (!s.mazo.length && !s.llaga) h += `<p class="small">No sabes ninguna. De noche, en la ribera, siempre hay alguien que enseña una.</p>`;
    const lis = s.mazo.map((id) => {
      const t = E.TT[id], partes = [];
      if (t.usos) partes.push(s.usos[id] > 0 ? `${s.usos[id]} ${s.usos[id] === 1 ? "pliego" : "pliegos"}` : "sin pliegos");
      if (s.puesta === id) partes.push(`llevas puest${t.puesta.nombre === "la ropa buena" ? "a" : "as"} ${t.puesta.nombre}`);
      if (E.catalogada(s, id)) partes.push(`<span class="ronda-txt">la conocen</span>`);
      if (t.cita && s.cita && s.cita.dia === s.dia) partes.push(`quedasteis ${esc(E.citaTxt(s.cita))}`);
      return `<li><b>${esc(t.nombre)}</b>${partes.length ? " · " + partes.map((p) => (p.startsWith("<span") ? p : esc(p))).join(" · ") : ""}</li>`;
    });
    if (s.llaga) lis.push(`<li><b>la llaga</b> · en la pierna, para siempre</li>`);
    if (lis.length) h += `<ul class="ciudad">${lis.join("")}</ul><p class="small muted">Llevas ${s.mazo.length} de ${TR.mazo}${s.llaga ? " (la llaga no cuenta)" : ""}.</p>`;
    const bs = [];
    if (E.puedeQuitar(s)) bs.push(btn("quitar", E.TT[s.puesta].puesta.quitar, `${TR.ratos} rato · andarás a paso normal`));
    for (const id of s.mazo) if (E.puedePoner(s, id)) bs.push(btn("poner", `Ponerte ${E.TT[id].puesta.nombre}`, `${TR.ratos} rato${E.TT[id].puesta.paso ? " · andarás más despacio" : ""}`, { data: { t: id } }));
    // lo que se vende aquí
    for (const x of E.tiendaAqui(s)) {
      h += `<p class="small">${esc(x.dice)}</p>`;
      const que = x.rellena ? "pliegos" : x.nombre;
      // en blancas y, si el que vende lo acepta, en pan
      const formas = [["blancas", `${x.blancas} blancas`, x.okBl]].concat(x.pan ? [["pan", `${x.pan} ${x.pan === 1 ? "pedazo" : "pedazos"} de pan`, x.okPan]] : []);
      if (!x.ok) bs.push(btn("comprar", `Comprar ${que} (${formas.map((f) => f[1]).join(" o ")})`, x.porque, { disabled: true }));
      else for (const [m, precio, ok] of formas) {
        if (!ok) continue;
        const tit = `Comprar ${que} (${precio})`;
        if (!x.lleno) bs.push(btn("comprar", tit, `${TR.ratos} rato`, { data: { t: x.id, m } }));
        else for (const id of s.mazo) bs.push(btn("comprar", `${tit} y dejar ${E.TT[id].nombre}`, `llevas ya ${TR.mazo}`, { data: { t: x.id, o: id, m } }));
      }
    }
    const mp = E.mercadoPan(s);
    if (mp.compra) bs.push(btn("comprarPan", "Comprar un pedazo de pan", mp.compra.ok ? `${mp.compra.precio} blancas · ${TR.ratos} rato` : mp.compra.porque, { disabled: !mp.compra.ok }));
    if (mp.venta) bs.push(btn("venderPan", "Vender un pedazo de pan a la ventera", mp.venta.ok ? `${mp.venta.precio} ${mp.venta.precio === 1 ? "blanca" : "blancas"} · ${TR.ratos} rato` : mp.venta.porque, { disabled: !mp.venta.ok }));
    if (bs.length) h += `<div class="btns">${bs.join("")}</div>`;
    if (s.mazo.length) h += `<details class="small"><summary>Dejar una treta</summary><div class="btns">${s.mazo.map((id) => btn("olvidar", `Dejar ${E.TT[id].nombre}`, "", { cls: "secundario", data: { t: id } })).join("")}</div></details>`;
    return h + `</div>`;
  }

  function panelMover(o) {
    const modoB = R.MODOS[s.modo].zona === "barrio";
    let h = `<div class="panel"><h3>Adónde vas</h3><div class="btns">`;
    for (const mv of o.movs) {
      const l = L[mv.destino], m = s.memoria[mv.destino];
      const visto = m ? `visto ${E.edad(s, m).txt}: ${memTxt(m, l)}` : "sin ver";
      if (mv.tipo === "libre") h += btn("mover", `Ir a ${l.nombre}`, `Mismo barrio, sin gastar tiempo.`, { data: { id: mv.destino } });
      else if (mv.tipo === "cruce") h += btn("mover", `Cruzar a ${E.BARRIO[mv.barrio].nombre}`, mv.ok ? `1 franja. Llegas a ${l.nombre}. ${E.BARRIO[mv.barrio].dentro ? "" : "Fuera de la muralla."}` : mv.porque, { data: { id: mv.destino }, disabled: !mv.ok });
      else h += btn("mover", `Ir a ${l.nombre}`, mv.ok ? `${mv.coste} ratos · ${visto}` : mv.porque, { data: { id: mv.destino }, disabled: !mv.ok });
    }
    h += `</div>${modoB ? `<p class="small muted">Lo que hay en los otros barrios solo lo sabes de cuando estuviste.</p>` : ""}</div>`;
    return h;
  }

  function panelCiudad() {
    let h = `<div class="panel"><h3>La ciudad: lo que sabes</h3><ul class="ciudad">`;
    const zona = s.t < E.FIN ? new Set(E.lugaresZona(s, E.zonaDe(s, s.lugar))) : new Set();
    for (const b of R.BARRIOS) {
      h += `<li class="barrio">${esc(b.nombre)}${b.dentro ? "" : " (fuera de la muralla)"}</li>`;
      for (const id of E.DEL_BARRIO[b.id]) {
        const l = L[id], m = s.memoria[id], ed = E.edad(s, m);
        const ped = s.pedidoHoy.filter((p) => p.lugar === id).length;
        const txt = zona.has(id) ? `${memTxt(m, l)} · lo ves ahora` : m ? `${memTxt(m, l)} · visto ${ed.txt}` : "sin ver";
        h += `<li class="${ed.nivel >= 2 && !zona.has(id) ? "viejo" : ""}"><b>${esc(l.corto)}</b>${id === s.lugar ? " (estás aquí)" : ""}: ${esc(txt)}${ped ? ` · <span class="ronda-txt">hoy te vieron pedir</span>` : ""}</li>`;
      }
    }
    return h + `</ul></div>`;
  }

  // En el móvil, todo en una columna. En pantalla mediana, el mapa a la izquierda y a la derecha una pestaña
  // («Qué haces» o «La ciudad»). En pantalla ancha, tres columnas: mapa, qué haces y la ciudad.
  function pantallaDia() {
    const o = E.opciones(s);
    const p = ui.pestana === "ciudad" ? "ciudad" : "acciones";
    let h = cabecera(true) + `<div class="juego pestana-${p}">`;
    h += `<div class="col-mapa">${s.aviso ? `<p class="aviso ${s.aviso.tono || ""}">${esc(s.aviso.texto)}</p>` : ""}${mapa(o)}<div class="barra-mapa">${barraAcciones(o)}</div></div>`;
    h += `<nav class="pestanas" aria-label="Paneles">
      <button class="pestana${p === "acciones" ? " act" : ""}" data-act="pestana" data-id="acciones">Aquí</button>
      <button class="pestana${p === "ciudad" ? " act" : ""}" data-act="pestana" data-id="ciudad">La ciudad</button></nav>`;
    // «Adónde vas» va con «Qué haces» en el móvil y con las pestañas; en pantalla ancha, junto a «La ciudad»
    // las acciones: bajo el mapa (fijas abajo en el móvil) o, en pantalla ancha, arriba de la columna central
    h += `<div class="pn pn-acciones"><div class="barra-col">${barraAcciones(o)}</div>${panelAqui(o)}${panelAcciones(o)}${s.conTretas ? panelTretas() : ""}<div class="mover-estrecho">${panelMover(o)}</div></div>`;
    h += `<div class="pn pn-ciudad"><div class="mover-ancho">${panelMover(o)}</div>${panelCiudad()}</div>`;
    return h + `</div>`;
  }

  function pantallaResultado() {
    const u = s.ultimo || { titulo: "", lineas: [] };
    return cabecera() + `<div class="wrap"><div class="panel res ${u.tono}"><h2>${esc(u.titulo)}</h2>${u.lineas.map((x) => `<p>${esc(x)}</p>`).join("")}${u.pie ? `<p class="small muted">${esc(u.pie)}</p>` : ""}</div>
      <div class="btns">${btn("seguir", "Seguir", "", { cls: "primary" })}</div></div>`;
  }

  function pantallaNoche() {
    let h = cabecera() + `<div class="wrap"><h2>Noche del día ${s.dia}</h2>`;
    if (s.duerme === "carcel") {
      h += `<div class="panel res mal"><p>Duermes en la cárcel. El pan${s.conTretas ? " y las blancas" : ""} te lo han quitado.</p></div><div class="btns">${btn("cenar", "Seguir", "", { cls: "primary", data: { n: 0 } })}</div></div>`;
      return h;
    }
    const donde = s.duerme === "posada" ? `Duermes en el pajar del mesón, en ${L[s.lugar].nombre}. La ronda de noche no entra en las posadas.` : s.duerme === "portal" ? `Duermes en un portal de ${L[s.lugar].nombre}, dentro de la muralla.` : `${s.bajaRibera ? (s.bajaDe === "puente" ? "En el puente no se puede dormir: toda la noche pasan carros y el portazguero echa a los que se tumban. Bajas a la ribera. " : "En la orilla no hay donde echarse. Bajas a la ribera. ") : ""}Duermes al raso en la ribera, fuera de la muralla.`;
    const fiebre = s.llaga && s.llaga === s.dia;
    h += `<div class="panel"><p>${esc(donde)}</p><p>Tienes <b>${s.pan}</b> ${s.pan === 1 ? "pedazo" : "pedazos"} de pan. Una ración son 2 pedazos. Puedes guardar hasta ${P.panMax}.</p>${s.trabajoHoy ? `<p>Estás molido del trabajo: −${P.trabajo.cansancio} de cuerpo esta noche.</p>` : ""}</div>`;
    // el viejo de la ribera: lo que da la llaga lo dice él; lo que cuesta, nadie
    if (E.puedeLlaga(s)) {
      const viejo = s.viejo === 1
        ? "Junto al fuego, un viejo se descubre la pierna: una llaga abierta, en carne viva. «Esta me da de comer. Ranúnculo y sal, un trapo sucio encima, y no dejarla cerrar nunca.»"
        : "El viejo de la llaga duerme a tu lado, con la pierna al aire.";
      h += `<div class="panel"><p>${esc(viejo)}</p></div><div class="btns">${btn("llaga", "Hacerte una llaga como la suya", "no la dejarás cerrar")}</div>`;
    } else if (fiebre) {
      h += `<div class="panel res mal"><p>Te frotas la pierna con ranúnculo y sal hasta que se abre la carne. Arde. El viejo te ata un trapo encima.</p><p>Esta noche, fiebre: −${-P.llaga.cuerpo} de cuerpo.</p></div>`;
    }
    // las tretas: te roban la ropa buena; alguien te ofrece una; quedas con uno de los tuyos para el muerto; la posada
    if (s.conTretas) {
      if (s.mesonCerrado) h += `<div class="panel res mal"><p>El mesonero no te abre: «Te dije que no volvieras. Ya he dado parte de ti al alguacil». Duermes en un portal.</p></div>`;
      if (E.puedePosada(s)) h += `<div class="panel"><p>El mesonero te mira de arriba abajo: «${TR.posada.blancas} blancas por el pajar. Aquí la ronda no entra»</p></div><div class="btns">${btn("posada", "Pagar la posada", `${TR.posada.blancas} blancas · te quedan ${s.blancas - TR.posada.blancas}`)}</div>`;
      if (s.robada) h += `<div class="panel res mal"><p>${esc(s.robada)}</p></div>`;
      const of = E.ofertaTxt(s);
      if (of) {
        h += `<div class="panel"><p>${esc(of.dice)}</p></div><div class="btns">`;
        const precio = of.pan || of.blancas ? `paga ${[of.pan ? (of.pan === 1 ? "un pedazo" : of.pan + " pedazos") : "", of.blancas ? of.blancas + " blancas" : ""].filter(Boolean).join(" y ")}` : "gratis";
        if (!of.ok) h += btn("aprender", `Aprender ${of.nombre}`, `${precio}: no te llega`, { disabled: true });
        else if (!of.lleno) h += btn("aprender", `Aprender ${of.nombre}`, precio);
        else for (const id of s.mazo) h += btn("aprender", `Aprender ${of.nombre} y dejar ${E.TT[id].nombre}`, `${precio} · llevas ya ${TR.mazo}`, { data: { o: id } });
        h += `</div>`;
      }
      for (const c of E.citasPosibles(s)) {
        if (s.cita && s.cita.dia === s.dia + 1 && s.cita.id === c.id) { h += `<div class="panel"><p class="small">Has quedado con ${esc(c.nombre)} mañana ${esc(E.citaTxt(s.cita))}, para el muerto.</p></div>`; continue; }
        h += `<div class="btns">${c.lugares.map((l) => btn("quedar", `Quedar con ${c.nombre}: mañana, el muerto en ${L[l].nombre}`, `a ${R.FRANJAS[c.f].nombre.toLowerCase()}`, { data: { id: c.id, l } })).join("")}</div>`;
      }
    }
    // los tuyos: lo que cuentan y, el que no ha sacado, lo que te pide
    for (const x of s.nocheTuyos || []) {
      h += `<div class="panel">${x.lineas.map((l) => `<p>${esc(l)}</p>`).join("")}${x.dado ? `<p class="small">Le has dado ${x.dado === 1 ? "un pedazo" : x.dado + " pedazos"}.</p>` : ""}</div>`;
      const falta = x.presente ? x.pide - x.dado : 0;
      if (falta > 0 && s.pan > 0) {
        h += `<div class="btns">${btn("dar", `Darle un pedazo a ${x.nombre}`, "", { data: { id: x.id, n: 1 } })}${falta >= 2 && s.pan >= 2 ? btn("dar", `Darle dos pedazos a ${x.nombre}`, "una ración entera", { data: { id: x.id, n: 2 } }) : ""}</div>`;
      }
    }
    h += `<div class="btns">`;
    const fx = (n) => { const v = P.cena[n] - (s.trabajoHoy ? P.trabajo.cansancio : 0) + (fiebre ? P.llaga.cuerpo : 0); return `${v >= 0 ? "+" : "−"}${Math.abs(v)} de cuerpo`; };
    if (s.pan >= 2) h += btn("cenar", "Cenar una ración entera", `2 pedazos · ${fx(2)}`, { cls: "primary", data: { n: 2 } });
    if (s.pan >= 1) h += btn("cenar", "Cenar media ración", `1 pedazo · ${fx(1)}${s.pan > 1 ? " · guardas el resto" : ""}`, { data: { n: 1 } });
    h += btn("cenar", s.pan ? "No cenar" : "Acostarte sin cenar", `${fx(0)}${s.pan ? " · guardas el pan" : ""}`, { data: { n: 0 } });
    return h + `</div></div>`;
  }

  function pantallaFin() {
    const T = E.resumenDias(s);
    const ratos = T.mover + T.pedir + T.trabajar + T.esperar + T.perdido + T.hurtar || 1;
    const pct = (x) => Math.round((100 * x) / ratos) + " %";
    const enc = s.encuesta || {};
    let h = cabecera() + `<div class="wrap">`;
    const fc = s.final.cadena;
    if (fc) {
      // varios veranos: lo que aguantó tu gente
      const tit = fc.hasta > fc.desde ? `Tu gente aguantó de ${fc.desde} a ${fc.hasta}` : `Tu gente no pasó de ${fc.desde}`;
      h += `<div class="panel res ${fc.hasta > fc.desde ? "bien" : "mal"}"><h2>${esc(tit)}</h2><p>${esc(s.final.texto)}</p></div>`;
      h += `<div class="panel"><h3>Tu gente</h3>${E.resumenCadena(s).map((x) => `<p class="small">${esc(x)}</p>`).join("")}<p class="small muted">En este juguete, la historia de Salamanca acaba en ${R.VERANOS[R.VERANOS.length - 1].anio}.</p></div>`;
    } else {
      h += `<div class="panel res ${s.final.tipo === "siega" ? "bien" : "mal"}"><h2>${esc(TIT(s.final.tipo))}</h2><p>${esc(s.final.texto)}</p><p class="small">Día ${s.final.dia} · ${esc(R.MODOS[s.modo].nombre)}</p></div>`;
    }
    h += `<div class="panel"><h3>Tu partida</h3>
      <p class="small">Tiempo: moverte ${pct(T.mover)} · pedir ${pct(T.pedir)} · trabajar ${pct(T.trabajar)}${s.conHurto ? ` · hurtar ${pct(T.hurtar)}` : ""} · esperar ${pct(T.esperar + T.perdido)}.</p>
      <p class="small">${s.modo === "A" ? `${T.pasos} ${T.pasos === 1 ? "paso" : "pasos"}` : `${T.cruces} ${T.cruces === 1 ? "cruce" : "cruces"} de barrio`} · pediste ${T.pedidas} veces (${T.panPedido} pedazos) · llegaste ${T.encuentros} ${T.encuentros === 1 ? "vez" : "veces"} donde estaba la ronda · ${s.detenciones} ${s.detenciones === 1 ? "detención" : "detenciones"}${s.conHurto ? ` · hurtaste ${T.hurtos} ${T.hurtos === 1 ? "vez" : "veces"} (${T.panHurtado} pedazos)` : ""}.</p>${s.conTretas ? `<p class="small">Tretas: ${Object.entries(s.tretasLog).map(([id, x]) => `${E.TT[id].nombre}, ${x.usos} ${x.usos === 1 ? "vez" : "veces"}`).join(" · ") || "no usaste ninguna"}.</p>` : ""}</div>`;
    h += `<div class="panel"><h3>${["Cinco", "Seis", "Siete", "Ocho"][(s.conCadena ? 1 : 0) + (s.conHurto ? 1 : 0) + (s.conTretas ? 1 : 0)]} preguntas</h3><p class="small muted">Van en el informe. Contesta con lo que te salga; no hay respuestas buenas.</p>
      <label class="campo" for="e_dolio">¿Qué decisión te dolió o te costó tomar?</label><textarea id="e_dolio" data-enc="dolio">${esc(enc.dolio)}</textarea>
      <label class="campo" for="e_ir">¿Cómo decidías adónde ir?</label><textarea id="e_ir" data-enc="ir">${esc(enc.ir)}</textarea>
      <label class="campo" for="e_sorpresa">Si la ronda te sorprendió alguna vez, ¿lo sentiste como una mala decisión tuya o como mala suerte?</label><textarea id="e_sorpresa" data-enc="sorpresa">${esc(enc.sorpresa)}</textarea>
      <label class="campo" for="e_sobro">¿Qué sobraba, estorbaba o no entendiste?</label><textarea id="e_sobro" data-enc="sobro">${esc(enc.sobro)}</textarea>
      ${s.conCadena ? `<label class="campo" for="e_cadena">¿Pesó en lo que hacías saber que, si morías con uno de los tuyos al lado, seguirías como él o ella?</label><textarea id="e_cadena" data-enc="cadena">${esc(enc.cadena)}</textarea>` : ""}
      ${s.conHurto ? `<label class="campo" for="e_hurto">¿Cuándo decidiste hurtar, o no hacerlo, y por qué?</label><textarea id="e_hurto" data-enc="hurto">${esc(enc.hurto)}</textarea>` : ""}
      ${s.conTretas ? `<label class="campo" for="e_tretas">¿Qué tretas usaste, por qué esas y cuáles dejaste? ¿Alguna te pareció que siempre convenía?</label><textarea id="e_tretas" data-enc="tretas">${esc(enc.tretas)}</textarea>` : ""}
      <label class="campo" for="e_otros">Otros comentarios (opcional)</label><textarea id="e_otros" data-enc="otros">${esc(enc.otros)}</textarea>
      <div class="btns" style="margin-top:12px">
        ${navigator.share ? btn("compartir", "Compartir informe", "Elige tu correo y envíalo", { cls: "primary" }) : ""}
        ${btn("correo", "Abrir el correo con el resumen", `Para: ${R.CONFIG.email}. Adjunta el informe descargado.`, { cls: navigator.share ? "" : "primary" })}
        <div class="fila-btn">${btn("descargar", "Descargar", "", { cls: "secundario" })}${btn("copiar", "Copiar", "", { cls: "secundario" })}</div>
      </div></div>`;
    h += `<div class="btns">${btn("nueva", "Volver al inicio", "Para jugar otra partida")}</div></div>`;
    return h;
  }

  // ------------------------------------------------------------------ ayuda y menú
  function ayudaHtml() {
    const modo = s && ui.pantalla === "juego" ? s.modo : null;
    const mover = [];
    const ver = modo ? [modo] : pruebasVisibles();
    const etiqueta = (id) => (ver.length > 1 || id === "B" ? `<b>${R.MODOS[id].nombre}.</b> ` : "");
    if (ver.includes("A")) mover.push(`<p>${etiqueta("A")}Cada paso a un sitio vecino cuesta 2 ratos (tres pasos, una franja). Solo ves el sitio donde estás, y la ronda igual: solo te ve si estáis en el mismo sitio.</p>`);
    if (ver.includes("B")) mover.push(`<p>${etiqueta("B")}Dentro de tu barrio te mueves sin gastar tiempo y lo ves entero. Pasar a un barrio vecino cuesta una franja. La ronda ve igual que tú: todo su barrio.</p>`);
    const conCadena = s && ui.pantalla === "juego" ? !!s.conCadena : load(LS.cadena, false);
    const conHurto = s && ui.pantalla === "juego" ? !!s.conHurto : load(LS.hurto, false);
    const conTretas = s && ui.pantalla === "juego" ? !!s.conTretas : !!P.tretas && load(LS.tretas, false);
    const conPresion = s && ui.pantalla === "juego" ? !!s.conPresion : !!P.presion && load(LS.presion, false);
    const anio = s && ui.pantalla === "juego" && s.anio ? s.anio : 1545;
    const cal = s && ui.pantalla === "juego" ? E.calendario(s) : R.CALENDARIO;
    // los jueves de mercado van en la misma lista (j0.13)
    const fiestas = cal.filter((d) => d.tipo !== "laborable" || d.mercado).map((d) => (d.tipo === "corpus" ? `El ${d.fecha.split(" ")[0]} ${d.dia} es Corpus Christi` : d.tipo === "laborable" ? `El jueves ${d.dia} hay mercado` : `El ${d.dia}, domingo${d.fiesta && d.fiesta !== "Domingo" ? " de " + d.fiesta : ""}`));
    // desde qué día da menos la gente: en 1557, desde el primero (antes la ayuda decía «desde el día 6» también ese verano)
    const desde = s && ui.pantalla === "juego" ? E.escasezDesde(s) : P.escasezDesde;
    const escasezTxt = desde <= 1 ? "Este verano el pan está caro desde el primer día y la gente da menos." : `Desde el día ${desde}, el pan sube y la gente da menos.`;
    const fiestasTxt = fiestas.map((x, i) => (i ? x.replace(/^El/, "el") : x)).join("; ") + ".";
    return `<div class="modal-in"><h2>Cómo se juega</h2>
      <p>Eres ${s && ui.pantalla === "juego" && !E.esHombre(s) ? "una pobre" : "un pobre"} de La Armuña, en la Tierra de Salamanca, y has bajado a la ciudad en junio de ${anio}. Desde la orden de pobres ${anio === 1545 ? "del año pasado" : "de 1544"}, pedir en la ciudad está prohibido. Duermes fuera de la muralla, en la ribera; el pan está dentro. <b>Objetivo: aguantar diez días, hasta la siega.</b> En la siega cogen segadores, pero no a cualquiera: quieren brazos que puedan con la hoz.</p>
      <h3>El día</h3><p>Seis franjas, de prima a completas, de seis ratos cada una. Pedir ocupa una franja entera. Al acabar completas cierran las puertas de la muralla: quien se queda dentro duerme en un portal.</p>
      <h3>Moverte</h3>${mover.join("")}
      <h3>Lo que ves</h3><p>La gente, los otros pobres y la ronda cambian al empezar cada franja. Lo que viste vale para la franja en que lo viste. En el mapa, lo visto hace rato se ve más claro. En «Recuerdos» tienes dónde y cuándo has visto a la ronda, y dónde has pedido tú.</p>
      <h3>Pedir</h3><p>Solo dentro de la muralla y donde hay gente que dé. Con mucha gente suele caer algo; con poca, muchas veces nada; si hay otros pobres pidiendo, os repartís lo que hay. ${escasezTxt}</p>
      <p>Quien te ve pedir puede avisar a la ronda, y la ronda suele ir luego allí. En la Puerta del Río, las Escuelas y San Martín avisan enseguida; en San Esteban, nadie.</p>
      <h3>La ronda</h3><p>Un alguacil con sus corchetes. Tiene sus costumbres, que no son las mismas cada verano; a veces se desvía, acude adonde le avisan y a sexta se va a comer.</p>
      <p>Si te ve pedir, te detiene (con mucha gente, a veces no te ve). Si llegas a donde está, puede pararte: la primera vez te echa de la ciudad y te queda fichado; si ya te tiene fichado, te detiene. Si estás quieto cuando llega, no te para, pero no pidas delante de ella. Si empiezas a pedir a mitad de franja, puede llegar mientras pides.</p>
      <h3>Detenciones</h3><p>Noche en la cárcel y te quitan el pan. La segunda vez, además, azotes. La tercera, destierro: se acaba la partida. Te pueden detener pidiendo, al llegar a donde está la ronda si ya te tiene fichado, o de noche si duermes dentro de la muralla.</p>
      <p><b>Fichado</b> quiere decir que la ronda ya te conoce la cara (te echó de la ciudad o te detuvo). No es una detención, pero desde entonces, si te para, te detiene.</p>
      <h3>Trabajar</h3><p>Las obras de la catedral cogen peones a prima los días de trabajo. Si te cogen, cargas piedra hasta el final de nona por ${P.trabajo.paga} pedazos de pan.</p>
      <h3>Dormir dentro</h3><p>Ahorra el camino de vuelta, pero de noche también hay ronda.</p>
      <h3>Los tuyos</h3><p>Si juegas con ellos: Pedro y Catalina bajaron contigo de tu aldea. Viven como tú: piden, se esconden de la ronda y duermen en la ribera. Si dormís allí, de noche te cuentan lo que han visto, y el que no ha sacado para cenar te pide pan. Lo que te cuentan queda en «Recuerdos».</p>
      <h3>La noche</h3><p>Una ración son 2 pedazos de pan. Ración entera: +1 de cuerpo. Media: −1. Nada: −2. Puedes guardar hasta ${P.panMax} pedazos. Si el cuerpo llega a 0, mueres.</p>
      ${conCadena ? `<h3>Varios veranos</h3><p>Después de 1545 vienen 1553 y 1557, con años de por medio. Si mueres y uno de los tuyos ha dormido a tu lado esa noche, sigues como él o ella el verano siguiente (si estaban los dos, eliges). Si mueres solo, se acaba. Si te destierran, sigue uno de los tuyos. Lo que sacas en la siega decide cómo llegas al verano siguiente. En «Recuerdos» quedan los veranos anteriores.</p>` : ""}
      ${conHurto ? `<h3>Hurtar</h3><p>En la Plaza y en la Rúa, cuando hay mercado o tienda abierta, puedes coger una hogaza de un puesto: ${HU.gana} pedazos en ${HU.ratos} ratos. No te vigila la ronda de pobres: te ve el dueño o el vecino. Con poca gente te ven más; con mucha, menos. Si te ven con mucha gente, te sujetan allí mismo; con poca, escapas con el pan, pero dan tus señas y la justicia te busca ${HU.buscaDias} días: si en esos días la ronda te para o te encuentra de noche en un portal, te entrega. Si hurtas con la ronda delante, te coge ella.</p>
      <p>La justicia no es la ronda y lleva su cuenta aparte de las detenciones. Te quita lo que llevas y pasas la noche en su cárcel. Lo que viene después te lo dice el alcalde cuando te tiene delante.</p>` : ""}
      ${conTretas ? `<h3>Las tretas</h3><p>Maneras de pedir que se aprenden de otros pobres (de noche, en la ribera, siempre hay alguien que enseña una) o se compran de día, en su sitio. Cada una tiene sus sitios, sus horas y su precio, en pan o en blancas; lo que da y lo que arriesga te lo dice quien te la enseña o te la vende. Llevas ${TR.mazo} como mucho: para otra, tienes que dejar una.</p>
      <p>Las blancas se guardan de un día para otro, pero si la ronda te para con muchas encima, te las quita, y si te detienen, también. El pan se compra en la Plaza y en la Rúa y se vende a la ventera de la Puerta del Río, pero no al mismo precio.</p>
      <p>Las tretas se gastan: cada vez que pides con una donde alguien avisa, la queja lleva tu descripción. Cuando la autoridad ya la conoce, la pregona: desde entonces no te dan más que pidiendo sin más, y el alguacil que te para con ella te detiene. Lo pregonado vale para toda tu gente.</p>` : ""}
      ${conTretas && TR.posada ? `<p>En la Rúa y en la Plaza hay mesones: si acabas el día allí, por ${TR.posada.blancas} blancas duermes en el pajar y la ronda de noche no entra. Antes del alba te echan por la Puerta del Río. Los mesoneros no quieren pobres fijos: lo que te dicen, escúchalo.</p>` : ""}
      ${conPresion ? (P.presion.modo === "cierres" ? `<h3>La ciudad se endurece</h3><p>A los pocos días de empezar el verano, el corregidor pone un guarda en una puerta de la muralla, a una hora, que no deja pasar a los pobres, los diputados de la parroquia salen a escribir pobres a una calle, a una hora, y piden la cédula, y los alguaciles del Estudio echan de las Escuelas a los que piden sin ser estudiantes: sin cédula o sin manteo, te echan. No se quedan quietos: van adonde más te ven pasar y adonde más te dan. Cada uno tiene su llave, y se dice al ponerlo: al guarda no le importa quien lleva ropa buena; a los diputados les basta una carta con sello; al Estudio, un manteo de estudiante. Si la usas mucho, te la conocen y te la quitan. Se sabe al amanecer, y en el mapa se ven los de la hora en que estás.</p>` : `<h3>La ciudad se endurece</h3><p>Durante el verano, el corregidor pone corchetes donde más se quejan de los pobres (de ti, de los tuyos y de los demás) y en la puerta por la que más pasas. Cada corchete vigila un sitio a una hora todos los días: si pides delante te ve, y si llegas te puede parar, como la ronda. De noche no vigilan. Se sabe al amanecer, y en el mapa se ven los de la hora en que estás.</p>`) : ""}
      <h3>Lo que sabe cualquiera en Salamanca</h3><p>Las iglesias se llenan a la hora de misa (prima) y a vísperas. El mercado de la plaza, por la mañana; los jueves de mercado, hasta nona. Los estudiantes salen a tercia y a nona. A vísperas, la gente pasea por la Rúa. ${esc(fiestasTxt)}</p>
      <h3>Licencias históricas</h3><ul class="small">${(conTretas ? R.LICENCIAS.filter((x) => !x.startsWith("La limosna se da en pan")).concat(R.LICENCIAS_TRETAS || []) : R.LICENCIAS).concat(conPresion ? R.LICENCIAS_PRESION || [] : [], conHurto ? R.LICENCIAS_HURTO.filter((x) => conCadena || !x.startsWith("Desde la pragmática de 1552")) : [], conCadena ? R.LICENCIAS_CADENA : []).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      <div class="btns">${btn("cerrar", "Cerrar", "", { cls: "primary" })}</div></div>`;
  }
  // lo que el mozo recuerda: no lo lleva escrito, lo ha visto con sus ojos
  function recuerdoHtml() {
    const corto = (d) => E.dia(s, d).fecha.split(" de ")[0];
    const vistas = s.vistas || [];
    let h = `<div class="modal-in"><h2>Lo que recuerdas</h2><p class="small muted">No lo llevas escrito: es lo que has visto con tus ojos.</p><h3>Dónde has visto a la ronda</h3>`;
    if (!vistas.length) h += `<p>Todavía no la has visto.</p>`;
    else {
      h += `<ul class="ciudad">`;
      R.FRANJAS.forEach((fr, f) => {
        const porLugar = {};
        vistas.filter((v) => v.f === f).forEach((v) => (porLugar[v.lugar] = porLugar[v.lugar] || []).push(v.dia));
        const items = Object.entries(porLugar).sort((a, b) => b[1].length - a[1].length)
          .map(([l, dias]) => `<b>${esc(L[l].corto)}</b> (${dias.map(corto).join(", ")})`);
        h += `<li><b>${fr.nombre}:</b> ${items.length ? items.join(" · ") : `<span class="muted">no la has visto</span>`}</li>`;
      });
      h += `</ul>`;
    }
    // dónde has pedido tú: tu propia costumbre (este verano)
    const pedidas = s.cronica.filter((c) => (c.tipo === "pedir" || c.tipo === "pillado" || c.tipo === "treta") && c.anio === s.anio);
    if (pedidas.length) {
      h += `<h3>Dónde has pedido</h3><ul class="ciudad">`;
      R.FRANJAS.forEach((fr, f) => {
        const porLugar = {};
        pedidas.filter((c) => E.franja(c.t) === f).forEach((c) => { const d = (porLugar[c.lugar] = porLugar[c.lugar] || []); if (!d.includes(c.dia)) d.push(c.dia); });
        const items = Object.entries(porLugar).sort((a, b) => b[1].length - a[1].length).map(([l, dias]) => `<b>${esc(L[l].corto)}</b> (${dias.map(corto).join(", ")})`);
        if (items.length) h += `<li><b>${fr.nombre}:</b> ${items.join(" · ")}</li>`;
      });
      h += `</ul>`;
    }
    // lo que te han contado los tuyos (la ronda, donde la vieron)
    const contado = (s.contado || []).filter((x) => x.ronda);
    if (s.conTuyos) {
      h += `<h3>Lo que te han contado</h3>`;
      if (!contado.length) h += `<p>Todavía nadie te ha dicho dónde estaba la ronda.</p>`;
      else {
        h += `<ul class="ciudad">`;
        R.FRANJAS.forEach((fr, f) => {
          const items = contado.filter((x) => x.f === f).map((x) => `<b>${esc(L[x.lugar].corto)}</b> (${esc(x.quien)}, ${corto(x.dia)}${x.oidas ? ", de oídas" : ""})`);
          if (items.length) h += `<li><b>${fr.nombre}:</b> ${items.join(" · ")}</li>`;
        });
        h += `</ul>`;
      }
    }
    if (s.conPresion) {
      if (s.presion.cierres) {
        const cs = s.presion.cierres.filter((c) => s.dia >= c.desde);
        h += `<h3>El guarda, los diputados y el Estudio</h3>${cs.length ? `<ul class="ciudad">${cs.map((c) => `<li><b>${c.tipo === "puerta" ? "El guarda" : c.tipo === "estudio" ? "Los alguaciles del Estudio" : "Los diputados"}</b>: ${esc(L[c.lugar].corto)}, a ${R.FRANJAS[c.f].nombre.toLowerCase()}. <span class="small">${esc(E.llaveTxt(s, c.tipo))}</span></li>`).join("")}</ul>` : `<p>Todavía no han puesto a nadie.</p>`}`;
      }
      const cs = s.presion.corchetes.concat(s.presion.puerta ? [s.presion.puerta] : []);
      if (!s.presion.cierres) h += `<h3>Dónde vigilan los corchetes</h3>${cs.length ? `<ul class="ciudad">${cs.map((c) => `<li><b>${esc(L[c.lugar].corto)}</b>, a ${R.FRANJAS[c.f].nombre.toLowerCase()} (desde el ${esc(corto(c.dia))})</li>`).join("")}</ul>` : `<p>Todavía no han puesto ninguno.</p>`}`;
    }
    const malos = s.cronica.filter((c) => (c.tipo === "echado" || c.tipo === "detenido" || c.tipo === "obras") && c.anio === s.anio);
    if (malos.length) {
      h += `<h3>Dónde te ha parado</h3><ul class="ciudad">${malos.map((c) => `<li>${esc(corto(c.dia))}, ${esc(E.momentoTxt(c.t).split(" ")[0].toLowerCase())}: ${esc(c.texto)}</li>`).join("")}</ul>`;
    }
    // varios veranos: lo de los veranos anteriores, marcado con su año (lo heredas entero)
    for (const a of ((s.cadena || {}).archivo || []).slice().reverse()) {
      const yo = a.quien && s.quien && a.quien.id === s.quien.id;
      const vio = yo ? "tú" : a.quien.nombre;
      const ronda = {};
      const pon = (x, quien) => { const k = `${x.f}|${x.lugar}`; (ronda[k] = ronda[k] || { f: x.f, lugar: x.lugar, dias: new Set(), quien: new Set() }).dias.add(x.dia); ronda[k].quien.add(quien); };
      a.vistas.forEach((x) => pon(x, vio));
      a.contado.forEach((x) => pon(x, x.quien));
      if (a.heredero) a.heredero.vistas.forEach((x) => pon(x, a.heredero.id === (s.quien || {}).id ? "tú" : a.heredero.nombre));
      h += `<h3>Verano de ${a.anio}</h3>`;
      const lin = [];
      R.FRANJAS.forEach((fr, f) => {
        const items = Object.values(ronda).filter((x) => x.f === f).sort((x, y) => y.dias.size - x.dias.size).map((x) => `<b>${esc(L[x.lugar].corto)}</b> (${x.dias.size} ${x.dias.size === 1 ? "día" : "días"})`);
        if (items.length) lin.push(`<li><b>${fr.nombre}:</b> ${items.join(" · ")}</li>`);
      });
      h += lin.length ? `<p class="small">Dónde se vio a la ronda:</p><ul class="ciudad">${lin.join("")}</ul>` : `<p class="small">Nadie vio a la ronda.</p>`;
      const ped = [];
      R.FRANJAS.forEach((fr, f) => {
        const por = {};
        a.pedidas.filter((x) => x.f === f).forEach((x) => { (por[x.lugar] = por[x.lugar] || new Set()).add(x.dia); });
        const items = Object.entries(por).sort((x, y) => y[1].size - x[1].size).map(([l, ds]) => `<b>${esc(L[l].corto)}</b> (${ds.size} ${ds.size === 1 ? "día" : "días"})`);
        if (items.length) ped.push(`<li><b>${fr.nombre}:</b> ${items.join(" · ")}</li>`);
      });
      if (ped.length) h += `<p class="small">Dónde ${yo ? "pedías" : `pedía ${esc(a.quien.nombre)}`}:</p><ul class="ciudad">${ped.join("")}</ul>`;
    }
    return h + `<div class="btns">${btn("cerrar", "Cerrar", "", { cls: "primary" })}</div></div>`;
  }
  function menuHtml() {
    const enJuego = s && ui.pantalla === "juego" && s.fase !== "fin";
    return `<div class="modal-in"><h2>Menú</h2><div class="menu-list">
      ${btn("ayuda", "Cómo se juega", "")}
      ${btn("tema", "Cambiar tema", "Claro, oscuro o el del móvil")}
      ${instalar ? btn("instalar", "Instalar en el móvil", "") : ""}
      ${btn("inicio", "Ir al inicio", "La partida se guarda")}
      ${enJuego ? btn("abandonar", "Abandonar la partida", "Acaba aquí y puedes mandar el informe") : ""}
      ${btn("cerrar", "Cerrar", "", { cls: "primary" })}
    </div></div>`;
  }
  function abrirModal(html) { modal.innerHTML = html; modal.hidden = false; }
  function cerrarModal() { modal.hidden = true; modal.innerHTML = ""; }

  // ------------------------------------------------------------------ informes
  function nombreArchivo(jug, fecha, modo) {
    const limpio = (jug || "anonimo").normalize("NFD").replace(/[^\w]+/g, "-").replace(/^-|-$/g, "").toLowerCase() || "anonimo";
    return `liber-${modo || ""}-${limpio}-${(fecha || "").slice(0, 16).replace(/[:T]/g, "-")}.txt`;
  }
  function informeActual() {
    const texto = E.informe(s);
    const fin = finalCorto(s);
    return { texto, nombre: nombreArchivo(s.jugador, s.empezada, s.modo), resumen: `${s.jugador || "Anónimo"} jugó la ${R.MODOS[s.modo].nombre}. Final: ${fin}.` };
  }
  function descargar(texto, nombre) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([texto], { type: "text/plain;charset=utf-8" }));
    a.download = nombre;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  async function compartir(texto, nombre, resumen) {
    try {
      const file = new File([texto], nombre, { type: "text/plain" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: "Liber Vagatorum · informe", text: resumen + " Para: " + R.CONFIG.email });
      else await navigator.share({ title: "Liber Vagatorum · informe", text: texto });
    } catch (e) { if (e && e.name !== "AbortError") abrirModal(`<div class="modal-in"><p>No se ha podido compartir. Prueba a descargar el informe.</p>${btn("cerrar", "Cerrar", "", { cls: "primary" })}</div>`); }
  }
  function copiar(texto) {
    const ok = () => abrirModal(`<div class="modal-in"><p>Informe copiado. Pégalo en un correo a ${esc(R.CONFIG.email)}.</p>${btn("cerrar", "Cerrar", "", { cls: "primary" })}</div>`);
    if (navigator.clipboard) navigator.clipboard.writeText(texto).then(ok, () => descargar(texto, "informe.txt"));
    else descargar(texto, "informe.txt");
  }
  function finalCorto(x) {
    if (!x.final) return "sin acabar";
    if (x.final.cadena) return `tu gente, de ${x.final.cadena.desde} a ${x.final.cadena.hasta}`;
    return `${E.FINALES[x.final.tipo] || x.final.tipo}, día ${x.final.dia}`;
  }
  function guardarEnHistorial() {
    if (!s || !s.final || s.enHistorial) return;
    const hist = load(LS.historial, []);
    hist.push({ fecha: s.empezada, modo: R.MODOS[s.modo].nombre, final: finalCorto(s), informe: E.informe(s), jugador: s.jugador });
    while (hist.length > 12) hist.shift();
    store(LS.historial, hist);
    s.enHistorial = true;
  }
  function actualizarHistorial() {
    if (!s || !s.enHistorial) return;
    const hist = load(LS.historial, []);
    const x = hist.find((h) => h.fecha === s.empezada);
    if (x) { x.informe = E.informe(s); store(LS.historial, hist); }
  }

  // ------------------------------------------------------------------ acciones
  const ACC = {
    empezar(d) {
      const nombre = (document.getElementById("nombre") || {}).value || "";
      store(LS.nombre, nombre.trim());
      if (s && s.fase !== "fin" && !confirm("Hay una partida a medias. ¿Empezar otra? La de ahora se perderá.")) return;
      const sem = new URLSearchParams(location.search).get("semilla");
      s = E.nueva(R.MODOS[d.id] ? d.id : "A", nombre.trim(), sem || null, { llaga: load(LS.llaga, false), tuyos: load(LS.tuyos, false), cadena: load(LS.cadena, false), hurto: load(LS.hurto, false), tretas: load(LS.tretas, false), presion: load(LS.presion, false) });
      ui.pantalla = "juego";
    },
    cadenaOnOff() {
      const nombre = (document.getElementById("nombre") || {}).value;
      if (nombre != null) store(LS.nombre, nombre.trim()); // que no se pierda lo escrito al repintar
      store(LS.cadena, !load(LS.cadena, false));
    },
    heredero(d) { E.elegirHeredero(s, d.id); if (s.fase === "fin") guardarEnHistorial(); },
    siguienteVerano() { E.siguienteVerano(s); },
    continuar() { ui.pantalla = "juego"; },
    llagaOnOff() {
      const nombre = (document.getElementById("nombre") || {}).value;
      if (nombre != null) store(LS.nombre, nombre.trim()); // que no se pierda lo escrito al repintar
      store(LS.llaga, !load(LS.llaga, false));
    },
    tuyosOnOff() {
      const nombre = (document.getElementById("nombre") || {}).value;
      if (nombre != null) store(LS.nombre, nombre.trim()); // que no se pierda lo escrito al repintar
      store(LS.tuyos, !load(LS.tuyos, false));
    },
    hurtoOnOff() {
      const nombre = (document.getElementById("nombre") || {}).value;
      if (nombre != null) store(LS.nombre, nombre.trim()); // que no se pierda lo escrito al repintar
      store(LS.hurto, !load(LS.hurto, false));
    },
    presionOnOff() {
      const nombre = (document.getElementById("nombre") || {}).value;
      if (nombre != null) store(LS.nombre, nombre.trim()); // que no se pierda lo escrito al repintar
      store(LS.presion, !load(LS.presion, false));
    },
    posada() { E.pagarPosada(s); },
    tretasOnOff() {
      const nombre = (document.getElementById("nombre") || {}).value;
      if (nombre != null) store(LS.nombre, nombre.trim()); // que no se pierda lo escrito al repintar
      store(LS.tretas, !load(LS.tretas, false));
    },
    // las tretas
    pedirCon(d) { E.pedirCon(s, d.t); },
    aprender(d) { E.aprender(s, d.o || null); },
    olvidar(d) { if (!confirm(`¿Dejar ${E.TT[d.t].nombre}? Para volver a tenerla tendrás que aprenderla o comprarla otra vez.`)) return "nada"; E.olvidar(s, d.t); },
    comprar(d) { E.comprar(s, d.t, d.o || null, d.m || null); E.comprobarNoche(s); },
    comprarPan() { E.comprarPan(s); E.comprobarNoche(s); },
    venderPan() { E.venderPan(s); E.comprobarNoche(s); },
    quitar() { E.quitar(s); E.comprobarNoche(s); },
    poner(d) { E.poner(s, d.t); E.comprobarNoche(s); },
    quedar(d) { E.quedar(s, d.id, d.l); },
    pestana(d) { ui.pestana = d.id === "ciudad" ? "ciudad" : "acciones"; render(); return "modal"; },
    empezarDia() { E.empezarJornada(s); },
    mover(d) { E.mover(s, d.id); E.comprobarNoche(s); },
    pedir() { E.pedir(s); },
    hurtar() { E.hurtar(s); E.comprobarNoche(s); },
    trabajo() { E.pedirTrabajo(s); },
    esperar() { E.esperar(s); E.comprobarNoche(s); },
    acabar() { E.acabarDia(s); E.comprobarNoche(s); },
    seguir() { E.seguir(s); },
    cenar(d) { E.cenar(s, +d.n || 0); if (s.fase === "fin") guardarEnHistorial(); },
    llaga() { E.hacerLlaga(s); },
    dar(d) { E.darPan(s, d.id, +d.n || 1); },
    nueva() { ui.pantalla = "inicio"; },
    inicio() { cerrarModal(); ui.pantalla = "inicio"; },
    ayuda() { abrirModal(ayudaHtml()); return "modal"; },
    recuerdo() { s.recuerdaAbierto = (s.recuerdaAbierto || 0) + 1; store(LS.partida, s); abrirModal(recuerdoHtml()); return "modal"; },
    menu() { abrirModal(menuHtml()); return "modal"; },
    cerrar() { cerrarModal(); return "modal"; },
    tema() {
      const orden = ["auto", "light", "dark"];
      const t = orden[(orden.indexOf(load(LS.tema, "auto")) + 1) % 3];
      store(LS.tema, t); aplicarTema(); return "modal";
    },
    instalar() { if (instalar) { instalar.prompt(); instalar = null; } cerrarModal(); },
    abandonar() {
      if (!confirm("¿Abandonar la partida? Podrás mandar el informe de lo jugado.")) return "modal";
      cerrarModal();
      s.final = { tipo: "abandona", dia: s.dia, texto: "Abandonas la partida." };
      s.fase = "fin";
      guardarEnHistorial();
    },
    compartir() { actualizarHistorial(); const i = informeActual(); compartir(i.texto, i.nombre, i.resumen); return "nada"; },
    descargar() { actualizarHistorial(); const i = informeActual(); descargar(i.texto, i.nombre); return "nada"; },
    copiar() { actualizarHistorial(); copiar(informeActual().texto); return "nada"; },
    correo() {
      actualizarHistorial();
      const i = informeActual();
      // el cuerpo lleva el informe hasta la crónica incluida (los datos en bruto van en el archivo adjunto)
      const cuerpo = `${i.resumen}\n\n(Adjunta el informe descargado: ${i.nombre})\n\n` + i.texto.split("== Dónde estuvo la ronda")[0];
      location.href = `mailto:${R.CONFIG.email}?subject=${encodeURIComponent("Liber Vagatorum · informe de " + (s.jugador || "anónimo") + " · " + R.MODOS[s.modo].nombre)}&body=${encodeURIComponent(cuerpo.slice(0, 6000))}`;
      return "nada";
    },
    hDescargar(d) { const x = load(LS.historial, [])[+d.i]; if (x) descargar(x.informe, nombreArchivo(x.jugador, x.fecha, "")); return "nada"; },
    hCompartir(d) { const x = load(LS.historial, [])[+d.i]; if (x) compartir(x.informe, nombreArchivo(x.jugador, x.fecha, ""), `${x.jugador || "Anónimo"} · ${x.modo} · ${x.final}.`); return "nada"; },
    hCopiar(d) { const x = load(LS.historial, [])[+d.i]; if (x) copiar(x.informe); return "nada"; },
  };

  function aplicarTema() {
    const t = load(LS.tema, "auto");
    if (t === "auto") document.documentElement.removeAttribute("data-theme");
    else document.documentElement.setAttribute("data-theme", t);
  }

  function render() {
    let h;
    if (!s || ui.pantalla === "inicio") h = pantallaInicio();
    else if (s.fase === "amanecer") h = pantallaAmanecer();
    else if (s.fase === "resultado") h = pantallaResultado();
    else if (s.fase === "noche") h = pantallaNoche();
    else if (s.fase === "relevo") h = pantallaRelevo();
    else if (s.fase === "invierno") h = pantallaInvierno();
    else if (s.fase === "fin") h = pantallaFin();
    else h = pantallaDia();
    app.innerHTML = h;
    const hdr = app.querySelector(".top");
    document.documentElement.style.setProperty("--hdr", (hdr ? hdr.offsetHeight : 0) + "px");
    const clave = (ui.pantalla || "") + "|" + (s ? s.fase + "|" + (s.anio || "") + "|" + s.dia : "");
    if (clave !== faseAntes) { window.scrollTo(0, 0); faseAntes = clave; }
  }

  document.addEventListener("click", (ev) => {
    const el = ev.target.closest("[data-act]");
    if (el && !el.disabled) {
      const fn = ACC[el.dataset.act];
      if (!fn) return;
      const r = fn(Object.assign({}, el.dataset));
      if (r === "nada") return;
      if (r !== "modal") { if (s) store(LS.partida, s); render(); window.scrollTo(0, 0); }
      return;
    }
    const nodo = ev.target.closest("[data-mapa]");
    if (nodo && s && s.fase === "dia") {
      const o = E.opciones(s);
      const mv = o.movs.find((m) => m.destino === nodo.dataset.mapa && m.ok);
      if (mv) { E.mover(s, mv.destino); E.comprobarNoche(s); store(LS.partida, s); render(); window.scrollTo(0, 0); }
      return;
    }
    if (ev.target === modal) cerrarModal();
  });
  document.addEventListener("input", (ev) => {
    const k = ev.target.dataset && ev.target.dataset.enc;
    if (k && s) { s.encuesta = s.encuesta || {}; s.encuesta[k] = ev.target.value; store(LS.partida, s); }
  });

  let anchoAntes = window.innerWidth < 760;
  window.addEventListener("resize", () => {
    const hdr = app.querySelector(".top");
    if (hdr) document.documentElement.style.setProperty("--hdr", hdr.offsetHeight + "px");
    const movil = window.innerWidth < 760;
    if (movil !== anchoAntes) { anchoAntes = movil; render(); } // el mapa cambia el tamaño de letra
  });
  aplicarTema();
  render();
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
  window.__LV = { get s() { return s; }, ui, render };
})();
