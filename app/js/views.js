/* ===== EB Eventos — vistas: Vender, Gastos, Stock ===== */

function avisoSinEvento(cont, extra) {
  cont.innerHTML = '<div class="vacio">No hay ningún evento activo.<br>' + (extra || '') + '</div>' +
    '<button class="btn" id="btn-crear-primero">+ Crear evento</button>';
  document.getElementById('btn-crear-primero').addEventListener('click', () => formularioEvento());
}

/* ================= VENDER ================= */
function renderVender(cont) {
  if (!S.evento) return avisoSinEvento(cont, 'Crea uno para empezar a registrar ventas.');
  const activos = S.catalogo.filter(p => p.activo !== false);
  const contadores = {};
  S.ventas.forEach(v => { contadores[v.productoId] = (contadores[v.productoId] || 0) + v.unidades; });

  cont.innerHTML =
    '<div class="stepper">' +
    '<span style="font-size:13px;font-weight:700;color:var(--texto-suave)">Unidades por toque</span>' +
    '<button id="step-menos">−</button><span class="step-num">' + S.unidadesPorToque + '</span><button id="step-mas">+</button>' +
    '</div>' +
    (activos.length
      ? '<div class="grid-productos">' + activos.map(p =>
          '<button class="prod-btn" data-id="' + p.id + '">' +
          '<span>' + esc(p.nombre) + '</span>' +
          '<span class="prod-precio">' + fmtEur(p.precio) + '</span>' +
          (contadores[p.id] ? '<span class="prod-cont">' + contadores[p.id] + ' vendidas</span>' : '') +
          '</button>').join('') + '</div>'
      : '<div class="vacio">No hay productos en el catálogo.<br>Añádelos en <b>Más → Catálogo</b>.</div>') +
    '<h2>Últimas ventas</h2><div class="lista" id="lista-ventas">' + ultimasVentasHTML() + '</div>';

  document.getElementById('step-menos').addEventListener('click', () => {
    S.unidadesPorToque = Math.max(1, S.unidadesPorToque - 1); render();
  });
  document.getElementById('step-mas').addEventListener('click', () => {
    S.unidadesPorToque += 1; render();
  });

  cont.querySelectorAll('.prod-btn').forEach(btn => {
    btn.addEventListener('click', () => registrarVenta(btn.dataset.id));
  });
  activarBorradoVentas(cont);
}

function ultimasVentasHTML() {
  const ultimas = [...S.ventas].sort((a, b) => b.ts - a.ts).slice(0, 12);
  if (!ultimas.length) return '<div class="vacio">Todavía no hay ventas en este evento.</div>';
  return ultimas.map(v =>
    '<div class="item"><div class="item-info">' +
    '<div class="item-titulo">' + v.unidades + ' × ' + esc(v.nombre) + '</div>' +
    '<div class="item-sub">' + fmtFecha(v.ts) + '</div></div>' +
    '<span class="item-importe positivo">' + fmtEur(v.total) + '</span>' +
    '<button class="btn-borrar" data-id="' + v.id + '" title="Eliminar venta">🗑</button></div>').join('');
}

function activarBorradoVentas(cont) {
  cont.querySelectorAll('#lista-ventas .btn-borrar').forEach(b => {
    b.addEventListener('click', async () => {
      const venta = S.ventas.find(v => v.id === b.dataset.id);
      await dbBorrar('ventas', b.dataset.id);
      S.ventas = S.ventas.filter(v => v.id !== b.dataset.id);
      render();
      toast('Venta eliminada', 'Deshacer', async () => {
        await dbGuardar('ventas', venta);
        S.ventas.push(venta);
        render();
      });
    });
  });
}

async function registrarVenta(productoId) {
  const p = S.catalogo.find(x => x.id === productoId);
  if (!p) return;
  const venta = {
    id: uid(),
    eventoId: S.evento.id,
    productoId: p.id,
    nombre: p.nombre,
    unidades: S.unidadesPorToque,
    precio: p.precio,
    total: +(p.precio * S.unidadesPorToque).toFixed(2),
    ts: Date.now(),
  };
  await dbGuardar('ventas', venta);
  S.ventas.push(venta);
  S.unidadesPorToque = 1;
  render();
  toast(venta.unidades + ' × ' + p.nombre + ' · ' + fmtEur(venta.total), 'Deshacer', async () => {
    await dbBorrar('ventas', venta.id);
    S.ventas = S.ventas.filter(v => v.id !== venta.id);
    render();
  });
}

/* ================= GASTOS ================= */
function renderGastos(cont) {
  if (!S.evento) return avisoSinEvento(cont, 'Crea uno para registrar sus gastos.');
  const total = totalGastos();
  cont.innerHTML =
    '<form class="tarjeta" id="form-gasto">' +
    '<label>Concepto</label><input name="concepto" required placeholder="Ej.: hielo, gasolina, tasa del mercado...">' +
    '<label>Importe (€)</label><input name="importe" type="number" step="0.01" min="0" inputmode="decimal" required placeholder="0,00">' +
    '<label>Categoría</label><select name="categoria">' +
    S.categoriasGasto.map(c => '<option>' + esc(c) + '</option>').join('') + '</select>' +
    '<label>Proveedor (opcional)</label><input name="proveedor" placeholder="Dónde lo compraste">' +
    '<label>Método de pago</label><select name="metodoPago">' +
    '<option value="">Sin especificar</option><option>Efectivo</option><option>Tarjeta</option><option>Transferencia</option><option>Pendiente</option>' +
    '</select>' +
    '<label>Fecha</label><input name="fecha" type="date" value="' + hoyISO() + '">' +
    '<button class="btn" type="submit">Añadir gasto</button>' +
    '</form>' +
    '<h2>Gastos del evento · ' + fmtEur(total) + '</h2>' +
    '<div class="lista">' +
    ([...S.gastos].sort((a, b) => b.ts - a.ts).map(g =>
      '<div class="item"><div class="item-info">' +
      '<div class="item-titulo">' + esc(g.concepto) + '</div>' +
      '<div class="item-sub">' + esc(g.categoria) + (g.proveedor ? ' · ' + esc(g.proveedor) : '') + (g.metodoPago ? ' · ' + esc(g.metodoPago) : '') + ' · ' + esc(g.fecha || '') + '</div></div>' +
      '<span class="item-importe negativo">−' + fmtEur(g.importe) + '</span>' +
      '<button class="btn-borrar" data-id="' + g.id + '" title="Eliminar gasto">🗑</button></div>').join('') ||
      '<div class="vacio">Sin gastos registrados.</div>') +
    '</div>';

  document.getElementById('form-gasto').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const gasto = {
      id: uid(),
      eventoId: S.evento.id,
      concepto: f.get('concepto').trim(),
      importe: +(+f.get('importe')).toFixed(2),
      categoria: f.get('categoria'),
      proveedor: (f.get('proveedor') || '').trim(),
      metodoPago: f.get('metodoPago') || '',
      fecha: f.get('fecha') || hoyISO(),
      ts: Date.now(),
    };
    await dbGuardar('gastos', gasto);
    S.gastos.push(gasto);
    render();
    toast('Gasto añadido: ' + gasto.concepto + ' · ' + fmtEur(gasto.importe));
  });

  cont.querySelectorAll('.btn-borrar').forEach(b => {
    b.addEventListener('click', async () => {
      const gasto = S.gastos.find(g => g.id === b.dataset.id);
      await dbBorrar('gastos', b.dataset.id);
      S.gastos = S.gastos.filter(g => g.id !== b.dataset.id);
      render();
      toast('Gasto eliminado', 'Deshacer', async () => {
        await dbGuardar('gastos', gasto);
        S.gastos.push(gasto);
        render();
      });
    });
  });
}

/* ================= STOCK ================= */
function unidadesVendidas(productoId) {
  return S.ventas.filter(v => v.productoId === productoId).reduce((s, v) => s + v.unidades, 0);
}

function invDe(productoId) {
  return S.inventario.find(i => i.productoId === productoId) || null;
}

function renderStock(cont) {
  if (!S.evento) return avisoSinEvento(cont, 'Crea uno para llevar su inventario.');
  const activos = S.catalogo.filter(p => p.activo !== false);
  if (!activos.length) {
    cont.innerHTML = '<div class="vacio">No hay productos en el catálogo.<br>Añádelos en <b>Más → Catálogo</b>.</div>';
    return;
  }
  cont.innerHTML =
    '<div class="tarjeta" style="font-size:13.5px;color:var(--texto-suave)">' +
    'Apunta el <b>stock inicial</b> antes del evento, lo que <b>repongas</b> durante, y el <b>recuento final</b> al cerrar. ' +
    'La <b>merma</b> (pérdidas, roturas, invitaciones) se calcula sola con las ventas.</div>' +
    activos.map(p => {
      const inv = invDe(p.id) || {};
      const vend = unidadesVendidas(p.id);
      const tieneFinal = inv.final !== undefined && inv.final !== null && inv.final !== '';
      const merma = tieneFinal ? ((inv.inicial || 0) + (inv.repuesto || 0)) - vend - (+inv.final) : null;
      return '<div class="stock-fila" data-id="' + p.id + '">' +
        '<div class="stock-nombre"><span>' + esc(p.nombre) + '</span>' +
        (merma !== null
          ? '<span class="stock-merma ' + (merma > 0 ? 'mal' : 'bien') + '">' +
            (merma > 0 ? 'Merma: ' + merma : merma < 0 ? 'Descuadre: +' + (-merma) : 'Cuadra ✓') + '</span>'
          : '') +
        '</div>' +
        '<div class="stock-inputs">' +
        '<div><span>Inicial</span><input type="number" min="0" inputmode="numeric" data-campo="inicial" value="' + (inv.inicial ?? '') + '"></div>' +
        '<div><span>Repuesto</span><input type="number" min="0" inputmode="numeric" data-campo="repuesto" value="' + (inv.repuesto ?? '') + '"></div>' +
        '<div><span>Vendido</span><div class="calculado">' + vend + '</div></div>' +
        '<div><span>Final</span><input type="number" min="0" inputmode="numeric" data-campo="final" value="' + (inv.final ?? '') + '"></div>' +
        '</div></div>';
    }).join('');

  cont.querySelectorAll('.stock-fila input').forEach(inp => {
    inp.addEventListener('change', async () => {
      const fila = inp.closest('.stock-fila');
      const productoId = fila.dataset.id;
      const p = S.catalogo.find(x => x.id === productoId);
      let inv = invDe(productoId);
      if (!inv) {
        inv = { id: S.evento.id + '_' + productoId, eventoId: S.evento.id, productoId, nombre: p.nombre };
        S.inventario.push(inv);
      }
      const val = inp.value === '' ? null : Math.max(0, +inp.value);
      inv[inp.dataset.campo] = val;
      await dbGuardar('inventario', inv);
      render();
    });
  });
}
