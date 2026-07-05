/* ===== EB Eventos — Panel (dashboard) ===== */

let _graficas = [];
function destruirGraficas() {
  _graficas.forEach(g => g.destroy());
  _graficas = [];
}

const PALETA = ['#457b9d', '#e07a5f', '#2a9d8f', '#e9c46a', '#9d4edd', '#f4a261', '#1d3557', '#e63946', '#83c5be', '#6d6875'];

function renderPanel(cont) {
  destruirGraficas();
  if (!S.evento) return avisoSinEvento(cont, 'Crea uno para ver su panel.');

  const ingresos = totalVentas();
  const gastos = totalGastos();
  const beneficio = ingresos - gastos;
  const nVentas = S.ventas.reduce((s, v) => s + v.unidades, 0);

  cont.innerHTML =
    '<div class="kpis">' +
    '<div class="kpi verde"><div class="kpi-valor">' + fmtEur(ingresos) + '</div><div class="kpi-nombre">Ingresos</div></div>' +
    '<div class="kpi rojo"><div class="kpi-valor">' + fmtEur(gastos) + '</div><div class="kpi-nombre">Gastos</div></div>' +
    '<div class="kpi ' + (beneficio >= 0 ? 'verde' : 'rojo') + '"><div class="kpi-valor">' + fmtEur(beneficio) + '</div><div class="kpi-nombre">Beneficio</div></div>' +
    '<div class="kpi azul"><div class="kpi-valor">' + nVentas + '</div><div class="kpi-nombre">Uds. vendidas</div></div>' +
    '</div>' +
    '<div class="grafica"><h3>Ventas por producto (€)</h3><canvas id="gr-productos"></canvas></div>' +
    '<div class="grafica"><h3>Ritmo de ventas por hora</h3><canvas id="gr-horas"></canvas></div>' +
    '<div class="grafica"><h3>Gastos por categoría</h3><canvas id="gr-gastos"></canvas></div>' +
    '<h2>Comparativa entre eventos</h2>' +
    '<div class="grafica"><h3>Ingresos, gastos y beneficio por evento</h3><canvas id="gr-comparativa"></canvas></div>';

  /* --- ventas por producto --- */
  const porProducto = {};
  S.ventas.forEach(v => {
    porProducto[v.nombre] = porProducto[v.nombre] || { eur: 0, uds: 0 };
    porProducto[v.nombre].eur += v.total;
    porProducto[v.nombre].uds += v.unidades;
  });
  const prodNombres = Object.keys(porProducto).sort((a, b) => porProducto[b].eur - porProducto[a].eur);
  _graficas.push(new Chart(document.getElementById('gr-productos'), {
    type: 'bar',
    data: {
      labels: prodNombres,
      datasets: [{ label: '€', data: prodNombres.map(n => +porProducto[n].eur.toFixed(2)), backgroundColor: PALETA }],
    },
    options: { indexAxis: 'y', plugins: { legend: { display: false } }, scales: { x: { beginAtZero: true } } },
  }));

  /* --- ritmo por hora --- */
  const porHora = {};
  S.ventas.forEach(v => {
    const h = new Date(v.ts).getHours();
    porHora[h] = (porHora[h] || 0) + v.total;
  });
  const horas = Object.keys(porHora).map(Number).sort((a, b) => a - b);
  _graficas.push(new Chart(document.getElementById('gr-horas'), {
    type: 'bar',
    data: {
      labels: horas.map(h => h + ':00'),
      datasets: [{ label: '€', data: horas.map(h => +porHora[h].toFixed(2)), backgroundColor: '#457b9d' }],
    },
    options: { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } },
  }));

  /* --- gastos por categoría --- */
  const porCat = {};
  S.gastos.forEach(g => { porCat[g.categoria] = (porCat[g.categoria] || 0) + g.importe; });
  const cats = Object.keys(porCat);
  _graficas.push(new Chart(document.getElementById('gr-gastos'), {
    type: 'doughnut',
    data: {
      labels: cats,
      datasets: [{ data: cats.map(c => +porCat[c].toFixed(2)), backgroundColor: PALETA }],
    },
    options: { plugins: { legend: { position: 'bottom' } } },
  }));

  /* --- comparativa entre eventos (carga asíncrona) --- */
  cargarComparativa();
}

async function datosComparativa() {
  const eventos = [...S.eventos].sort((a, b) => (a.fechaInicio || '').localeCompare(b.fechaInicio || ''));
  const ventas = await dbTodos('ventas');
  const gastos = await dbTodos('gastos');
  return eventos.map(e => {
    const ing = ventas.filter(v => v.eventoId === e.id).reduce((s, v) => s + v.total, 0);
    const gas = gastos.filter(g => g.eventoId === e.id).reduce((s, g) => s + g.importe, 0);
    return { evento: e, ingresos: ing, gastos: gas, beneficio: ing - gas };
  });
}

async function cargarComparativa() {
  const datos = await datosComparativa();
  const canvas = document.getElementById('gr-comparativa');
  if (!canvas) return; // el usuario cambió de vista mientras cargaba
  _graficas.push(new Chart(canvas, {
    type: 'bar',
    data: {
      labels: datos.map(d => d.evento.nombre),
      datasets: [
        { label: 'Ingresos', data: datos.map(d => +d.ingresos.toFixed(2)), backgroundColor: '#2a9d8f' },
        { label: 'Gastos', data: datos.map(d => +d.gastos.toFixed(2)), backgroundColor: '#e63946' },
        { label: 'Beneficio', data: datos.map(d => +d.beneficio.toFixed(2)), backgroundColor: '#e9c46a' },
      ],
    },
    options: { plugins: { legend: { position: 'bottom' } }, scales: { y: { beginAtZero: true } } },
  }));
}
