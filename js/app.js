// MercaLauncher: secciones (#/inicio, #/biblioteca, #/todos, #/favoritos, #/descargas, #/config, #/juego/<id>),
// buscador y filtros, favoritos y registro de descargas (se guardan en este navegador).
'use strict';

const base = `https://github.com/${RELEASE.usuario}/${RELEASE.repo}/releases/download/${RELEASE.version}/`;
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const juego = id => JUEGOS.find(j => j.id === id);

// ---------- datos guardados ----------
const guardado = (clave, porDefecto) => { try { return JSON.parse(localStorage.getItem('ml.' + clave)) ?? porDefecto; } catch { return porDefecto; } };
const guardar = (clave, valor) => { try { localStorage.setItem('ml.' + clave, JSON.stringify(valor)); } catch { /* modo privado: queda en memoria */ } };
let favs = guardado('favs', []);
let descargas = guardado('descargas', {}); // id -> { partes: ['nada'|'bajando'|'lista', ...], fecha }
let config = Object.assign({ animaciones: true, rotar: true }, guardado('config', {}));

// tamaños y descargas reales de la Release (API pública de GitHub); si no responde, se usa el tamaño escrito a mano
let assets = {};
fetch(`https://api.github.com/repos/${RELEASE.usuario}/${RELEASE.repo}/releases/tags/${RELEASE.version}`)
  .then(r => r.ok ? r.json() : null)
  .then(d => { if (!d) return; for (const a of d.assets) assets[a.name] = { tam: a.size, bajadas: a.download_count }; render(); })
  .catch(() => {});

const bytesTexto = s => { const m = /([\d.,]+)\s*(GB|MB)/i.exec(s || ''); return m ? parseFloat(m[1].replace(',', '.')) * (m[2].toUpperCase() === 'GB' ? 1e9 : 1e6) : 0; };
// versión del juego (juegos.js): en la tarjeta, la portada y la ficha
const chipVersion = j => j.version ? `<span class="chip">v${esc(j.version)}</span>` : '';
const bytesDe = j => j.archivos.every(a => assets[a]) ? j.archivos.reduce((t, a) => t + assets[a].tam, 0) : bytesTexto(j.tam);
const tamTexto = n => n >= 1e9 ? (n / 1e9).toFixed(1).replace('.', ',') + ' GB' : Math.round(n / 1e6) + ' MB';
const bajadasDe = j => j.archivos.some(a => assets[a]) ? Math.max(...j.archivos.map(a => assets[a]?.bajadas || 0)) : null;

// ---------- estado de las descargas ----------
const estadoDe = id => {
  const d = descargas[id];
  if (!d) return null;
  if (d.partes.every(p => p === 'lista')) return 'finalizada';
  if (d.partes.some(p => p !== 'nada')) return 'progreso';
  return 'pendiente';
};
const NOMBRE_ESTADO = { pendiente: 'Pendiente', progreso: 'En progreso', finalizada: 'Finalizada' };
const registro = id => descargas[id] || (descargas[id] = { partes: juego(id).archivos.map(() => 'nada'), fecha: Date.now() });
function iniciarParte(id, k) {
  const d = registro(id);
  d.partes[k] = 'bajando'; d.fecha = Date.now();
  guardar('descargas', descargas);
  const j = juego(id), varias = j.archivos.length > 1;
  avisar(`Descargando <b>${esc(j.nombre)}</b>${varias ? ` (parte ${k + 1} de ${j.archivos.length})` : ''}. El navegador muestra el avance; cuando termine, marcala como lista en <a href="#/descargas">Descargas</a>.`);
  setTimeout(render); // después del clic: el enlace tiene que seguir en la página para que el navegador baje el archivo
}
function marcarLista(id) {
  const d = descargas[id]; if (!d) return;
  const k = d.partes.indexOf('bajando');
  if (k >= 0) d.partes[k] = 'lista'; else d.partes = d.partes.map(() => 'lista');
  guardar('descargas', descargas);
  if (estadoDe(id) === 'finalizada') avisar(`<b>${esc(juego(id).nombre)}</b> está listo. ¡A jugar!`);
  render();
}
function ponerEnCola(id) {
  if (!descargas[id]) { registro(id); guardar('descargas', descargas); avisar(`<b>${esc(juego(id).nombre)}</b> quedó pendiente en Descargas.`); }
  render();
}
function quitar(id) { delete descargas[id]; guardar('descargas', descargas); render(); }
function alternarFav(id) {
  favs = favs.includes(id) ? favs.filter(f => f !== id) : [...favs, id];
  guardar('favs', favs);
  render();
}

// ---------- íconos ----------
const ICONOS = {
  inicio: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  biblioteca: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z',
  todos: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  favoritos: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z',
  descargas: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3',
  config: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
  juego: 'M6 11h4M8 9v4M15 12h.01M18 10h.01M17.3 5H6.7a4 4 0 0 0-4 3.6L2 15.4A3 3 0 0 0 7.2 18l1.6-1.8a2 2 0 0 1 1.5-.7h3.4a2 2 0 0 1 1.5.7l1.6 1.8a3 3 0 0 0 5.2-2.6l-.7-6.8A4 4 0 0 0 17.3 5z',
  disco: 'M22 12H2M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1zM6 16h.01M10 16h.01',
  nube: 'M20 16.6A5 5 0 0 0 18 7h-1.3A8 8 0 1 0 4 15.3M8 17l4 4 4-4M12 12v9',
  info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01',
  flecha: 'M19 12H5M12 19l-7-7 7-7',
  check: 'M20 6 9 17l-5-5',
  reloj: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
  buscar: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
};
const ico = n => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${ICONOS[n]}"/></svg>`;

// ---------- piezas ----------
const estiloAcento = j => `--acento:${j.acento || 'var(--prim)'}`;
const arteFondo = j => j.heroImg ? `background-image:url(${j.heroImg})` : `background:url(${j.img}) right 6% center/contain no-repeat,${j.fondo}`;

function poster(j) {
  const dentro = j.portada
    ? `<img src="${j.portada}" alt="" loading="lazy">`
    : `<div class="poster-comp" style="background:${j.fondo}"><img src="${j.img}" alt="" loading="lazy"></div>`;
  const titulo = j.logo ? `<img src="${j.logo}" alt="">` : '';
  return `<div class="poster">${dentro}<div class="poster-titulo">${titulo}<strong>${esc(j.nombre)}</strong></div></div>`;
}
const chipEstado = id => { const e = estadoDe(id); return e ? `<span class="estado ${e}">${NOMBRE_ESTADO[e]}</span>` : ''; };
const botonFav = (j, clase = 'fav') => {
  const on = favs.includes(j.id);
  return `<button class="${clase}" data-fav="${j.id}" aria-pressed="${on}" aria-label="${on ? 'Quitar de' : 'Agregar a'} favoritos: ${esc(j.nombre)}">${ico('favoritos')}</button>`;
};
// enlace real a la Release (anda aunque falle el JavaScript); data-* solo lleva la cuenta en Descargas
const enlace = (j, k, clase, texto) => `<a class="btn ${clase}" href="${base}${encodeURIComponent(j.archivos[k])}" data-bajar="${j.id}" data-parte="${k}" download>${ico('descargas')}${texto}</a>`;
function botonesBajar(j, clase = 'btn-prim') {
  if (j.archivos.length === 1) return enlace(j, 0, clase, 'Descargar');
  return j.archivos.map((a, k) => enlace(j, k, k ? 'btn-sec' : clase, `Parte ${k + 1}`)).join('');
}

function tarjeta(j, i = 0) {
  const rapido = j.archivos.length === 1
    ? enlace(j, 0, 'btn-prim btn-chico', 'Descargar')
    : `<a class="btn btn-prim btn-chico" href="#/juego/${j.id}">${ico('descargas')}${j.archivos.length} partes</a>`;
  return `<article class="tarjeta" style="--i:${i};${estiloAcento(j)}">
    <a class="tarjeta-link" href="#/juego/${j.id}" aria-label="${esc(j.nombre)}: ver detalles">
      ${poster(j)}
      <div class="tarjeta-info"><h3>${esc(j.nombre)}</h3><p>${esc(j.genero)} <span class="plat-mini">${esc(j.plataforma)}</span>${j.version ? ` <span class="plat-mini">v${esc(j.version)}</span>` : ''}</p></div>
    </a>
    <span class="estado-mini">${chipEstado(j.id)}</span>
    ${botonFav(j)}
    <div class="tarjeta-rapido">${rapido}</div>
  </article>`;
}
const grilla = lista => `<div class="grilla escalonar">${lista.map(tarjeta).join('')}</div>`;
const vacio = (icono, titulo, texto, accion = '') => `<div class="vacio">${ico(icono)}<h2>${titulo}</h2><p>${texto}</p>${accion}</div>`;

// ---------- buscador y filtros ----------
const filtros = { q: '', genero: '', plataforma: '' };
const normal = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const filtrar = lista => lista.filter(j =>
  (!filtros.q || normal(`${j.nombre} ${j.genero} ${j.plataforma}`).includes(normal(filtros.q))) &&
  (!filtros.genero || j.genero === filtros.genero) &&
  (!filtros.plataforma || j.plataforma === filtros.plataforma));
function barraFiltros(cantidad) {
  const grupo = (nombre, clave, valores) => `<div class="filtro" role="group" aria-label="${nombre}"><span>${nombre}</span>
    ${['', ...valores].map(v => `<button class="pastilla" data-filtro="${clave}" data-valor="${esc(v)}" aria-pressed="${filtros[clave] === v}">${v ? esc(v) : 'Todos'}</button>`).join('')}</div>`;
  const unicos = k => [...new Set(JUEGOS.map(j => j[k]))].sort();
  return `<div class="filtros">${grupo('Género', 'genero', unicos('genero'))}${grupo('Plataforma', 'plataforma', unicos('plataforma'))}
    <span class="resultado" aria-live="polite">${cantidad} ${cantidad === 1 ? 'juego' : 'juegos'}${filtros.q ? ` para «${esc(filtros.q)}»` : ''}</span></div>`;
}
const sinResultados = () => vacio('buscar', 'No hay juegos que coincidan', 'Probá con otro nombre o quitá algún filtro.', '<button class="btn btn-sec" data-limpiar>Quitar filtros</button>');

// ---------- secciones ----------
const SECCIONES = [
  { id: 'inicio', nombre: 'Inicio' }, { id: 'biblioteca', nombre: 'Biblioteca' }, { id: 'todos', nombre: 'Todos los juegos' },
  { id: 'favoritos', nombre: 'Favoritos' }, { id: 'descargas', nombre: 'Descargas' }, { id: 'foro', nombre: 'Foro' }, { id: 'config', nombre: 'Configuración', sep: true },
];
let destacado = 0, rotacion = null;

function stats() {
  const fin = JUEGOS.filter(j => estadoDe(j.id) === 'finalizada');
  const espacio = fin.reduce((t, j) => t + bytesDe(j), 0);
  const totalBajadas = JUEGOS.reduce((t, j) => t + (bajadasDe(j) || 0), 0);
  const item = (icono, valor, texto) => `<div class="stat"><div class="stat-ico">${ico(icono)}</div><div><b>${valor}</b><small>${texto}</small></div></div>`;
  return `<section class="stats escalonar" aria-label="Estadísticas de la biblioteca">
    ${item('juego', JUEGOS.length, 'juegos disponibles')}
    ${item('favoritos', favs.length, favs.length === 1 ? 'favorito' : 'favoritos')}
    ${item('check', fin.length, fin.length === 1 ? 'descarga finalizada' : 'descargas finalizadas')}
    ${item('disco', espacio ? tamTexto(espacio) : '0 MB', 'ocupan tus descargas')}
    ${item('nube', Object.keys(assets).length ? totalBajadas.toLocaleString('es') : '—', 'descargas en GitHub')}
  </section>`;
}

function vistaInicio() {
  const orden = JUEGOS;
  const j = orden[destacado % orden.length];
  const minis = orden.map((g, i) => `<button class="mini" data-destacar="${i}" aria-current="${i === destacado}" aria-label="Destacar ${esc(g.nombre)}">${poster(g)}<i class="tiempo${config.rotar ? ' corre' : ''}"></i></button>`).join('');
  return `<section class="hero cambio" style="${estiloAcento(j)}" aria-label="Juego destacado">
      <div class="hero-arte${j.heroImg ? '' : ' compuesta'}" style="${arteFondo(j)}" role="img" aria-label="Imagen de ${esc(j.nombre)}"></div>
      <div class="hero-luz" aria-hidden="true"></div>
      <div class="hero-info">
        <div class="etiquetas"><span class="chip destacado">Destacado</span><span class="chip">${esc(j.genero)}</span><span class="chip plat">${esc(j.plataforma)}</span>${chipVersion(j)}${chipEstado(j.id)}</div>
        <h1>${esc(j.nombre)}</h1>
        <p>${esc(j.desc)}</p>
        <div class="acciones">${botonesBajar(j)}<a class="btn btn-sec" href="#/juego/${j.id}">Ver detalles</a>${botonFav(j, 'btn btn-sec btn-icono')}</div>
      </div>
      <div class="hero-mini" style="--rot:${ROTAR_MS}ms">${minis}</div>
    </section>
    ${stats()}
    <div class="seccion-cab"><div><h2>Todos los juegos</h2></div><a class="ver-todo" href="#/todos">Ver todos →</a></div>
    ${grilla(JUEGOS)}`;
}

function vistaLista(titulo, sub, lista, vacioHtml) {
  const filtrada = filtrar(lista);
  return `<div class="seccion-cab"><div><h1>${titulo}</h1><p>${sub}</p></div></div>
    ${lista.length ? barraFiltros(filtrada.length) : ''}
    ${!lista.length ? vacioHtml : filtrada.length ? grilla(filtrada) : sinResultados()}`;
}

function vistaDescargas() {
  const ids = Object.keys(descargas).filter(juego).sort((a, b) => descargas[b].fecha - descargas[a].fecha);
  const cuenta = e => ids.filter(id => estadoDe(id) === e).length;
  const espacio = ids.filter(id => estadoDe(id) === 'finalizada').reduce((t, id) => t + bytesDe(juego(id)), 0);
  const filas = ids.map((id, i) => {
    const j = juego(id), d = descargas[id], e = estadoDe(id);
    const listas = d.partes.filter(p => p === 'lista').length, total = d.partes.length;
    const pct = e === 'finalizada' ? 100 : Math.round(listas / total * 100);
    const bajando = d.partes.indexOf('bajando'), siguiente = d.partes.indexOf('nada');
    const partes = total > 1 ? `<div class="partes">${d.partes.map((p, k) => `<span class="parte ${p}">Parte ${k + 1}: ${p === 'lista' ? 'lista' : p === 'bajando' ? 'bajando' : 'pendiente'}</span>`).join('')}</div>` : '';
    let acc = '';
    if (e === 'pendiente') acc = enlace(j, 0, 'btn-prim btn-chico', total > 1 ? 'Empezar parte 1' : 'Empezar');
    else if (e === 'progreso') acc = (bajando >= 0 ? `<button class="btn btn-prim btn-chico" data-lista="${id}">${ico('check')}Ya terminó</button>${enlace(j, bajando, 'btn-sec btn-chico', 'Reintentar')}`
      : enlace(j, siguiente, 'btn-prim btn-chico', `Bajar parte ${siguiente + 1}`));
    else acc = enlace(j, 0, 'btn-sec btn-chico', 'Volver a descargar');
    acc += `<button class="btn btn-sec btn-chico" data-quitar="${id}">Quitar</button>`;
    const texto = e === 'finalizada' ? `${tamTexto(bytesDe(j))} · lista el ${new Date(d.fecha).toLocaleDateString('es')}`
      : e === 'progreso' ? (bajando >= 0 ? 'El navegador la está descargando: el avance exacto se ve en su barra de descargas.' : `Faltan ${total - listas} de ${total} partes.`)
      : 'En cola: empezala cuando quieras.';
    return `<article class="descarga" style="--i:${i}">
      <a href="#/juego/${id}" aria-label="${esc(j.nombre)}">${poster(j)}</a>
      <div><h3>${esc(j.nombre)} <span class="estado ${e}">${NOMBRE_ESTADO[e]}</span></h3>
        <div class="barra-prog${e === 'finalizada' ? ' lista' : ''}${bajando >= 0 ? ' activa' : ''}" role="progressbar" aria-label="Avance de ${esc(j.nombre)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${Math.max(pct, bajando >= 0 ? 6 : 0)}%"></i></div>
        <small>${pct}% · ${texto}</small>${partes}</div>
      <div class="descarga-acc">${acc}</div>
    </article>`;
  }).join('');
  const item = (icono, valor, txt) => `<div class="stat"><div class="stat-ico">${ico(icono)}</div><div><b>${valor}</b><small>${txt}</small></div></div>`;
  return `<div class="seccion-cab"><div><h1>Descargas</h1><p>Lo que bajaste desde MercaLauncher en este navegador.</p></div></div>
    <div class="resumen escalonar">${item('reloj', cuenta('pendiente'), 'pendientes')}${item('descargas', cuenta('progreso'), 'en progreso')}${item('check', cuenta('finalizada'), 'finalizadas')}${item('disco', tamTexto(espacio), 'espacio ocupado')}</div>
    <div class="aviso-info">${ico('info')}<div>Los archivos los descarga tu navegador directamente desde GitHub, así que <b>el avance exacto se ve en su barra de descargas</b> (Ctrl+J). Acá la barra avanza por partes: cuando una termine, tocá <b>Ya terminó</b>.</div></div>
    ${ids.length ? `<div class="descargas escalonar">${filas}</div>` : vacio('descargas', 'Todavía no hay descargas', 'Elegí un juego y tocá Descargar: lo vas a ver acá.', '<a class="btn btn-prim" href="#/todos">Explorar juegos</a>')}`;
}

function vistaJuego(id) {
  const j = juego(id);
  if (!j) return vacio('juego', 'Ese juego no existe', 'Puede que lo hayan quitado del launcher.', '<a class="btn btn-prim" href="#/todos">Ver todos los juegos</a>');
  const varias = j.archivos.length > 1, bajadas = bajadasDe(j);
  const dato = (t, v) => `<div class="dato"><small>${t}</small><b>${v}</b></div>`;
  return `<a class="volver" href="#/todos">${ico('flecha')}Todos los juegos</a>
    <section class="detalle cambio" style="${estiloAcento(j)}">
      <div class="hero-arte${j.heroImg ? '' : ' compuesta'}" style="${arteFondo(j)}" aria-hidden="true"></div>
      <div class="detalle-cuerpo">
        ${poster(j)}
        <div>
          <div class="etiquetas"><span class="chip">${esc(j.genero)}</span><span class="chip plat">${esc(j.plataforma)}</span>${chipVersion(j)}${chipEstado(j.id)}</div>
          <h1>${esc(j.nombre)}</h1>
          <p class="desc">${esc(j.desc)}</p>
          <div class="acciones">${botonesBajar(j)}${descargas[j.id] ? '' : `<button class="btn btn-sec" data-cola="${j.id}">${ico('reloj')}Descargar después</button>`}${botonFav(j, 'btn btn-sec btn-icono')}</div>
          ${varias ? `<div class="nota"><b>${j.archivos.length} partes:</b> guardalas en la misma carpeta y abrí la .001 con 7-Zip o WinRAR.</div>` : ''}
          ${j.nota ? `<div class="nota">${esc(j.nota)}</div>` : ''}
        </div>
      </div>
    </section>
    <div class="datos escalonar">${j.version ? dato('Versión', esc(j.version)) : ''}${dato('Tipo', esc(j.tipo))}${dato('Tamaño', tamTexto(bytesDe(j)))}${dato('Plataforma', esc(j.plataforma))}${dato('Archivos', j.archivos.length)}${dato('Descargas en GitHub', bajadas === null ? '—' : bajadas.toLocaleString('es'))}</div>
    ${j.capturas ? `<h2 class="sub">Capturas</h2><div class="capturas">${j.capturas.map(([src, texto]) => `<a href="${src}" target="_blank" rel="noopener"><img src="${src}" alt="${esc(texto)}" loading="lazy"></a>`).join('')}</div>` : ''}
    ${foroDeJuego(j)}`;
}

function vistaConfig() {
  const interruptor = (clave, titulo, texto) => `<div class="ajuste"><div><b id="aj-${clave}">${titulo}</b><small>${texto}</small></div>
    <button class="interruptor" role="switch" aria-checked="${config[clave]}" aria-labelledby="aj-${clave}" data-config="${clave}"></button></div>`;
  const boton = (titulo, texto, attr, label) => `<div class="ajuste"><div><b>${titulo}</b><small>${texto}</small></div><button class="btn btn-peligro btn-chico" ${attr}>${label}</button></div>`;
  return `<div class="seccion-cab"><div><h1>Configuración</h1><p>Se guarda solo en este navegador.</p></div></div>
    <div class="ajustes escalonar">
      ${interruptor('animaciones', 'Animaciones', 'Transiciones y efectos. Si tu sistema pide reducir el movimiento, se apagan igual.')}
      ${interruptor('rotar', 'Rotar el destacado', 'En Inicio, pasar solo al siguiente juego cada 8 segundos.')}
      ${boton('Favoritos', `Tenés ${favs.length} ${favs.length === 1 ? 'favorito' : 'favoritos'}.`, 'data-borrar="favs"', 'Borrar favoritos')}
      ${boton('Historial de descargas', 'Quita la lista de Descargas (no borra los archivos de tu PC).', 'data-borrar="descargas"', 'Borrar historial')}
    </div>`;
}

// ---------- navegación ----------
const ROTAR_MS = 8000;
const ruta = () => { const [, sec = 'inicio', id] = location.hash.split('/'); return { sec, id }; };
let ultimaRuta = '', soloHero = false;

function render() {
  const { sec, id } = ruta();
  const actual = sec === 'juego' ? null : sec;
  const activos = Object.keys(descargas).filter(k => estadoDe(k) === 'progreso' || estadoDe(k) === 'pendiente').length;
  $('#nav').innerHTML = SECCIONES.map(s => `${s.sep ? '<div class="nav-sep"></div>' : ''}<a class="nav-item" href="#/${s.id}" title="${s.nombre}" aria-label="${s.nombre}${s.id === 'descargas' && activos ? `, ${activos} activas` : ''}" ${s.id === actual ? 'aria-current="page"' : ''}>
      ${ico(s.id)}<span>${s.nombre}</span>${s.id === 'descargas' && activos ? `<b class="cuenta" aria-hidden="true">${activos}</b>` : ''}</a>`).join('');
  const fin = JUEGOS.filter(j => estadoDe(j.id) === 'finalizada');
  $('#lateralPie').innerHTML = `<b>${JUEGOS.length}</b> juegos · <b>${fin.length}</b> descargados<br>${tamTexto(fin.reduce((t, j) => t + bytesDe(j), 0))} en tus descargas`;

  const enBiblio = JUEGOS.filter(j => descargas[j.id]);
  const vistas = {
    inicio: vistaInicio,
    biblioteca: () => vistaLista('Biblioteca', 'Los juegos que descargaste o dejaste en cola.', enBiblio,
      vacio('biblioteca', 'Tu biblioteca está vacía', 'Cuando descargues un juego, aparece acá.', '<a class="btn btn-prim" href="#/todos">Explorar juegos</a>')),
    todos: () => vistaLista('Todos los juegos', `${JUEGOS.length} juegos para Windows y Android.`, JUEGOS, ''),
    favoritos: () => vistaLista('Favoritos', 'Tocá el corazón de un juego para guardarlo acá.', JUEGOS.filter(j => favs.includes(j.id)),
      vacio('favoritos', 'Sin favoritos por ahora', 'Marcá con el corazón los juegos que más te gustan.', '<a class="btn btn-prim" href="#/todos">Ver juegos</a>')),
    descargas: vistaDescargas,
    config: vistaConfig,
    juego: () => vistaJuego(id),
    foro: () => vistaForo(id),
  };
  const vista = $('#vista'), clave = location.hash || '#/inicio';
  const desplazamiento = scrollY;
  vista.innerHTML = (vistas[sec] || vistas.inicio)();
  if (clave !== ultimaRuta) { // otra sección: entra animada y arriba; si solo cambió un dato, queda donde estaba
    vista.classList.remove('vista-entra'); void vista.offsetWidth; vista.classList.add('vista-entra');
    if (ultimaRuta) scrollTo(0, 0);
    ultimaRuta = clave;
  } else { // mismo lugar: sin volver a animar (salvo el destacado, si cambió)
    vista.querySelectorAll('.escalonar').forEach(el => el.classList.remove('escalonar'));
    if (!soloHero) vista.querySelectorAll('.cambio').forEach(el => el.classList.remove('cambio'));
    scrollTo(0, desplazamiento);
  }
  soloHero = false;
  programarRotacion();
}

function destacar(i) {
  destacado = (i + JUEGOS.length) % JUEGOS.length;
  const enfocado = document.activeElement?.dataset?.destacar !== undefined;
  soloHero = true; // anima solo el destacado
  render();
  if (enfocado) $(`[data-destacar="${destacado}"]`)?.focus();
}
function programarRotacion() {
  clearTimeout(rotacion);
  const quieto = !config.rotar || !config.animaciones || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (ruta().sec !== 'inicio' || quieto) return;
  rotacion = setTimeout(() => { if (!$('.hero:hover') && !$('.hero :focus') && document.visibilityState === 'visible') destacar(destacado + 1); else programarRotacion(); }, ROTAR_MS);
}

function avisar(html) {
  const t = document.createElement('div');
  t.className = 'toast'; t.innerHTML = html;
  $('#avisos').append(t);
  setTimeout(() => { t.classList.add('sale'); setTimeout(() => t.remove(), 350); }, 6000);
}

// ---------- eventos ----------
document.addEventListener('click', e => {
  const el = e.target.closest('[data-bajar],[data-fav],[data-destacar],[data-filtro],[data-limpiar],[data-lista],[data-quitar],[data-cola],[data-config],[data-borrar]');
  if (!el) return;
  const d = el.dataset;
  if (d.bajar) { iniciarParte(d.bajar, +d.parte); return; } // el enlace sigue su curso: el navegador baja el archivo
  e.preventDefault();
  if (d.fav) alternarFav(d.fav);
  else if (d.destacar !== undefined) destacar(+d.destacar);
  else if (d.filtro) { filtros[d.filtro] = d.valor; render(); }
  else if (d.limpiar !== undefined) { Object.assign(filtros, { q: '', genero: '', plataforma: '' }); $('#buscar').value = ''; render(); }
  else if (d.lista) marcarLista(d.lista);
  else if (d.quitar) quitar(d.quitar);
  else if (d.cola) ponerEnCola(d.cola);
  else if (d.config) { config[d.config] = !config[d.config]; guardar('config', config); aplicarConfig(); render(); }
  else if (d.borrar && confirm(d.borrar === 'favs' ? '¿Borrar todos los favoritos?' : '¿Borrar el historial de descargas?')) {
    if (d.borrar === 'favs') { favs = []; guardar('favs', favs); } else { descargas = {}; guardar('descargas', descargas); }
    render();
  }
});
$('#buscar').addEventListener('input', e => {
  filtros.q = e.target.value.trim();
  if (!['todos', 'biblioteca', 'favoritos'].includes(ruta().sec)) location.hash = '#/todos'; else render();
});
document.addEventListener('keydown', e => {
  if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); $('#buscar').focus(); }
  if (e.key === 'Escape' && document.activeElement === $('#buscar')) { $('#buscar').value = ''; filtros.q = ''; render(); }
});
document.addEventListener('visibilitychange', programarRotacion);
const aplicarConfig = () => document.body.classList.toggle('sin-anim', !config.animaciones);
addEventListener('hashchange', render);
aplicarConfig();
addEventListener('DOMContentLoaded', render); // espera a foro.js
