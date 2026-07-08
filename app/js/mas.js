/* ===== EB Eventos — vista Más: eventos, catálogo, informe, datos ===== */

function renderMas(cont) {
  cont.innerHTML =
    '<h2>Evento</h2>' +
    '<div class="tarjeta">' +
    (S.evento
      ? '<div class="item-titulo">' + esc(S.evento.nombre) + '</div>' +
        '<div class="item-sub">' + esc(S.evento.fechaInicio || '') + (S.evento.lugar ? ' · ' + esc(S.evento.lugar) : '') + '</div>' +
        '<div class="modal-acciones">' +
        '<button class="btn secundario compacto" id="btn-editar-evento">Editar</button>' +
        '<button class="btn compacto" id="btn-nuevo-evento">+ Nuevo</button>' +
        '<button class="btn peligro compacto" id="btn-borrar-evento">Borrar</button>' +
        '</div>'
      : '<div class="vacio">Sin eventos todavía.</div><button class="btn" id="btn-nuevo-evento">+ Crear el primer evento</button>') +
    '</div>' +

    '<h2>Recordatorios</h2>' +
    '<div class="tarjeta">' +
    '<p style="font-size:13.5px;color:var(--texto-suave);margin-bottom:12px">Cosas a controlar de este evento que no son gastos ni ventas: fianzas, aportaciones personales, pagos pendientes...</p>' +
    (S.evento
      ? '<form id="form-recordatorio" style="display:flex;gap:8px;margin-bottom:12px">' +
        '<input name="texto" placeholder="Ej.: Fianza 2.000 € pendiente de devolución" style="flex:1;margin:0" required>' +
        '<button class="btn compacto" type="submit" style="width:auto">+ Añadir</button>' +
        '</form>' +
        '<div class="lista" id="lista-recordatorios">' +
        ([...S.recordatorios].sort((a, b) => (a.resuelto === b.resuelto ? b.creado - a.creado : a.resuelto ? 1 : -1)).map(r =>
          '<div class="item"><label style="display:flex;align-items:center;gap:10px;flex:1;cursor:pointer;min-width:0">' +
          '<input type="checkbox" class="chk-recordatorio" data-id="' + r.id + '" ' + (r.resuelto ? 'checked' : '') + ' style="width:20px;height:20px;flex-shrink:0">' +
          '<span style="' + (r.resuelto ? 'text-decoration:line-through;opacity:.5' : '') + '">' + esc(r.texto) + '</span>' +
          '</label><button class="btn-borrar" data-id="' + r.id + '" title="Eliminar recordatorio">🗑</button></div>').join('') ||
          '<div class="vacio">Sin recordatorios para este evento.</div>') +
        '</div>'
      : '<div class="vacio">Crea un evento para añadir recordatorios.</div>') +
    '</div>' +

    '<h2>Informe</h2>' +
    '<div class="tarjeta">' +
    '<p style="font-size:13.5px;color:var(--texto-suave);margin-bottom:12px">Resumen del evento, puntos de mejora y lista de compra sugerida para el siguiente.</p>' +
    '<button class="btn" id="btn-informe" ' + (S.evento ? '' : 'disabled') + '>📄 Generar informe del evento</button>' +
    '</div>' +

    '<h2>Catálogo de productos</h2>' +
    '<div class="lista" id="lista-catalogo">' +
    (S.catalogo.map(p =>
      '<div class="item"><div class="item-info">' +
      '<div class="item-titulo" style="' + (p.activo === false ? 'text-decoration:line-through;opacity:.5' : '') + '">' + esc(p.nombre) + '</div>' +
      '<div class="item-sub">' + fmtEur(p.precio) + (p.categoria ? ' · ' + esc(p.categoria) : '') + '</div></div>' +
      '<button class="btn secundario compacto" data-editar="' + p.id + '">Editar</button></div>').join('') ||
      '<div class="vacio">Catálogo vacío.</div>') +
    '</div>' +
    '<button class="btn secundario" id="btn-nuevo-producto" style="margin-top:10px">+ Añadir producto</button>' +

    '<h2>Datos</h2>' +
    '<div class="tarjeta">' +
    '<div class="lista">' +
    '<button class="btn" id="btn-exportar-evento" ' + (S.evento ? '' : 'disabled') + '>📤 Exportar evento actual</button>' +
    '<button class="btn secundario" id="btn-exportar-todo">📦 Exportar todo (copia de seguridad)</button>' +
    '<button class="btn secundario" id="btn-importar">📥 Importar archivo</button>' +
    '</div>' +
    '<input type="file" id="input-importar" accept=".json,application/json" class="oculto" multiple>' +
    '</div>' +

    (('showDirectoryPicker' in window)
      ? '<h2>Carpeta de datos (PC)</h2>' +
        '<div class="tarjeta"><p style="font-size:13.5px;color:var(--texto-suave);margin-bottom:12px">' +
        'En el ordenador, conecta la carpeta <b>datos</b> del proyecto para guardar y leer los archivos maestros.</p>' +
        '<div class="lista">' +
        '<button class="btn secundario" id="btn-conectar-carpeta">📁 Conectar carpeta de datos</button>' +
        '<button class="btn" id="btn-guardar-carpeta">💾 Guardar todo en la carpeta</button>' +
        '<button class="btn secundario" id="btn-cargar-carpeta">🔄 Cargar desde la carpeta</button>' +
        '</div></div>'
      : '') +

    '<h2>Otros</h2>' +
    '<div class="tarjeta"><div class="lista">' +
    '<button class="btn secundario" id="btn-ejemplo">🧪 Cargar datos de ejemplo</button>' +
    '</div>' +
    '<p style="font-size:12px;color:var(--texto-suave);margin-top:12px;text-align:center">EB Eventos · v1 · tus datos solo se guardan en este dispositivo</p>' +
    '</div>';

  const on = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); };
  on('btn-nuevo-evento', () => formularioEvento());
  on('btn-editar-evento', () => formularioEvento(S.evento));
  on('btn-borrar-evento', () => borrarEventoActual());
  on('btn-nuevo-producto', () => formularioProducto());
  on('btn-informe', () => mostrarInforme());
  on('btn-exportar-evento', () => exportarJSON(false));
  on('btn-exportar-todo', () => exportarJSON(true));
  on('btn-importar', () => document.getElementById('input-importar').click());
  on('btn-conectar-carpeta', () => conectarCarpeta());
  on('btn-guardar-carpeta', () => guardarEnCarpeta());
  on('btn-cargar-carpeta', () => cargarDesdeCarpeta());
  on('btn-ejemplo', () => cargarEjemplo());

  document.getElementById('input-importar').addEventListener('change', (e) => importarArchivos(e.target.files));
  cont.querySelectorAll('[data-editar]').forEach(b => {
    b.addEventListener('click', () => formularioProducto(S.catalogo.find(p => p.id === b.dataset.editar)));
  });

  const formRecordatorio = document.getElementById('form-recordatorio');
  if (formRecordatorio) {
    formRecordatorio.addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      const recordatorio = {
        id: uid(),
        eventoId: S.evento.id,
        texto: f.get('texto').trim(),
        resuelto: false,
        creado: Date.now(),
      };
      await dbGuardar('recordatorios', recordatorio);
      S.recordatorios.push(recordatorio);
      render();
    });
  }
  cont.querySelectorAll('.chk-recordatorio').forEach(chk => {
    chk.addEventListener('change', async () => {
      const r = S.recordatorios.find(x => x.id === chk.dataset.id);
      r.resuelto = chk.checked;
      await dbGuardar('recordatorios', r);
      render();
    });
  });
  cont.querySelectorAll('#lista-recordatorios .btn-borrar').forEach(b => {
    b.addEventListener('click', async () => {
      await dbBorrar('recordatorios', b.dataset.id);
      S.recordatorios = S.recordatorios.filter(r => r.id !== b.dataset.id);
      render();
    });
  });
}

/* ================= EVENTOS ================= */
function formularioEvento(ev) {
  modalAbrir(
    '<h3>' + (ev ? 'Editar evento' : 'Nuevo evento') + '</h3>' +
    '<form id="form-evento">' +
    '<label>Nombre</label><input name="nombre" required value="' + esc(ev ? ev.nombre : '') + '" placeholder="Ej.: Feria de Abril 2026">' +
    '<label>Lugar</label><input name="lugar" value="' + esc(ev ? ev.lugar : '') + '" placeholder="Ciudad, recinto...">' +
    '<label>Fecha de inicio</label><input name="fechaInicio" type="date" value="' + esc(ev ? ev.fechaInicio : hoyISO()) + '">' +
    '<label>Fecha de fin</label><input name="fechaFin" type="date" value="' + esc(ev ? (ev.fechaFin || '') : '') + '">' +
    '<label>Notas</label><textarea name="notas" rows="2">' + esc(ev ? (ev.notas || '') : '') + '</textarea>' +
    '<div class="modal-acciones">' +
    '<button type="button" class="btn secundario" id="modal-cancelar">Cancelar</button>' +
    '<button type="submit" class="btn">Guardar</button>' +
    '</div></form>'
  );
  document.getElementById('modal-cancelar').addEventListener('click', modalCerrar);
  document.getElementById('form-evento').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const evento = {
      id: ev ? ev.id : uid(),
      nombre: f.get('nombre').trim(),
      lugar: (f.get('lugar') || '').trim(),
      fechaInicio: f.get('fechaInicio') || hoyISO(),
      fechaFin: f.get('fechaFin') || '',
      notas: (f.get('notas') || '').trim(),
      creado: ev ? ev.creado : Date.now(),
    };
    await dbGuardar('eventos', evento);
    await cfgGuardar('eventoActivo', evento.id);
    await cargarEventoActivo();
    modalCerrar();
    render();
    toast(ev ? 'Evento actualizado' : 'Evento creado: ' + evento.nombre);
  });
}

function borrarEventoActual() {
  if (!S.evento) return;
  modalAbrir(
    '<h3>¿Borrar «' + esc(S.evento.nombre) + '»?</h3>' +
    '<p style="font-size:14px">Se eliminarán también sus ventas, gastos, inventario y recordatorios de este dispositivo. Esta acción no se puede deshacer.</p>' +
    '<div class="modal-acciones">' +
    '<button class="btn secundario" id="modal-cancelar">Cancelar</button>' +
    '<button class="btn peligro" id="modal-confirmar">Borrar</button></div>'
  );
  document.getElementById('modal-cancelar').addEventListener('click', modalCerrar);
  document.getElementById('modal-confirmar').addEventListener('click', async () => {
    const id = S.evento.id;
    for (const v of S.ventas) await dbBorrar('ventas', v.id);
    for (const g of S.gastos) await dbBorrar('gastos', g.id);
    for (const i of S.inventario) await dbBorrar('inventario', i.id);
    for (const r of S.recordatorios) await dbBorrar('recordatorios', r.id);
    await dbBorrar('eventos', id);
    await cfgGuardar('eventoActivo', null);
    await cargarEventoActivo();
    modalCerrar();
    render();
    toast('Evento borrado');
  });
}

/* ================= CATÁLOGO ================= */
function formularioProducto(p) {
  modalAbrir(
    '<h3>' + (p ? 'Editar producto' : 'Nuevo producto') + '</h3>' +
    '<form id="form-producto">' +
    '<label>Nombre</label><input name="nombre" required value="' + esc(p ? p.nombre : '') + '" placeholder="Ej.: Cerveza, pulsera, ración...">' +
    '<label>Precio de venta (€)</label><input name="precio" type="number" step="0.01" min="0" inputmode="decimal" required value="' + (p ? p.precio : '') + '">' +
    '<label>Categoría (opcional)</label><input name="categoria" value="' + esc(p ? (p.categoria || '') : '') + '">' +
    (p ? '<label style="display:flex;align-items:center;gap:8px;margin-top:14px"><input type="checkbox" name="activo" style="width:auto" ' + (p.activo !== false ? 'checked' : '') + '> Visible en la pantalla de venta</label>' : '') +
    '<div class="modal-acciones">' +
    '<button type="button" class="btn secundario" id="modal-cancelar">Cancelar</button>' +
    '<button type="submit" class="btn">Guardar</button>' +
    '</div></form>'
  );
  document.getElementById('modal-cancelar').addEventListener('click', modalCerrar);
  document.getElementById('form-producto').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const producto = {
      id: p ? p.id : uid(),
      nombre: f.get('nombre').trim(),
      precio: +(+f.get('precio')).toFixed(2),
      categoria: (f.get('categoria') || '').trim(),
      activo: p ? f.get('activo') === 'on' : true,
      orden: p ? p.orden : S.catalogo.length + 1,
    };
    await dbGuardar('catalogo', producto);
    await cargarEventoActivo();
    modalCerrar();
    render();
    toast('Producto guardado: ' + producto.nombre);
  });
}

/* ================= INFORME ================= */
function calcularInforme() {
  const ingresos = totalVentas();
  const gastos = totalGastos();
  const beneficio = ingresos - gastos;
  const uds = S.ventas.reduce((s, v) => s + v.unidades, 0);

  const porProducto = {};
  S.ventas.forEach(v => {
    porProducto[v.productoId] = porProducto[v.productoId] || { nombre: v.nombre, uds: 0, eur: 0 };
    porProducto[v.productoId].uds += v.unidades;
    porProducto[v.productoId].eur += v.total;
  });
  const productos = Object.entries(porProducto)
    .map(([id, d]) => ({ id, ...d }))
    .sort((a, b) => b.eur - a.eur);

  const porCategoria = {};
  S.gastos.forEach(g => { porCategoria[g.categoria] = (porCategoria[g.categoria] || 0) + g.importe; });

  const porHora = {};
  S.ventas.forEach(v => {
    const h = new Date(v.ts).getHours();
    porHora[h] = (porHora[h] || 0) + v.total;
  });
  const mejorHora = Object.entries(porHora).sort((a, b) => b[1] - a[1])[0] || null;

  const inventario = S.catalogo.filter(p => p.activo !== false).map(p => {
    const inv = invDe(p.id) || {};
    const vend = unidadesVendidas(p.id);
    const inicial = inv.inicial ?? null;
    const repuesto = inv.repuesto || 0;
    const tieneFinal = inv.final !== undefined && inv.final !== null;
    const final = tieneFinal ? +inv.final : null;
    const sobrante = tieneFinal ? final : (inicial !== null ? Math.max(0, inicial + repuesto - vend) : null);
    const merma = tieneFinal && inicial !== null ? (inicial + repuesto) - vend - final : null;
    const agotado = tieneFinal && final === 0 && vend > 0;
    return { nombre: p.nombre, id: p.id, inicial, repuesto, vendido: vend, final, sobrante, merma, agotado };
  });

  /* lista de compra: cubrir ventas reales +15%, descontando lo sobrante */
  const compra = inventario
    .map(i => {
      const objetivo = Math.ceil(i.vendido * 1.15);
      const comprar = Math.max(0, objetivo - (i.sobrante || 0));
      return { nombre: i.nombre, sobrante: i.sobrante, objetivo, comprar, agotado: i.agotado };
    })
    .filter(c => c.objetivo > 0 || c.comprar > 0);

  /* puntos de mejora */
  const mejoras = [];
  inventario.filter(i => i.agotado).forEach(i =>
    mejoras.push('«' + i.nombre + '» se agotó (' + i.vendido + ' uds vendidas): probablemente perdiste ventas. Lleva más la próxima vez.'));
  inventario.filter(i => i.merma !== null && i.vendido > 0 && i.merma > Math.max(2, i.vendido * 0.1)).forEach(i =>
    mejoras.push('Merma alta en «' + i.nombre + '»: ' + i.merma + ' uds sin justificar. Revisa pérdidas, roturas o invitaciones.'));
  inventario.filter(i => i.inicial !== null && i.vendido === 0 && (i.final === null || (i.inicial + i.repuesto - i.final) <= 0)).forEach(i =>
    mejoras.push('«' + i.nombre + '» no vendió nada: valora retirarlo o cambiar precio/presentación.'));
  if (ingresos > 0 && gastos / ingresos > 0.6)
    mejoras.push('Los gastos suponen el ' + Math.round(gastos / ingresos * 100) + '% de los ingresos: margen ajustado, revisa los gastos mayores.');
  if (beneficio < 0)
    mejoras.push('El evento cerró en pérdidas (' + fmtEur(beneficio) + ').');
  if (mejorHora)
    mejoras.push('Tu mejor franja fue las ' + mejorHora[0] + ':00 h (' + fmtEur(mejorHora[1]) + '): asegúrate de tener stock y manos suficientes a esa hora.');

  return { ingresos, gastos, beneficio, uds, productos, porCategoria, inventario, compra, mejoras, mejorHora };
}

function mostrarInforme() {
  if (!S.evento) return;
  const inf = calcularInforme();
  const margen = inf.ingresos > 0 ? Math.round(inf.beneficio / inf.ingresos * 100) : 0;
  const cont = document.getElementById('vista');
  cont.innerHTML =
    '<div class="modal-acciones" style="margin:0 0 12px">' +
    '<button class="btn secundario compacto" id="btn-volver">← Volver</button>' +
    '<button class="btn compacto" id="btn-descargar-informe">⬇ Descargar (.md)</button>' +
    '</div>' +
    '<div class="informe">' +
    '<h3>📋 ' + esc(S.evento.nombre) + '</h3>' +
    '<p style="font-size:13.5px;color:var(--texto-suave)">' + esc(S.evento.fechaInicio || '') +
    (S.evento.fechaFin ? ' → ' + esc(S.evento.fechaFin) : '') +
    (S.evento.lugar ? ' · ' + esc(S.evento.lugar) : '') + '</p>' +

    '<h3>Resumen</h3>' +
    '<table><tr><td>Ingresos</td><td class="num"><b>' + fmtEur(inf.ingresos) + '</b></td></tr>' +
    '<tr><td>Gastos</td><td class="num"><b>' + fmtEur(inf.gastos) + '</b></td></tr>' +
    '<tr><td>Beneficio</td><td class="num"><b style="color:' + (inf.beneficio >= 0 ? 'var(--verde)' : 'var(--rojo)') + '">' + fmtEur(inf.beneficio) + '</b></td></tr>' +
    '<tr><td>Margen</td><td class="num">' + margen + '%</td></tr>' +
    '<tr><td>Unidades vendidas</td><td class="num">' + inf.uds + '</td></tr></table>' +

    '<h3>Ventas por producto</h3>' +
    (inf.productos.length
      ? '<table><tr><th>Producto</th><th class="num">Uds</th><th class="num">€</th></tr>' +
        inf.productos.map(p => '<tr><td>' + esc(p.nombre) + '</td><td class="num">' + p.uds + '</td><td class="num">' + fmtEur(p.eur) + '</td></tr>').join('') + '</table>'
      : '<p class="vacio">Sin ventas.</p>') +

    '<h3>Gastos por categoría</h3>' +
    (Object.keys(inf.porCategoria).length
      ? '<table>' + Object.entries(inf.porCategoria).sort((a, b) => b[1] - a[1])
          .map(([c, e]) => '<tr><td>' + esc(c) + '</td><td class="num">' + fmtEur(e) + '</td></tr>').join('') + '</table>'
      : '<p class="vacio">Sin gastos.</p>') +

    '<h3>Puntos de mejora</h3>' +
    (inf.mejoras.length ? '<ul>' + inf.mejoras.map(m => '<li>' + esc(m) + '</li>').join('') + '</ul>' : '<p>Sin incidencias destacables. 👌</p>') +

    '<h3>🛒 Lista de compra sugerida (próximo evento)</h3>' +
    (inf.compra.length
      ? '<table><tr><th>Producto</th><th class="num">Sobrante</th><th class="num">Comprar</th></tr>' +
        inf.compra.map(c => '<tr><td>' + esc(c.nombre) + (c.agotado ? ' ⚠️' : '') + '</td><td class="num">' + (c.sobrante ?? '—') + '</td><td class="num"><b>' + c.comprar + '</b></td></tr>').join('') +
        '</table><p style="font-size:12.5px;color:var(--texto-suave)">Cálculo: ventas reales +15% de colchón, descontando el stock sobrante. ⚠️ = se agotó.</p>'
      : '<p class="vacio">Sin datos suficientes.</p>') +
    '</div>';

  document.getElementById('btn-volver').addEventListener('click', render);
  document.getElementById('btn-descargar-informe').addEventListener('click', () => {
    const nombre = 'informe-' + (S.evento.fechaInicio || hoyISO()) + '-' + slug(S.evento.nombre) + '.md';
    descargar(nombre, informeMarkdown(inf), 'text/markdown');
  });
}

function informeMarkdown(inf) {
  const margen = inf.ingresos > 0 ? Math.round(inf.beneficio / inf.ingresos * 100) : 0;
  const L = [];
  L.push('# Informe — ' + S.evento.nombre);
  L.push('');
  L.push('- **Fechas:** ' + (S.evento.fechaInicio || '¿?') + (S.evento.fechaFin ? ' → ' + S.evento.fechaFin : ''));
  if (S.evento.lugar) L.push('- **Lugar:** ' + S.evento.lugar);
  L.push('- **Generado:** ' + new Date().toLocaleString('es-ES'));
  L.push('');
  L.push('## Resumen');
  L.push('');
  L.push('| Concepto | Valor |');
  L.push('|---|---:|');
  L.push('| Ingresos | ' + fmtEur(inf.ingresos) + ' |');
  L.push('| Gastos | ' + fmtEur(inf.gastos) + ' |');
  L.push('| **Beneficio** | **' + fmtEur(inf.beneficio) + '** |');
  L.push('| Margen | ' + margen + '% |');
  L.push('| Unidades vendidas | ' + inf.uds + ' |');
  L.push('');
  L.push('## Ventas por producto');
  L.push('');
  L.push('| Producto | Uds | Importe |');
  L.push('|---|---:|---:|');
  inf.productos.forEach(p => L.push('| ' + p.nombre + ' | ' + p.uds + ' | ' + fmtEur(p.eur) + ' |'));
  L.push('');
  L.push('## Gastos por categoría');
  L.push('');
  Object.entries(inf.porCategoria).sort((a, b) => b[1] - a[1]).forEach(([c, e]) => L.push('- ' + c + ': ' + fmtEur(e)));
  L.push('');
  L.push('## Puntos de mejora');
  L.push('');
  (inf.mejoras.length ? inf.mejoras : ['Sin incidencias destacables.']).forEach(m => L.push('- ' + m));
  L.push('');
  L.push('## Lista de compra sugerida (próximo evento)');
  L.push('');
  L.push('| Producto | Sobrante | Comprar |');
  L.push('|---|---:|---:|');
  inf.compra.forEach(c => L.push('| ' + c.nombre + (c.agotado ? ' ⚠️' : '') + ' | ' + (c.sobrante ?? '—') + ' | **' + c.comprar + '** |'));
  L.push('');
  L.push('_Cálculo: ventas reales +15% de colchón, descontando stock sobrante._');
  return L.join('\n');
}

/* ================= EXPORTAR / IMPORTAR ================= */
function slug(t) {
  return String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'evento';
}

function descargar(nombre, contenido, tipo) {
  const blob = new Blob([contenido], { type: (tipo || 'application/json') + ';charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = nombre;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

async function datosEvento(evento) {
  return {
    formato: 'eb-gestion/1',
    exportado: new Date().toISOString(),
    eventos: [evento],
    ventas: await dbTodos('ventas', 'porEvento', evento.id),
    gastos: await dbTodos('gastos', 'porEvento', evento.id),
    inventario: await dbTodos('inventario', 'porEvento', evento.id),
    recordatorios: await dbTodos('recordatorios', 'porEvento', evento.id),
    catalogo: S.catalogo,
    categoriasGasto: S.categoriasGasto,
  };
}

async function exportarJSON(todo) {
  let datos, nombre;
  if (todo) {
    datos = {
      formato: 'eb-gestion/1',
      exportado: new Date().toISOString(),
      eventos: await dbTodos('eventos'),
      ventas: await dbTodos('ventas'),
      gastos: await dbTodos('gastos'),
      inventario: await dbTodos('inventario'),
      recordatorios: await dbTodos('recordatorios'),
      catalogo: await dbTodos('catalogo'),
      categoriasGasto: S.categoriasGasto,
    };
    nombre = 'eb-copia-completa-' + hoyISO() + '.json';
  } else {
    if (!S.evento) return;
    datos = await datosEvento(S.evento);
    nombre = 'eb-evento-' + (S.evento.fechaInicio || hoyISO()) + '-' + slug(S.evento.nombre) + '.json';
  }
  const texto = JSON.stringify(datos, null, 2);

  /* en móvil, ofrecer compartir (WhatsApp, correo...) */
  const archivo = new File([texto], nombre, { type: 'application/json' });
  if (navigator.canShare && navigator.canShare({ files: [archivo] })) {
    try {
      await navigator.share({ files: [archivo], title: nombre });
      toast('Exportado y compartido');
      return;
    } catch (e) { /* cancelado → descarga normal */ }
  }
  descargar(nombre, texto);
  toast('Archivo descargado: ' + nombre);
}

async function importarArchivos(archivos) {
  let eventos = 0, registros = 0;
  for (const archivo of archivos) {
    try {
      const datos = JSON.parse(await archivo.text());
      const r = await fusionarDatos(datos);
      eventos += r.eventos; registros += r.registros;
    } catch (e) {
      toast('No se pudo leer ' + archivo.name);
    }
  }
  await cargarEventoActivo();
  render();
  toast('Importado: ' + eventos + ' evento(s), ' + registros + ' registro(s)');
}

async function fusionarDatos(datos) {
  if (!datos || datos.formato !== 'eb-gestion/1') throw new Error('formato desconocido');
  let eventos = 0, registros = 0;
  for (const e of datos.eventos || []) { await dbGuardar('eventos', e); eventos++; }
  for (const almacen of ['ventas', 'gastos', 'inventario', 'recordatorios', 'catalogo']) {
    for (const o of datos[almacen] || []) { await dbGuardar(almacen, o); registros++; }
  }
  if (datos.categoriasGasto && datos.categoriasGasto.length) {
    await cfgGuardar('categoriasGasto', datos.categoriasGasto);
  }
  return { eventos, registros };
}

/* ================= CARPETA DE DATOS (File System Access, solo PC) ================= */
async function permisoCarpeta(handle) {
  if (await handle.queryPermission({ mode: 'readwrite' }) === 'granted') return true;
  return await handle.requestPermission({ mode: 'readwrite' }) === 'granted';
}

async function obtenerCarpeta() {
  let handle = await cfgLeer('carpetaDatos');
  if (handle && await permisoCarpeta(handle).catch(() => false)) return handle;
  return null;
}

async function conectarCarpeta() {
  try {
    const handle = await window.showDirectoryPicker({ mode: 'readwrite' });
    await cfgGuardar('carpetaDatos', handle);
    toast('Carpeta conectada: ' + handle.name);
  } catch (e) { /* cancelado */ }
}

async function escribirArchivo(dirHandle, nombre, contenido) {
  const fh = await dirHandle.getFileHandle(nombre, { create: true });
  const w = await fh.createWritable();
  await w.write(contenido);
  await w.close();
}

async function guardarEnCarpeta() {
  const carpeta = await obtenerCarpeta();
  if (!carpeta) { toast('Primero conecta la carpeta de datos'); return; }
  const eventos = await dbTodos('eventos');
  const subEventos = await carpeta.getDirectoryHandle('eventos', { create: true });
  for (const e of eventos) {
    const ventas = await dbTodos('ventas', 'porEvento', e.id);
    const gastos = await dbTodos('gastos', 'porEvento', e.id);
    const inventario = await dbTodos('inventario', 'porEvento', e.id);
    const recordatorios = await dbTodos('recordatorios', 'porEvento', e.id);
    const ingresos = ventas.reduce((s, v) => s + v.total, 0);
    const gas = gastos.reduce((s, g) => s + g.importe, 0);
    const datos = {
      formato: 'eb-gestion/1',
      guardado: new Date().toISOString(),
      eventos: [e], ventas, gastos, inventario, recordatorios,
      resumen: { ingresos: +ingresos.toFixed(2), gastos: +gas.toFixed(2), beneficio: +(ingresos - gas).toFixed(2) },
    };
    await escribirArchivo(subEventos, (e.fechaInicio || 'sin-fecha') + '-' + slug(e.nombre) + '.json', JSON.stringify(datos, null, 2));
  }
  const catalogo = {
    formato: 'eb-gestion/1',
    actualizado: new Date().toISOString(),
    productos: await dbTodos('catalogo'),
    categoriasGasto: S.categoriasGasto,
  };
  await escribirArchivo(carpeta, 'catalogo.json', JSON.stringify(catalogo, null, 2));
  toast('Guardado en la carpeta: ' + eventos.length + ' evento(s) + catálogo');
}

async function cargarDesdeCarpeta() {
  const carpeta = await obtenerCarpeta();
  if (!carpeta) { toast('Primero conecta la carpeta de datos'); return; }
  let eventos = 0, registros = 0;
  try {
    const cat = await carpeta.getFileHandle('catalogo.json').then(f => f.getFile()).then(f => f.text()).catch(() => null);
    if (cat) {
      const c = JSON.parse(cat);
      for (const p of c.productos || []) { await dbGuardar('catalogo', p); registros++; }
      if (c.categoriasGasto && c.categoriasGasto.length) await cfgGuardar('categoriasGasto', c.categoriasGasto);
    }
    const subEventos = await carpeta.getDirectoryHandle('eventos').catch(() => null);
    if (subEventos) {
      for await (const entrada of subEventos.values()) {
        if (entrada.kind === 'file' && entrada.name.endsWith('.json')) {
          const texto = await entrada.getFile().then(f => f.text());
          const r = await fusionarDatos(JSON.parse(texto)).catch(() => ({ eventos: 0, registros: 0 }));
          eventos += r.eventos; registros += r.registros;
        }
      }
    }
  } catch (e) {
    toast('Error leyendo la carpeta'); return;
  }
  await cargarEventoActivo();
  render();
  toast('Cargado: ' + eventos + ' evento(s), ' + registros + ' registro(s)');
}

/* ================= DATOS DE EJEMPLO ================= */
async function cargarEjemplo() {
  const base = new Date(); base.setDate(base.getDate() - 7); base.setHours(11, 0, 0, 0);
  const fecha = base.getFullYear() + '-' + String(base.getMonth() + 1).padStart(2, '0') + '-' + String(base.getDate()).padStart(2, '0');
  const evId = 'ejemplo-' + fecha;

  const catalogo = [
    { id: 'ej-cerveza', nombre: 'Cerveza', precio: 3.5, categoria: 'Bebida', activo: true, orden: 1 },
    { id: 'ej-refresco', nombre: 'Refresco', precio: 2.5, categoria: 'Bebida', activo: true, orden: 2 },
    { id: 'ej-bocadillo', nombre: 'Bocadillo', precio: 5.0, categoria: 'Comida', activo: true, orden: 3 },
    { id: 'ej-racion', nombre: 'Ración', precio: 7.0, categoria: 'Comida', activo: true, orden: 4 },
  ];
  const evento = { id: evId, nombre: 'Evento de ejemplo', lugar: 'Plaza Mayor', fechaInicio: fecha, fechaFin: fecha, notas: 'Datos de prueba para explorar la app.', creado: Date.now() };

  const ventas = [];
  const reparto = { 'ej-cerveza': 42, 'ej-refresco': 18, 'ej-bocadillo': 25, 'ej-racion': 12 };
  Object.entries(reparto).forEach(([pid, n]) => {
    const p = catalogo.find(c => c.id === pid);
    for (let i = 0; i < n; i++) {
      const ts = base.getTime() + Math.floor(Math.pow(Math.random(), 0.6) * 10 * 3600 * 1000);
      ventas.push({ id: uid() + '-' + i + pid, eventoId: evId, productoId: pid, nombre: p.nombre, unidades: 1, precio: p.precio, total: p.precio, ts });
    }
  });

  const gastos = [
    { id: uid() + '-g1', eventoId: evId, concepto: 'Bebida (mayorista)', importe: 95.4, categoria: 'Materia prima', proveedor: 'Makro', fecha, ts: base.getTime() },
    { id: uid() + '-g2', eventoId: evId, concepto: 'Pan y embutido', importe: 62.1, categoria: 'Materia prima', proveedor: 'Mercado', fecha, ts: base.getTime() },
    { id: uid() + '-g3', eventoId: evId, concepto: 'Gasolina furgoneta', importe: 28, categoria: 'Transporte', proveedor: '', fecha, ts: base.getTime() },
    { id: uid() + '-g4', eventoId: evId, concepto: 'Tasa del ayuntamiento', importe: 40, categoria: 'Tasas y permisos', proveedor: '', fecha, ts: base.getTime() },
    { id: uid() + '-g5', eventoId: evId, concepto: 'Hielo', importe: 12, categoria: 'Materia prima', proveedor: '', fecha, ts: base.getTime() },
  ];

  const inventario = [
    { id: evId + '_ej-cerveza', eventoId: evId, productoId: 'ej-cerveza', nombre: 'Cerveza', inicial: 48, repuesto: 0, final: 0 },
    { id: evId + '_ej-refresco', eventoId: evId, productoId: 'ej-refresco', nombre: 'Refresco', inicial: 30, repuesto: 0, final: 10 },
    { id: evId + '_ej-bocadillo', eventoId: evId, productoId: 'ej-bocadillo', nombre: 'Bocadillo', inicial: 30, repuesto: 0, final: 3 },
    { id: evId + '_ej-racion', eventoId: evId, productoId: 'ej-racion', nombre: 'Ración', inicial: 20, repuesto: 0, final: 6 },
  ];

  await dbGuardarVarios('catalogo', catalogo);
  await dbGuardar('eventos', evento);
  await dbGuardarVarios('ventas', ventas);
  await dbGuardarVarios('gastos', gastos);
  await dbGuardarVarios('inventario', inventario);
  await cfgGuardar('eventoActivo', evId);
  await cargarEventoActivo();
  render();
  toast('Datos de ejemplo cargados');
}
