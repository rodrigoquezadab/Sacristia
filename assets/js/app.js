// Sacristía · lógica común
// Celebración elegida: 'general' (Misa universal) o 'camino' (comunidades del Camino Neocatecumenal).
// Al entrar hay que elegir una; desde ahí solo se muestra lo de esa celebración, sin mezclarlas.

const MODOS = {
  general: { etiqueta: 'Misa universal', foto: 'assets/img/credencia/credencia-20260320-173108.jpg' },
  camino:  { etiqueta: 'Camino Neocatecumenal', foto: 'assets/img/credencia/credencia-20250524-183915.jpg' }
};

// Se pregunta en cada visita y se recuerda mientras la pestaña siga abierta
// Si el navegador bloquea sessionStorage, se usa window.name, que también dura lo que la pestaña
const leerEleccion = () => { try { return sessionStorage.getItem('sacristia-celebracion'); } catch (e) { return window.name.replace('sacristia-', ''); } };
const guardarEleccion = m => { try { sessionStorage.setItem('sacristia-celebracion', m); } catch (e) { window.name = 'sacristia-' + m; } };
const yaEligio = () => !!MODOS[leerEleccion()];
const getModo = () => yaEligio() ? leerEleccion() : 'general';

function elegirModo(m) {
  if (yaEligio() && m === getModo()) return document.querySelector('.puerta').close();
  guardarEleccion(m);
  location.reload();
}

// Deja solo lo de la celebración elegida: quita de las listas lo que es de la otra
// y usa el texto propio (porModo) cuando lo hay
function soloDeModo(x, modo = getModo()) {
  if (Array.isArray(x)) return x.filter(y => !(y && MODOS[y.modo] && y.modo !== modo)).map(y => soloDeModo(y, modo));
  if (!x || typeof x !== 'object') return x;
  const r = {};
  Object.entries({ ...x, ...((x.porModo || {})[modo]) }).forEach(([k, v]) => { if (k !== 'porModo') r[k] = soloDeModo(v, modo); });
  // Un elemento que se usa aquí, pero sin foto propia (la hostia en el Camino), conserva la que hay
  if (x.categoria && x.fotos && !r.fotos.length) r.fotos = x.fotos;
  return r;
}
const cargarDatos = n => fetch(`data/${n}.json?v=` + Date.now()).then(r => r.json()).then(d => soloDeModo(d));

// Entrada obligatoria: no se puede cerrar sin elegir
function abrirPuerta() {
  let d = document.querySelector('.puerta');
  if (!d) {
    d = el('dialog', 'puerta'); d.setAttribute('aria-labelledby', 'puerta-titulo');
    d.innerHTML = `<style>
      .puerta{position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:1rem;border:0;background:#FAF7F0;color:#1f2937;overflow:auto}
      .puerta::backdrop{background:#FAF7F0}
      .puerta-caja{min-height:100%;max-width:56rem;margin:auto;display:flex;flex-direction:column;justify-content:center;gap:1rem}
      .puerta h2{font-size:1.5rem;line-height:1.25;font-weight:700;color:#1E3A5F;text-align:center}
      .puerta-opciones{display:grid;gap:1rem}
      .puerta-opciones button{display:block;width:100%;border-radius:1rem;overflow:hidden;color:#fff;font-size:1.25rem;font-weight:700;box-shadow:0 2px 8px rgba(0,0,0,.2)}
      .puerta-opciones button:focus-visible{outline:4px solid #FACC15;outline-offset:2px}
      .puerta-opciones img{display:block;width:100%;height:26vh;object-fit:cover}
      .puerta-opciones span{display:block;padding:1rem}
      @media(min-width:640px){.puerta-opciones{grid-template-columns:1fr 1fr}.puerta-opciones img{height:45vh}.puerta h2{font-size:2rem}}
    </style><div class="puerta-caja"><h2 id="puerta-titulo">¿Qué celebración van a preparar?</h2><div class="puerta-opciones"></div></div>`;
    Object.entries(MODOS).forEach(([m, { etiqueta, foto }]) => {
      const b = el('button'); b.type = 'button'; b.style.background = m === 'camino' ? '#9A3412' : '#1E3A5F';
      const im = el('img'); im.src = foto; im.alt = ''; b.appendChild(im); b.appendChild(el('span', '', etiqueta));
      b.addEventListener('click', () => elegirModo(m)); d.querySelector('.puerta-opciones').appendChild(b);
    });
    d.addEventListener('close', () => { if (!yaEligio()) d.showModal(); else document.documentElement.style.overflow = ''; });
    document.body.appendChild(d);
  }
  document.documentElement.style.overflow = 'hidden';
  d.showModal();
}

// En el encabezado: qué celebración se está viendo y cómo cambiarla
function renderSelectorModo(cont) {
  const modo = getModo();
  cont.className = 'w-full sm:w-auto bg-white rounded-full pl-4 pr-1 py-1 flex items-center justify-between gap-3 text-sm';
  cont.appendChild(el('span', 'font-bold ' + (modo === 'camino' ? 'text-camino' : 'text-liturgia'), MODOS[modo].etiqueta));
  const b = el('button', 'rounded-full px-4 py-2 font-semibold text-white ' + (modo === 'camino' ? 'bg-camino' : 'bg-liturgia'), 'Cambiar');
  b.type = 'button'; b.setAttribute('aria-label', 'Cambiar de celebración'); b.addEventListener('click', abrirPuerta); cont.appendChild(b);
}

function el(tag, clase, texto) {
  const e = document.createElement(tag);
  if (clase) e.className = clase;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

// Nombre en latín y griego, con explicación breve
function bloqueLenguas(e) {
  const box = el('div', 'mt-2 text-sm space-y-0.5');
  if (e.latin) {
    const p = el('p');
    p.appendChild(el('span', 'text-xs font-semibold uppercase tracking-wide text-gray-500', 'Latín: '));
    p.appendChild(el('em', 'font-semibold text-gray-800', e.latin.termino));
    p.appendChild(el('span', 'text-gray-600', ' — ' + e.latin.explica));
    box.appendChild(p);
  }
  if (e.griego) {
    const p = el('p');
    p.appendChild(el('span', 'text-xs font-semibold uppercase tracking-wide text-gray-500', 'Griego: '));
    const g = el('span', 'font-semibold text-gray-800', e.griego.termino); g.lang = 'el';
    p.appendChild(g);
    p.appendChild(el('span', 'text-gray-600', ` (${e.griego.translit}) — ${e.griego.explica}`));
    box.appendChild(p);
  }
  return box;
}

// Raíz en la tradición judía, leída desde la fe de la Iglesia
// Gesto que se enseña junto al elemento (por ejemplo, la genuflexión ante el sagrario)
function bloqueGesto(e) {
  if (!e.gesto) return null;
  const box = el('div', 'mt-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm');
  box.appendChild(el('p', 'text-xs font-bold uppercase tracking-wide text-amber-800 mb-1', '🙏 ' + e.gesto.titulo));
  box.appendChild(el('p', '', e.gesto.texto));
  box.appendChild(parrafoFuente('text-xs text-gray-500 mt-1', e.gesto.fuente));
  return box;
}

function bloqueRaiz(e) {
  if (!e.raizJudia) return null;
  const box = el('div', 'mt-3 rounded-lg border border-sky-200 bg-sky-50 p-3 text-sm');
  box.appendChild(el('p', 'text-xs font-bold uppercase tracking-wide text-sky-800 mb-1', '✡︎ Raíz en la tradición judía'));
  box.appendChild(el('p', '', e.raizJudia.texto));
  box.appendChild(el('p', 'text-xs text-gray-500 mt-1', e.raizJudia.cita));
  return box;
}

const fotosDe = e => e.fotos || [];

// Las fotos una al lado de la otra
function bloqueFotos(fotos, clase = '') {
  const g = el('div', 'grid gap-1 ' + (fotos.length > 1 ? 'grid-cols-2 ' : '') + clase);
  fotos.forEach(f => {
    const fig = el('figure', 'min-w-0');
    const im = el('img', 'w-full object-cover ' + (fotos.length > 1 ? 'aspect-square' : 'aspect-[4/3]')); im.src = f.src; im.alt = f.pie; im.loading = 'lazy';
    const cap = el('figcaption', 'px-2 py-1.5 text-xs text-gray-600');
    cap.textContent = f.pie;
    fig.appendChild(im); fig.appendChild(cap); g.appendChild(fig);
  });
  return g;
}

// Los vasos son compartidos por todas las comunidades; los paños, de cada una
function etiquetaDe(de) {
  return de === 'todas' ? el('span', 'inline-block mt-0.5 mr-1 text-xs px-1.5 rounded bg-emerald-100 text-emerald-800', 'Compartido por todas las comunidades') : null;
}

// Fotos de detalle de un elemento guardado en la sacristía del Camino.
// Salen de data/sacristia.json; las ya confirmadas van primero.
function detallesDe(sacristia, id) {
  const r = [];
  ((sacristia && sacristia.lugares) || []).forEach(l => l.puntos.forEach(p => {
    if (!(p.elementosFicha || p.elementos).includes(id)) return;
    [...(p.fotosFicha || []), ...p.fotos].forEach(f => r.push({ ...f, lugar: l.id, verificar: p.verificar, de: p.de, fuera: p.fuera || '' }));
  }));
  return r.sort((a, b) => (!!a.fuera - !!b.fuera) || (a.verificar - b.verificar));
}

function bloqueDetalles(fotos) {
  if (!fotos.length || getModo() === 'general') return null;
  const box = el('div', 'mt-3 rounded-lg border border-orange-200 p-2');
  box.appendChild(el('p', 'text-xs font-bold uppercase tracking-wide text-camino mb-2', 'Guardado en la sacristía del Camino'));
  if (fotos[0].de) box.appendChild(el('p', 'text-xs text-gray-600 mb-2', fotos[0].de === 'todas' ? 'Compartidos por todas las comunidades.' : 'Los de estas fotos son de otras comunidades: pregunten antes de usarlos.'));
  const g = el('div', 'grid grid-cols-2 gap-2');
  fotos.forEach(f => {
    const a = el('a', 'block min-w-0'); a.href = f.src; a.target = '_blank'; a.rel = 'noopener'; a.title = 'Ver la foto en grande';
    const im = el('img', 'w-full aspect-[4/3] object-cover rounded'); im.src = f.src; im.alt = f.pie; im.loading = 'lazy';
    a.appendChild(im); a.appendChild(el('span', 'block mt-1 text-xs text-gray-600', f.pie));
    if (f.verificar) a.appendChild(el('span', 'inline-block mt-0.5 text-xs bg-amber-100 text-amber-800 px-1.5 rounded', '⚠️ Por confirmar'));
    if (f.fuera) a.appendChild(el('span', 'inline-block mt-0.5 text-xs bg-red-100 text-red-900 px-1.5 rounded', '❌ ' + f.fuera));
    g.appendChild(a);
  });
  box.appendChild(g);
  const v = el('a', 'inline-block mt-2 text-xs text-camino underline', 'Ver dónde está →'); v.href = 'sacristia.html#' + fotos[0].lugar;
  box.appendChild(v);
  return box;
}

// Cuánto llenar cada jarra: el color fuerte es el mínimo y el claro llega hasta el máximo indicado
// Cada celebración tiene su propio diagrama
const DIBUJO_BOTELLA = `<svg viewBox="0 0 200 100" class="mx-auto w-full max-w-[200px]" aria-hidden="true">
  <path d="M22 8h12v24c0 6 10 8 10 18v42a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4V50c0-10 10-12 10-18z" fill="#9F1239" stroke="#6B7280" stroke-width="2"/>
  <rect x="14" y="60" width="28" height="20" fill="#FAF7F0"/>
  <path d="M56 40h28m-8-7 9 7-9 7" fill="none" stroke="#374151" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  ${[0, 54].map(x => `<g transform="translate(${x} 0)"><path d="M96 30c0 26 8 36 21 36s21-10 21-36z" fill="#D1D5DB" stroke="#6B7280" stroke-width="2"/><ellipse cx="117" cy="30" rx="21" ry="6" fill="#9F1239" stroke="#6B7280" stroke-width="2"/><path d="M113 66h8l2 14c6 1 11 4 11 10h-34c0-6 5-9 11-10z" fill="#D1D5DB" stroke="#6B7280" stroke-width="2"/><ellipse cx="117" cy="73" rx="7" ry="4" fill="#9CA3AF" stroke="#6B7280" stroke-width="2"/></g>`).join('')}
</svg>`;
function bloqueCantidad(c) {
  if (Array.isArray(c)) {
    const varios = el('div');
    c.forEach(x => varios.appendChild(bloqueCantidad(x)));
    return varios.children.length ? varios : null;
  }
  if (!c) return null;
  const box = el('div', 'mt-3 rounded-lg border border-gray-200 bg-white p-3');
  box.appendChild(el('p', 'text-xs font-bold uppercase tracking-wide text-gray-600 mb-1', c.titulo));
  if (c.vino) {
    const v = el('div', 'mt-2 mb-3 text-center'), dib = el('div');
    dib.innerHTML = DIBUJO_BOTELLA; dib.setAttribute('role', 'img'); dib.setAttribute('aria-label', `${c.vino.nombre}. ${c.vino.texto}`);
    v.appendChild(dib); v.appendChild(el('p', 'mt-1 text-sm font-bold', c.vino.nombre)); v.appendChild(el('p', 'text-xs text-gray-700', c.vino.texto));
    box.appendChild(v);
  }
  if (c.intro) box.appendChild(el('p', 'my-2 text-sm', c.intro));
  const g = el('div', 'grid grid-cols-2 gap-3');
  c.niveles.forEach(n => {
    const col = el('div', 'min-w-0 text-center');
    const vaso = el('div', 'relative mx-auto w-14 h-24 rounded-b-xl rounded-t border-2 border-gray-500 bg-white overflow-hidden');
    vaso.setAttribute('role', 'img'); vaso.setAttribute('aria-label', `${n.nombre}: ${n.texto}`);
    const [claro, fuerte] = n.liquido === 'vino' ? ['#E9B8C0', '#9F1239'] : ['#D3ECFB', '#38A3DC'];
    [[n.max, claro], [n.min, fuerte]].forEach(([alto, color]) => { const f = el('div', 'absolute inset-x-0 bottom-0'); f.style.height = alto + '%'; f.style.background = color; vaso.appendChild(f); });
    col.appendChild(vaso);
    col.appendChild(el('p', 'mt-1 text-sm font-bold', n.nombre));
    col.appendChild(el('p', 'text-xs text-gray-700', n.texto));
    g.appendChild(col);
  });
  box.appendChild(g);
  if (c.nota) box.appendChild(el('p', 'mt-2 text-xs text-gray-700', c.nota));
  box.appendChild(parrafoFuente('mt-2 text-xs text-gray-500', c.fuente, 'Color fuerte: el mínimo. Color claro: hasta dónde se puede llenar. Fuente: '));
  return box;
}

// Cita con enlaces: cada documento nombrado lleva a su ficha en la página de fuentes
const DOCUMENTOS = [['IGMR', 'igmr'], ['Redemptionis Sacramentum', 'rs'], ['CIC', 'cic'], ['Catecismo', 'catecismo'], ['Estatutos del Camino Neocatecumenal', 'estatutos'], ['Benedicto XVI, 2012', 'benedicto-2012'], ['Carta de 2006', 'carta-2006'], ['McNamara, 2005', 'mcnamara-2005']];
function parrafoFuente(clase, texto, prefijo = 'Fuente: ', etiqueta = 'p') {
  const p = el(etiqueta, clase, prefijo);
  texto.split(new RegExp('(' + DOCUMENTOS.map(d => d[0]).join('|') + ')')).forEach(t => {
    const doc = DOCUMENTOS.find(d => d[0] === t);
    if (!doc) { p.appendChild(document.createTextNode(t)); return; }
    const a = el('a', 'underline hover:text-liturgia', t); a.href = 'fuentes.html#' + doc[1]; p.appendChild(a);
  });
  return p;
}

// ───── Visor: todas las fotos se pueden ampliar para ver los detalles ─────
// Basta tocar la foto. Si está dentro de un enlace, el texto lleva a la página y la foto se amplía.
const esArchivoFoto = a => /\.(jpe?g|png|webp)$/i.test(a.pathname || '');
const visor = (() => {
  const d = document.createElement('dialog');
  d.className = 'visor'; d.setAttribute('aria-label', 'Foto ampliada');
  d.innerHTML = `<style>
    .visor{position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#111;color:#fff}
    .visor[open]{display:flex;flex-direction:column}.visor::backdrop{background:#111}
    .visor-barra{display:flex;gap:.5rem;align-items:center;justify-content:flex-end;padding:.5rem}
    .visor-barra button{min-width:48px;height:48px;padding:0 .75rem;border-radius:.5rem;background:#374151;color:#fff;font-size:1.125rem;font-weight:700}
    .visor-barra button:disabled{opacity:.4}
    .visor-area{touch-action:pan-x pan-y;flex:1;min-height:0;overflow:auto;display:flex}
    .visor-marco{position:relative;margin:auto;flex:none}
    .visor-marco img{display:block;width:100%;height:100%;max-width:none;cursor:zoom-in}
    .visor-marco.ampliada img{cursor:zoom-out}
    .visor-num{position:absolute;transform:translate(-50%,-50%);width:28px;height:28px;border-radius:50%;background:#9A3412;border:2px solid #fff;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;pointer-events:none}
    .sin-numeros .visor-num{display:none}
    .visor-pie{padding:.5rem 1rem 1rem;text-align:center;font-size:1.125rem}
    main img,#hoja img{cursor:zoom-in}
  </style>
  <div class="visor-barra"><button type="button" data-v="num">Quitar números</button><button type="button" data-v="menos" aria-label="Alejar">−</button><button type="button" data-v="mas" aria-label="Acercar">+</button><button type="button" data-v="cerrar" aria-label="Cerrar">✕</button></div>
  <div class="visor-area"><div class="visor-marco"><img alt=""></div></div><p class="visor-pie"></p>`;
  document.body.appendChild(d);
  const $ = s => d.querySelector(s), area = $('.visor-area'), marco = $('.visor-marco'), foto = $('img'), num = $('[data-v=num]');
  let zoom = 1; const MAX = 5;

  // Cambia el tamaño sin perder el punto que se está mirando
  function ajustar(z, punto) {
    const r = marco.getBoundingClientRect(), a = area.getBoundingClientRect();
    const px = punto ? punto.x : a.left + a.width / 2, py = punto ? punto.y : a.top + a.height / 2;
    const fx = r.width ? (px - r.left) / r.width : .5, fy = r.height ? (py - r.top) / r.height : .5;
    zoom = Math.min(MAX, Math.max(1, z));
    const base = Math.min(a.width / foto.naturalWidth, a.height / foto.naturalHeight) || 1;
    marco.style.width = foto.naturalWidth * base * zoom + 'px'; marco.style.height = foto.naturalHeight * base * zoom + 'px';
    marco.classList.toggle('ampliada', zoom > 1);
    const n = marco.getBoundingClientRect();
    area.scrollLeft += n.left + n.width * fx - px; area.scrollTop += n.top + n.height * fy - py;
    $('[data-v=menos]').disabled = zoom <= 1; $('[data-v=mas]').disabled = zoom >= MAX;
  }

  function abrir(img) {
    marco.querySelectorAll('.visor-num').forEach(x => x.remove()); d.classList.remove('sin-numeros');
    // Si la foto tiene números encima, también se ven en grande
    const marcas = [...img.parentElement.children].filter(x => x !== img && /%$/.test(x.style.left) && /^\d+$/.test(x.textContent.trim()));
    marcas.forEach(m => { const s = el('span', 'visor-num', m.textContent.trim()); s.style.left = m.style.left; s.style.top = m.style.top; marco.appendChild(s); });
    num.hidden = !marcas.length; num.textContent = 'Quitar números';
    $('.visor-pie').textContent = img.alt; foto.alt = img.alt;
    foto.onload = () => ajustar(1); foto.src = img.currentSrc || img.src;
    d.showModal(); document.documentElement.style.overflow = 'hidden';
    if (foto.complete && foto.naturalWidth) ajustar(1);
    history.pushState({ visor: true }, ''); // el botón «atrás» del teléfono cierra la foto
  }
  const cerrar = () => { if (history.state && history.state.visor) history.back(); else d.close(); };
  window.addEventListener('popstate', () => { if (d.open) d.close(); });
  d.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
  d.addEventListener('cancel', e => { e.preventDefault(); cerrar(); });
  d.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cerrar(); } });
  d.addEventListener('click', e => {
    const v = e.target.dataset.v;
    if (v === 'cerrar') cerrar();
    else if (v === 'mas') ajustar(zoom * 1.6);
    else if (v === 'menos') ajustar(zoom / 1.6);
    else if (v === 'num') num.textContent = d.classList.toggle('sin-numeros') ? 'Ver números' : 'Quitar números';
    else if (e.target === foto) ajustar(zoom > 1 ? 1 : 2.5, { x: e.clientX, y: e.clientY });
    else if (e.target === area) cerrar();
  });
  window.addEventListener('resize', () => { if (d.open) ajustar(zoom); });
  // Separar o juntar dos dedos para acercar o alejar
  let gesto = null;
  const dedos = t => ({ largo: Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY), punto: { x: (t[0].clientX + t[1].clientX) / 2, y: (t[0].clientY + t[1].clientY) / 2 } });
  area.addEventListener('touchstart', e => { gesto = e.touches.length === 2 ? { largo: dedos(e.touches).largo, zoom } : null; }, { passive: true });
  area.addEventListener('touchmove', e => {
    if (!gesto || e.touches.length !== 2) return;
    e.preventDefault(); const n = dedos(e.touches); ajustar(gesto.zoom * n.largo / gesto.largo, n.punto);
  }, { passive: false });
  area.addEventListener('touchend', e => { if (e.touches.length < 2) gesto = null; });
  return { abrir, d };
})();

document.addEventListener('click', e => {
  if (e.target.closest('.visor, .puerta') || e.ctrlKey || e.metaKey) return;
  const enlace = e.target.closest('a');
  const img = e.target.matches('img') ? e.target : enlace && esArchivoFoto(enlace) ? enlace.querySelector('img') : null;
  if (!img) return;
  e.preventDefault(); e.stopPropagation(); visor.abrir(img);
}, true);

// Con teclado: las fotos que no están en un enlace también se abren con Enter
const conTeclado = img => { if (!img.closest('.visor, a, button')) { img.tabIndex = 0; img.setAttribute('role', 'button'); img.setAttribute('aria-label', 'Ampliar la foto: ' + img.alt); } };
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('img')) { e.preventDefault(); visor.abrir(e.target); } });
document.querySelectorAll('img').forEach(conTeclado);
new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => {
  if (n.nodeType !== 1) return;
  if (n.matches('img')) conTeclado(n); else n.querySelectorAll('img').forEach(conTeclado);
}))).observe(document.body, { childList: true, subtree: true });

// Lo que es de una sola celebración (data-solo) se quita en la otra
document.querySelectorAll('[data-solo]').forEach(x => { if (x.dataset.solo !== getModo()) x.remove(); });
if (getModo() === 'camino') document.querySelector('header').classList.replace('bg-liturgia', 'bg-camino');
renderSelectorModo(document.getElementById('selector-modo'));
if (!yaEligio()) abrirPuerta();
