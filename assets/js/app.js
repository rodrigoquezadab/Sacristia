// Sacristía · lógica común
// Modo de vista: 'ambos' (por defecto), 'general' (Misa universal) o 'camino' (comunidades del Camino Neocatecumenal).
// La base es siempre la misma: la norma general de la Iglesia. El modo solo decide qué se destaca.

const MODOS = {
  ambos:   { etiqueta: 'Ambos' },
  general: { etiqueta: 'Misa universal' },
  camino:  { etiqueta: 'Camino Neocatecumenal' }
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
  Object.entries(MODOS).forEach(([clave, { etiqueta }]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = etiqueta;
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', clave === actual);
    b.className = 'px-3 py-1.5 text-sm rounded-full transition ' + (clave === actual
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
