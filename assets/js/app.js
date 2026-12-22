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

async function cargarTemas() {
  const r = await fetch('data/temas.json?v=' + Date.now());
  if (!r.ok) throw new Error('No se pudo cargar data/temas.json');
  return (await r.json()).temas;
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
  box.appendChild(el('p', 'text-xs text-gray-500 mt-1', e.gesto.fuente));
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

// De quién es lo guardado: de todas las comunidades, de una, o por confirmar
function etiquetaDe(de) {
  if (!de) return null;
  const [t, c] = de === 'todas' ? ['Compartido por todas las comunidades', 'bg-emerald-100 text-emerald-800']
    : de === 'pendiente' ? ['Falta saber de qué comunidad es', 'bg-amber-100 text-amber-800']
    : ['De la ' + de, 'bg-orange-100 text-camino'];
  return el('span', 'inline-block mt-0.5 mr-1 text-xs px-1.5 rounded ' + c, t);
}

// Fotos de detalle de un elemento guardado en la sacristía del Camino.
// Salen de data/sacristia.json; las ya confirmadas van primero.
function detallesDe(sacristia, id) {
  const r = [];
  ((sacristia && sacristia.lugares) || []).forEach(l => l.puntos.forEach(p => {
    if (!(p.elementosFicha || p.elementos).includes(id)) return;
    [...(p.fotosFicha || []), ...p.fotos].forEach(f => r.push({ ...f, lugar: l.id, verificar: p.verificar, de: p.de }));
  }));
  return r.sort((a, b) => a.verificar - b.verificar);
}

function bloqueDetalles(fotos) {
  if (!fotos.length || getModo() === 'general') return null;
  const box = el('div', 'mt-3 rounded-lg border border-orange-200 p-2');
  box.appendChild(el('p', 'text-xs font-bold uppercase tracking-wide text-camino mb-2', 'Guardado en la sacristía del Camino'));
  if (fotos[0].de) box.appendChild(el('p', 'text-xs text-gray-600 mb-2', fotos[0].de === 'todas' ? 'Compartidos por todas las comunidades.' : 'Cada comunidad tiene los suyos: usen los de su caja.'));
  const g = el('div', 'grid grid-cols-2 gap-2');
  fotos.forEach(f => {
    const a = el('a', 'block min-w-0'); a.href = f.src; a.target = '_blank'; a.rel = 'noopener'; a.title = 'Ver la foto en grande';
    const im = el('img', 'w-full aspect-[4/3] object-cover rounded'); im.src = f.src; im.alt = f.pie; im.loading = 'lazy';
    a.appendChild(im); a.appendChild(el('span', 'block mt-1 text-xs text-gray-600', f.pie));
    if (f.de && f.de !== 'todas' && f.de !== 'pendiente') a.appendChild(etiquetaDe(f.de));
    if (f.verificar) a.appendChild(el('span', 'inline-block mt-0.5 text-xs bg-amber-100 text-amber-800 px-1.5 rounded', '⚠️ Por confirmar'));
    g.appendChild(a);
  });
  box.appendChild(g);
  const v = el('a', 'inline-block mt-2 text-xs text-camino underline', 'Ver dónde está →'); v.href = 'sacristia.html#' + fotos[0].lugar;
  box.appendChild(v);
  return box;
}
