// Foro de MercaLauncher (el mismo archivo en la web y en el launcher de escritorio).
// Los temas son las Issues del repositorio en GitHub: leer no pide cuenta; para escribir se abre GitHub.
// Rutas: #/foro, #/foro/<sección>, #/foro/<id de juego>, #/foro/<número de tema>
// Moderar: cerrar, bloquear o borrar la Issue en GitHub; con la etiqueta «oculto» deja de verse acá.
'use strict';

const FORO_REPO = 'ElMerca97/MercaLauncher';
const FORO_API = `https://api.github.com/repos/${FORO_REPO}/issues`;
const FORO_WEB = `https://github.com/${FORO_REPO}/issues`;
// cada sección es una etiqueta y una plantilla de .github/ISSUE_TEMPLATE
const FORO_SECCIONES = [
  { id: 'general', nombre: 'General', texto: 'Charla sobre los juegos y el launcher.' },
  { id: 'ayuda', nombre: 'Ayuda y errores', texto: 'Algo no anda o no sabés cómo seguir.' },
  { id: 'ideas', nombre: 'Ideas', texto: 'Qué te gustaría que tenga un juego.' },
  { id: 'jugadores', nombre: 'Buscar jugadores', texto: 'Armá partida para los juegos en línea.' },
];
ICONOS.foro = 'M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z';
ICONOS.refrescar = 'M21 12a9 9 0 1 1-2.6-6.4M21 4v5h-5';
ICONOS.salir = 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5';

// ---------- lectura (con copia de 1 minuto: GitHub permite 60 consultas por hora sin cuenta) ----------
const FORO_FRESCO = 60000;
const foroDatos = {}; // ruta de la API -> { datos, fecha, error, cargando }
function foroPedir(donde, forzar = false) {
  const g = foroDatos[donde] || (foroDatos[donde] = { fecha: 0, ...guardadoForo(donde) });
  if (g.cargando || (!forzar && Date.now() - Math.max(g.fecha, g.intento || 0) < FORO_FRESCO)) return g;
  g.cargando = true; g.intento = Date.now();
  fetch(FORO_API + donde, { headers: { Accept: 'application/vnd.github+json' } }).then(async (r) => {
    if (r.status === 403 || r.status === 429) {
      const min = Math.ceil((+r.headers.get('x-ratelimit-reset') * 1000 - Date.now()) / 60000);
      throw Error(`Se hicieron muchas consultas seguidas. Probá de nuevo en ${min > 0 && min <= 60 ? min : 'unos'} minutos.`);
    }
    if (r.status === 404 || r.status === 410) throw Error('Ese tema ya no existe.');
    if (!r.ok) throw Error('GitHub no respondió bien. Probá de nuevo en un rato.');
    g.datos = await r.json(); g.fecha = Date.now(); g.error = '';
    try { sessionStorage.setItem('ml.foro' + donde, JSON.stringify({ datos: g.datos, fecha: g.fecha })); } catch { /* sin lugar: queda en memoria */ }
  }).catch((e) => { g.error = e instanceof TypeError ? 'No se pudo conectar con el foro. Revisá tu internet.' : e.message; })
    .finally(() => { g.cargando = false; if (['foro', 'juego'].includes(ruta().sec)) render(); });
  return g;
}
function guardadoForo(donde) { try { return JSON.parse(sessionStorage.getItem('ml.foro' + donde)) || {}; } catch { return {}; } }
// shortcut: se ven los 100 temas con actividad más reciente; agregar páginas cuando el foro los pase
const FORO_LISTA = '?state=all&sort=updated&per_page=100';

// ---------- texto de la gente: se escapa todo y después se arman solo enlaces, imágenes de GitHub, negrita y código ----------
function foroTexto(t) {
  const piezas = []; // enlaces e imágenes ya armados: se guardan aparte para que el formato no los toque
  const aparte = (html) => `\u0000${piezas.push(html) - 1}\u0000`;
  const foto = (u) => aparte(`<a href="${u}" target="_blank" rel="noopener noreferrer"><img src="${u}" alt="Imagen del mensaje" loading="lazy"></a>`);
  const DE_GITHUB = 'https:\\/\\/(?:github\\.com\\/user-attachments\\/assets|user-images\\.githubusercontent\\.com)\\/[\\w\\/.-]+';
  return esc(String(t ?? '').replace(/\u0000/g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/\r/g, '').trim())
    .replace(new RegExp(`!\\[[^\\]\\n]*\\]\\((${DE_GITHUB})\\)`, 'g'), (_, u) => foto(u))
    .replace(new RegExp(`&lt;img [^\\n]*?src=&quot;(${DE_GITHUB})&quot;[^\\n]*?&gt;`, 'g'), (_, u) => foto(u))
    .replace(/https:\/\/[^\s<>()\[\]\u0000]+/g, (u) => {
      const fin = /(?:&(?:quot|#39|lt|gt);.*|[.,;:!?*`]+)$/.exec(u)?.[0] || '', limpio = u.slice(0, u.length - fin.length);
      return aparte(`<a href="${limpio}" target="_blank" rel="noopener noreferrer nofollow">${limpio}</a>`) + fin;
    })
    .replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>').replace(/`([^`\n]+)`/g, '<code>$1</code>')
    .replace(/\u0000(\d+)\u0000/g, (_, k) => piezas[k]);
}
// las plantillas de GitHub guardan «### Juego\n\n…\n\n### Mensaje\n\n…»
function foroPartes(cuerpo) {
  const m = /^### Juego\s*\n+([^\n]*)\n+### Mensaje\s*\n+([\s\S]*)$/.exec(String(cuerpo ?? '').replace(/\r/g, ''));
  return m ? { juego: /^_No response_$/.test(m[1].trim()) ? '' : m[1].trim(), mensaje: m[2] } : { juego: '', mensaje: cuerpo || '' };
}
const foroLlave = (s) => normal(s).replace(/\(.*?\)/g, '').replace(/[^a-z0-9]/g, '');
const foroJuego = (nombre) => nombre && JUEGOS.find((j) => foroLlave(j.nombre) === foroLlave(nombre));
function foroTema(i) {
  const p = foroPartes(i.body), etiquetas = (i.labels || []).map((l) => l.name);
  return { n: +i.number, titulo: i.title, autor: i.user, rol: i.author_association, fecha: i.created_at, movido: i.updated_at, respuestas: +i.comments || 0, cerrado: i.state === 'closed', bloqueado: !!i.locked,
    oculto: etiquetas.includes('oculto'), seccion: FORO_SECCIONES.find((s) => etiquetas.includes(s.id)) || FORO_SECCIONES[0], juego: foroJuego(p.juego), mensaje: p.mensaje };
}
const foroTemas = (datos) => (datos || []).filter((i) => !i.pull_request).map(foroTema).filter((t) => !t.oculto);

// ---------- piezas ----------
function foroHace(f) {
  const s = (Date.now() - new Date(f)) / 1000;
  if (!(s >= 0)) return 'recién';
  for (const [seg, uno, varios] of [[2592000, 'un mes', 'meses'], [86400, 'un día', 'días'], [3600, 'una hora', 'horas'], [60, 'un minuto', 'minutos']])
    if (s >= seg) { const k = Math.floor(s / seg); return `hace ${k === 1 ? uno : `${k} ${varios}`}`; }
  return 'recién';
}
const foroAvatar = (u) => (/^https:\/\/avatars\.githubusercontent\.com\//.test(u?.avatar_url) ? `<img class="foro-avatar" src="${esc(u.avatar_url)}" alt="" loading="lazy">` : `<span class="foro-avatar">${ico('foro')}</span>`);
const foroAutor = (u, rol) => `<b>${esc(u?.login || 'usuario borrado')}</b>${rol === 'OWNER' ? ' <span class="chip destacado">Desarrollador</span>' : ''}`;
const foroNuevo = (sec, j, texto = 'Abrir un tema', clase = 'btn-prim') =>
  `<a class="btn ${clase}" target="_blank" rel="noopener" href="${esc(`${FORO_WEB}/new?template=${sec}.yml${j ? '&juego=' + encodeURIComponent(j.nombre) : ''}`)}">${ico('foro')}${texto}</a>`;
const foroAviso = `<div class="aviso-info">${ico('info')}<div>Leer es libre. Para <b>escribir</b> se abre GitHub en el navegador y hace falta una cuenta gratis ahí. Lo que publiques lo ve todo el mundo: no pongas datos personales.</div></div>`;
const foroError = (g) => (g.error ? `<div class="aviso-info foro-error">${ico('info')}<div>${esc(g.error)}${g.datos ? ' Mientras tanto se muestra lo último que se leyó.' : ''}</div><button class="btn btn-sec btn-chico" data-foro-refrescar>Reintentar</button></div>` : '');
const foroCargando = '<div class="cargando"><i></i>Cargando el foro…</div>';
const foroFila = (t) => `<a class="foro-fila" href="#/foro/${t.n}">${foroAvatar(t.autor)}
    <div><h3>${esc(t.titulo)}</h3><small>${foroAutor(t.autor, t.rol)} · ${foroHace(t.movido)}</small>
      <div class="etiquetas"><span class="chip">${t.seccion.nombre}</span>${t.juego ? `<span class="chip plat">${esc(t.juego.nombre)}</span>` : ''}${t.cerrado ? '<span class="estado finalizada">Cerrado</span>' : ''}</div></div>
    <span class="foro-cuenta"><b>${t.respuestas}</b>${t.respuestas === 1 ? 'respuesta' : 'respuestas'}</span></a>`;

// ---------- vistas ----------
function vistaForo(id) {
  if (/^\d+$/.test(id || '')) return vistaTema(+id);
  const g = foroPedir(FORO_LISTA), sec = FORO_SECCIONES.find((s) => s.id === id), j = !sec && juego(id);
  const todos = foroTemas(g.datos), lista = todos.filter((t) => (sec ? t.seccion === sec : j ? t.juego === j : true));
  const pastilla = (ir, nombre, on) => `<a class="pastilla" href="#/foro${ir ? '/' + ir : ''}" ${on ? 'aria-current="true"' : ''}>${esc(nombre)}</a>`;
  return `<div class="seccion-cab"><div><h1>Foro${j ? `: ${esc(j.nombre)}` : ''}</h1><p>${sec ? sec.texto : 'Preguntá, contá errores, proponé ideas o buscá con quién jugar.'}</p></div>
      <div class="foro-acc"><button class="btn btn-sec btn-icono" data-foro-refrescar aria-label="Actualizar el foro" title="Actualizar" ${g.cargando ? 'disabled' : ''}>${ico('refrescar')}</button>${foroNuevo(sec ? sec.id : 'general', j)}</div></div>
    ${foroAviso}
    <nav class="filtros" aria-label="Secciones del foro"><div class="filtro"><span>Sección</span>${pastilla('', 'Todas', !sec && !j)}${FORO_SECCIONES.map((s) => pastilla(s.id, s.nombre, s === sec)).join('')}</div>
      <div class="filtro"><span>Juego</span>${JUEGOS.map((k) => pastilla(k.id, k.nombre, k === j)).join('')}</div></nav>
    ${foroError(g)}
    ${lista.length ? `<div class="foro-lista escalonar">${lista.map(foroFila).join('')}</div>` : g.datos ? vacio('foro', 'Todavía no hay temas acá', 'Sé quien abre el primero.', foroNuevo(sec ? sec.id : 'general', j)) : g.error ? '' : foroCargando}`;
}

function vistaTema(n) {
  const volver = `<a class="volver" href="#/foro">${ico('flecha')}Volver al foro</a>`;
  const g = foroPedir('/' + n), i = g.datos;
  if (!i) return volver + (g.error ? foroError(g) : foroCargando);
  const t = foroTema(i);
  if (i.pull_request || t.oculto) return volver + vacio('foro', 'Ese tema ya no existe', 'Puede que lo hayan quitado.');
  const r = t.respuestas || g.cargando ? foroPedir(`/${n}/comments?per_page=100`) : { datos: [] };
  const post = (autor, rol, fecha, texto) => `<article class="foro-post">${foroAvatar(autor)}<div><small>${foroAutor(autor, rol)} · ${foroHace(fecha)}</small><div class="foro-texto">${foroTexto(texto) || '<i>Sin texto.</i>'}</div></div></article>`;
  const url = `${FORO_WEB}/${n}`;
  return `${volver}
    <div class="seccion-cab"><div><h1>${esc(t.titulo)}</h1><div class="etiquetas"><a class="chip" href="#/foro/${t.seccion.id}">${t.seccion.nombre}</a>${t.juego ? `<a class="chip plat" href="#/foro/${t.juego.id}">${esc(t.juego.nombre)}</a>` : ''}${t.cerrado ? '<span class="estado finalizada">Cerrado</span>' : ''}</div></div>
      <div class="foro-acc"><button class="btn btn-sec btn-icono" data-foro-refrescar aria-label="Actualizar el tema" title="Actualizar" ${g.cargando ? 'disabled' : ''}>${ico('refrescar')}</button></div></div>
    ${foroError(g)}
    ${post(t.autor, t.rol, t.fecha, t.mensaje)}
    <h2 class="sub">${t.respuestas ? `${t.respuestas} ${t.respuestas === 1 ? 'respuesta' : 'respuestas'}` : 'Sin respuestas todavía'}</h2>
    ${foroError(r)}${(r.datos || []).map((c) => post(c.user, c.author_association, c.created_at, c.body)).join('') || (r.cargando ? foroCargando : '')}
    ${t.respuestas > 100 ? `<p class="nada">Se muestran las primeras 100. <a href="${url}" target="_blank" rel="noopener">Ver todas en GitHub</a></p>` : ''}
    ${t.bloqueado ? '<p class="nada">Este tema no recibe más respuestas.</p>' : `<div class="foro-responder"><a class="btn btn-prim" target="_blank" rel="noopener" href="${url}#issuecomment-new">${ico('salir')}Responder en GitHub</a><small>Hace falta una cuenta gratis de GitHub. Cuando vuelvas, tu respuesta aparece acá.</small></div>`}`;
}

// en la ficha de cada juego: sus últimos temas
function foroDeJuego(j) {
  const temas = foroTemas(foroPedir(FORO_LISTA).datos).filter((t) => t.juego === j);
  return `<h2 class="sub">Foro de ${esc(j.nombre)}</h2>
    ${temas.length ? `<div class="foro-lista">${temas.slice(0, 3).map(foroFila).join('')}</div>` : '<p class="nada">Todavía nadie abrió un tema sobre este juego.</p>'}
    <div class="acciones foro-pie"><a class="btn btn-sec btn-chico" href="#/foro/${j.id}">${ico('foro')}Ver el foro</a>${foroNuevo('ayuda', j, 'Contar un error', 'btn-sec btn-chico')}${foroNuevo('ideas', j, 'Proponer una idea', 'btn-sec btn-chico')}</div>`;
}

// ---------- eventos ----------
function foroRefrescar() {
  const { sec, id } = ruta();
  if (sec !== 'foro') return;
  if (/^\d+$/.test(id || '')) { foroPedir('/' + id, true); foroPedir(`/${id}/comments?per_page=100`, true); } else foroPedir(FORO_LISTA, true);
  render();
}
document.addEventListener('click', (e) => { if (e.target.closest('[data-foro-refrescar]')) foroRefrescar(); });
// al volver de escribir en GitHub se lee de nuevo (si no se acaba de leer)
addEventListener('focus', () => { const u = Object.values(foroDatos).map((g) => g.intento || 0); if (ruta().sec === 'foro' && Date.now() - Math.max(0, ...u) > 15000) foroRefrescar(); });
