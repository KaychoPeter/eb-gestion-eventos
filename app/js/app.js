/* ===== EB Eventos — núcleo de la aplicación ===== */

const S = {
  eventos: [],
  evento: null,       // evento activo
  ventas: [],         // del evento activo
  gastos: [],
  inventario: [],
  recordatorios: [],
  catalogo: [],
  categoriasGasto: ['Materia prima', 'Transporte', 'Tasas y permisos', 'Material y equipamiento', 'Personal', 'Otros'],
  vista: 'vender',
  unidadesPorToque: 1,
};

/* ---------- utilidades ---------- */
function uid() {
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
}

function fmtEur(n) {
  return (n || 0).toLocaleString('es-ES', { style: 'currency', currency: 'EUR' });
}

function fmtFecha(ts) {
  return new Date(ts).toLocaleString('es-ES', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}

function hoyISO() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function esc(t) {
  return String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ---------- toast con deshacer ---------- */
let _toastTimer = null;
function toast(mensaje, accionTexto, accionFn) {
  const el = document.getElementById('toast');
  el.innerHTML = '<span>' + esc(mensaje) + '</span>' +
    (accionTexto ? '<button id="toast-accion">' + esc(accionTexto) + '</button>' : '');
  el.classList.remove('oculto');
  if (accionTexto) {
    document.getElementById('toast-accion').onclick = () => {
      el.classList.add('oculto');
      accionFn && accionFn();
    };
  }
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => el.classList.add('oculto'), 3500);
}

/* ---------- modal ---------- */
function modalAbrir(html) {
  document.getElementById('modal').innerHTML = html;
  document.getElementById('modal-fondo').classList.remove('oculto');
}
function modalCerrar() {
  document.getElementById('modal-fondo').classList.add('oculto');
}
document.getElementById('modal-fondo').addEventListener('click', (e) => {
  if (e.target.id === 'modal-fondo') modalCerrar();
});

/* ---------- carga de datos del evento activo ---------- */
async function cargarEventoActivo() {
  const id = await cfgLeer('eventoActivo');
  S.eventos = (await dbTodos('eventos')).sort((a, b) => (b.fechaInicio || '').localeCompare(a.fechaInicio || ''));
  S.evento = S.eventos.find(e => e.id === id) || S.eventos[0] || null;
  if (S.evento) {
    await cfgGuardar('eventoActivo', S.evento.id);
    S.ventas = await dbTodos('ventas', 'porEvento', S.evento.id);
    S.gastos = await dbTodos('gastos', 'porEvento', S.evento.id);
    S.inventario = await dbTodos('inventario', 'porEvento', S.evento.id);
    S.recordatorios = await dbTodos('recordatorios', 'porEvento', S.evento.id);
  } else {
    S.ventas = []; S.gastos = []; S.inventario = []; S.recordatorios = [];
  }
  S.catalogo = (await dbTodos('catalogo')).sort((a, b) => (a.orden || 0) - (b.orden || 0));
  const cats = await cfgLeer('categoriasGasto');
  if (cats && cats.length) S.categoriasGasto = cats;
}

/* ---------- totales ---------- */
function totalVentas() { return S.ventas.reduce((s, v) => s + (v.total || 0), 0); }
function totalGastos() { return S.gastos.reduce((s, g) => s + (g.importe || 0), 0); }

/* ---------- cabecera ---------- */
function renderCabecera() {
  document.getElementById('cab-nombre-evento').textContent = S.evento ? S.evento.nombre : 'Sin evento';
  document.getElementById('cab-total').textContent = fmtEur(totalVentas());
}

/* ---------- navegación ---------- */
function render() {
  renderCabecera();
  document.querySelectorAll('.nav-btn').forEach(b =>
    b.classList.toggle('activo', b.dataset.vista === S.vista));
  const vista = document.getElementById('vista');
  vista.scrollTop = 0;
  switch (S.vista) {
    case 'vender': renderVender(vista); break;
    case 'gastos': renderGastos(vista); break;
    case 'stock': renderStock(vista); break;
    case 'panel': renderPanel(vista); break;
    case 'mas': renderMas(vista); break;
  }
}

document.querySelectorAll('.nav-btn').forEach(b => {
  b.addEventListener('click', () => { S.vista = b.dataset.vista; render(); });
});

/* ---------- selector rápido de evento (cabecera) ---------- */
document.getElementById('btn-cambiar-evento').addEventListener('click', () => {
  if (!S.eventos.length) { S.vista = 'mas'; render(); return; }
  modalAbrir(
    '<h3>Cambiar de evento</h3><div class="lista">' +
    S.eventos.map(e =>
      '<div class="item" data-id="' + e.id + '" style="cursor:pointer">' +
      '<div class="item-info"><div class="item-titulo">' + esc(e.nombre) + '</div>' +
      '<div class="item-sub">' + esc(e.fechaInicio || '') + (e.lugar ? ' · ' + esc(e.lugar) : '') + '</div></div>' +
      (S.evento && e.id === S.evento.id ? '<span style="color:var(--verde);font-weight:800">✓</span>' : '') +
      '</div>').join('') +
    '</div><div class="modal-acciones"><button class="btn secundario" id="modal-nuevo-evento">+ Nuevo evento</button></div>'
  );
  document.querySelectorAll('#modal .item').forEach(el => {
    el.addEventListener('click', async () => {
      await cfgGuardar('eventoActivo', el.dataset.id);
      await cargarEventoActivo();
      modalCerrar();
      render();
    });
  });
  document.getElementById('modal-nuevo-evento').addEventListener('click', () => {
    modalCerrar();
    formularioEvento(); // definido en mas.js
  });
});

/* ---------- arranque ---------- */
window.addEventListener('DOMContentLoaded', async () => {
  await cargarEventoActivo();
  render();
});
