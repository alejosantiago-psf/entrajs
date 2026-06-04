document.addEventListener('DOMContentLoaded', () => {
  const saldoInicial = document.getElementById('initialBalance');
  const ingresosMensuales = document.getElementById('monthlyIncome');
  const inputsGastos = Array.from(document.querySelectorAll('.expense'));
  const btnCalcular = document.getElementById('calculateBtn');
  const btnLimpiar = document.getElementById('resetBtn');

  const totalDisponibleEl = document.getElementById('totalAvailable');
  const totalGastosEl = document.getElementById('totalExpenses');
  const saldoFinalEl = document.getElementById('finalBalance');
  const desgloseEl = document.getElementById('breakdown');

  if (!btnCalcular || !btnLimpiar) {
    console.error('Botones no encontrados.');
    return;
  }

  // Formatea número como moneda ARS con separador de miles
  function formatearMoneda(valor){
    return Number(valor).toLocaleString('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 2 });
  }

  // Parsea una cadena de entrada a número (acepta comas o puntos)
  function parsearEntrada(str){
    if (!str) return 0;
    const cleaned = String(str)
      .replace(/\s/g, '')
      .replace(/\./g, '')   // quitar separador de miles
      .replace(/,/g, '.')   // coma -> punto decimal
      .replace(/[^\d.-]/g, '');
    const v = parseFloat(cleaned);
    return isNaN(v) ? 0 : v;
  }

  // Formatea el campo de entrada para mostrar separadores
  function formatearCampo(el){
    const n = parsearEntrada(el.value);
    el.value = n === 0 ? '' : n.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  // Obtiene totales y desglose como objeto
  function obtenerTotales(){
    const init = parsearEntrada(saldoInicial.value);
    const income = parsearEntrada(ingresosMensuales.value);
    const disponible = +(init + income).toFixed(2);

    const categorias = inputsGastos.map(inp => ({
      nombre: inp.dataset.category || 'Otro',
      valor: +parseFloat(parsearEntrada(inp.value)).toFixed(2)
    }));

    const totalGastos = +categorias.reduce((s, c) => s + c.valor, 0).toFixed(2);
    const saldoFinal = +(disponible - totalGastos).toFixed(2);

    return { disponible, totalGastos, saldoFinal, categorias };
  }

  // Muestra los totales y el desglose en la UI
  function mostrarTotales(totales){
    totalDisponibleEl.textContent = formatearMoneda(totales.disponible);
    totalGastosEl.textContent = formatearMoneda(totales.totalGastos);
    saldoFinalEl.textContent = formatearMoneda(totales.saldoFinal);

    desgloseEl.innerHTML = '';
    totales.categorias.forEach(cat => {
      const li = document.createElement('li');
      const porcentaje = totales.totalGastos > 0 ? Math.round((cat.valor / totales.totalGastos) * 100) : 0;
      li.innerHTML = `<span>${cat.nombre}</span><span class="value">${formatearMoneda(cat.valor)} <span class="percent">(${porcentaje}%)</span></span>`;
      desgloseEl.appendChild(li);
    });

    if (totales.saldoFinal < 0) saldoFinalEl.classList.add('negative');
    else saldoFinalEl.classList.remove('negative');
  }

  // Calcula y muestra resultados (devuelve objeto con totales)
  function calcular(){
    [saldoInicial, ingresosMensuales, ...inputsGastos].forEach(f => formatearCampo(f));
    const totales = obtenerTotales();
    mostrarTotales(totales);
    return totales;
  }

  // Eventos para botones
  btnCalcular.addEventListener('click', (e) => {
    e.preventDefault();
    const totales = calcular();
    alert(
      `Total disponible: ${formatearMoneda(totales.disponible)}\n` +
      `Total gastos: ${formatearMoneda(totales.totalGastos)}\n` +
      `Saldo final: ${formatearMoneda(totales.saldoFinal)}`
    );
  });

  btnLimpiar.addEventListener('click', (e) => {
    e.preventDefault();
    saldoInicial.value = '';
    ingresosMensuales.value = '';
    inputsGastos.forEach(i => i.value = '');
    totalDisponibleEl.textContent = '--';
    totalGastosEl.textContent = '--';
    saldoFinalEl.textContent = '--';
    saldoFinalEl.classList.remove('negative');
    desgloseEl.innerHTML = '';
  });

  // UX: formatear en blur, mostrar plain en focus
  [saldoInicial, ingresosMensuales, ...inputsGastos].forEach(el => {
    el.addEventListener('focus', () => {
      const v = parsearEntrada(el.value);
      el.value = v === 0 ? '' : String(v).replace('.', ',');
    });
    el.addEventListener('blur', () => formatearCampo(el));
    el.addEventListener('input', () => {
      el.value = el.value.replace(/[^0-9\-,.\s]/g, '');
    });
  });

  // Enter dispara calcular
  document.querySelectorAll('input').forEach(inp => {
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        btnCalcular.click();
      }
    });
  });

  // Export para pruebas
  window.obtenerTotales = obtenerTotales;
});
