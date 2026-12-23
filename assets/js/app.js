// Sacristía · lógica común
// Modo de vista: 'ambos' (por defecto), 'general' (Misa universal) o 'camino' (comunidades del Camino Neocatecumenal).
// La base es siempre la misma: la norma general de la Iglesia. El modo solo decide qué se destaca.

const MODOS = {
  ambos:   { etiqueta: 'Ambos', corta: 'Ambos' },
  general: { etiqueta: 'Misa universal', corta: 'Misa universal' },
  camino:  { etiqueta: 'Camino Neocatecumenal', corta: 'Camino' }
};

function getModo() {
  const m = localStorage.getItem('sacristia-modo');
  return MODOS[m] ? m : 'ambos';
}

function setModo(m) {
  localStorage.setItem('sacristia-modo', m);
  document.dispatchEvent(new CustomEvent('modo-cambiado', { detail: m }));
}

function renderSelectorModo(contenedor) {
  const actual = getModo();
  contenedor.innerHTML = '';
  contenedor.setAttribute('role', 'radiogroup');
  contenedor.setAttribute('aria-label', 'Modo de vista');
  Object.entries(MODOS).forEach(([clave, { etiqueta, corta }]) => {
    const b = document.createElement('button');
    b.type = 'button';
    // En el teléfono se usa la etiqueta corta para que quepa en una línea
    b.appendChild(el('span', 'sm:hidden', corta));
    b.appendChild(el('span', 'hidden sm:inline', etiqueta));
    b.setAttribute('aria-label', etiqueta);
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', clave === actual);
    b.className = 'px-2 sm:px-3 py-1.5 text-xs sm:text-sm whitespace-nowrap rounded-full transition ' + (clave === actual
      ? (clave === 'camino' ? 'bg-camino text-white' : 'bg-liturgia text-white')
      : 'text-gray-700 hover:bg-gray-200');
    b.addEventListener('click', () => { setModo(clave); renderSelectorModo(contenedor); });
    contenedor.appendChild(b);
  });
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

// Fotos de un elemento según el modo: en «Ambos», las dos presentaciones;
// en un solo modo, la suya (o la otra, etiquetada, si no hay foto propia)
function fotosDe(e, modo = getModo()) {
  const todas = e.fotos || [];
  if (modo === 'ambos') return todas;
  const propias = todas.filter(f => f.modo === modo);
  return propias.length || modo === 'general' ? propias : todas;
}

function etiquetaModo(modo) {
  return el('span', 'inline-block text-xs font-semibold px-2 py-0.5 rounded-full ' + (modo === 'camino' ? 'bg-orange-100 text-camino' : 'bg-blue-100 text-liturgia'), modo === 'camino' ? 'Camino' : 'Misa universal');
}

// Las fotos una al lado de la otra, cada una con su etiqueta
function bloqueFotos(fotos, clase = '') {
  const g = el('div', 'grid gap-1 ' + (fotos.length > 1 ? 'grid-cols-2 ' : '') + clase);
  fotos.forEach(f => {
    const fig = el('figure', 'min-w-0');
    const im = el('img', 'w-full object-cover ' + (fotos.length > 1 ? 'aspect-square' : 'aspect-[4/3]')); im.src = f.src; im.alt = f.pie; im.loading = 'lazy';
    const cap = el('figcaption', 'px-2 py-1.5 text-xs text-gray-600');
    cap.appendChild(etiquetaModo(f.modo)); cap.appendChild(el('span', 'block mt-1', f.pie));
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
    const varios = el('div'), modo = getModo();
    c.filter(x => modo === 'ambos' || x.modo === modo).forEach(x => varios.appendChild(bloqueCantidad(x)));
    return varios.children.length ? varios : null;
  }
  if (!c) return null;
  const box = el('div', 'mt-3 rounded-lg border border-gray-200 bg-white p-3');
  box.appendChild(el('p', 'text-xs font-bold uppercase tracking-wide text-gray-600 mb-1', c.titulo));
  if (c.modo) box.appendChild(etiquetaModo(c.modo));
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
// Cada foto lleva una lupa. Las que son enlace o alternativa del quiz se amplían solo desde la lupa.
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
    .visor-area{flex:1;min-height:0;overflow:auto;display:flex}
    .visor-marco{position:relative;margin:auto;flex:none}
    .visor-marco img{display:block;width:100%;height:100%;max-width:none;cursor:zoom-in}
    .visor-marco.ampliada img{cursor:zoom-out}
    .visor-num{position:absolute;transform:translate(-50%,-50%);width:28px;height:28px;border-radius:50%;background:#9A3412;border:2px solid #fff;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;pointer-events:none}
    .sin-numeros .visor-num{display:none}
    .visor-pie{padding:.5rem 1rem 1rem;text-align:center;font-size:1.125rem}
    .con-lupa{position:relative;display:block}
    .lupa{position:absolute;right:4px;bottom:4px;z-index:5;width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.92);box-shadow:0 1px 4px rgba(0,0,0,.5);color:#111;font-size:20px;line-height:44px;text-align:center;cursor:zoom-in}
    .lupa-txt{display:none}
    .chica>.lupa{position:static;display:block;width:100%;height:44px;margin-top:2px;border-radius:.375rem;background:#1E3A5F;color:#fff;box-shadow:none;font-size:16px;font-weight:700}
    .chica>.lupa>.lupa-txt{display:inline;margin-left:.35rem}
    #portada .lupa{top:4px;bottom:auto}
    .con-lupa>img{cursor:zoom-in}a .con-lupa>img,button .con-lupa>img{cursor:pointer}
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
    const base = img.closest('.con-lupa') || img;
    const marcas = [...base.parentElement.children].filter(x => x !== base && /%$/.test(x.style.left) && /^\d+$/.test(x.textContent.trim()));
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
  return { abrir, d };
})();

// En las fotos chicas la lupa pasa a ser un botón ancho con texto, debajo de la foto, para quien ve poco
const textoLupa = l => { l.appendChild(el('span', 'lupa-txt', 'Ampliar')); return l; };
const medirFotos = new ResizeObserver(es => es.forEach(({ target: c }) => {
  if (c.offsetWidth && !c.closest('#portada')) c.classList.toggle('chica', c.offsetWidth < 230);
}));
function ponerLupa(img) {
  if (img.closest('.visor') || img.closest('.con-lupa')) return;
  // Los márgenes pasan al contenedor para que la lupa quede justo sobre la foto
  const cont = el('span', 'con-lupa'), margenes = [...img.classList].filter(c => /^-?m[trblxy]?-/.test(c));
  margenes.forEach(c => { img.classList.remove(c); cont.classList.add(c); });
  if (!img.classList.contains('w-full')) cont.style.width = 'fit-content';
  img.replaceWith(cont); cont.appendChild(img);
  const enlace = img.closest('a'), boton = img.closest('button');
  if (enlace && esArchivoFoto(enlace)) { const s = textoLupa(el('span', 'lupa', '🔍')); s.setAttribute('aria-hidden', 'true'); cont.appendChild(s); medirFotos.observe(cont); return; }
  const dentro = enlace || boton, l = textoLupa(el(dentro ? 'span' : 'button', 'lupa', '🔍'));
  if (dentro) { l.setAttribute('role', 'button'); l.tabIndex = 0; } else l.type = 'button';
  l.setAttribute('aria-label', 'Ampliar la foto'); l.title = 'Ampliar la foto';
  // La alternativa del quiz se desactiva al responder: su lupa va afuera para que siga funcionando
  if (boton) { l._foto = img; boton.parentElement.classList.add('con-lupa'); boton.after(l); medirFotos.observe(boton.parentElement); } else { cont.appendChild(l); medirFotos.observe(cont); }
}

document.addEventListener('click', e => {
  if (e.target.closest('.visor') || e.ctrlKey || e.metaKey) return;
  const lupa = e.target.closest('.lupa'), enlace = e.target.closest('a');
  let img = lupa ? lupa._foto || lupa.parentElement.querySelector('img') : null;
  if (!img && enlace && esArchivoFoto(enlace)) img = enlace.querySelector('img');
  if (!img && e.target.matches('.con-lupa > img') && !enlace && !e.target.closest('button')) img = e.target;
  if (!img) return;
  e.preventDefault(); e.stopPropagation(); visor.abrir(img);
}, true);
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('span.lupa')) { e.preventDefault(); e.target.click(); } });

document.querySelectorAll('img').forEach(ponerLupa);
new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => {
  if (n.nodeType !== 1 || !n.isConnected) return;
  if (n.matches('img')) ponerLupa(n); else n.querySelectorAll('img').forEach(ponerLupa);
}))).observe(document.body, { childList: true, subtree: true });
