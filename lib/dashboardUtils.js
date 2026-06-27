export const CLASS_ORDER = ['TOP', 'A', 'B', 'C', 'DESCONTINUAR'];
export const PAGE_SIZE = 1000;

export async function fetchAllRows(buildQuery) {
  let from = 0;
  let allRows = [];

  while (true) {
    const to = from + PAGE_SIZE - 1;
    const { data, error } = await buildQuery().range(from, to);
    if (error) throw error;

    const rows = data || [];
    allRows = allRows.concat(rows);

    if (rows.length < PAGE_SIZE) break;
    from += PAGE_SIZE;
  }

  return allRows;
}

export function getMainDriver(item) {
  const drivers = [
    { label: 'venta en valor', value: Number(item.score_gross_value || 0) },
    { label: 'unidades', value: Number(item.score_quantity || 0) },
    { label: 'margen', value: Number(item.score_margin || 0) },
    { label: 'contribución', value: Number(item.score_contribution || 0) },
  ];

  return drivers.sort((a, b) => b.value - a.value)[0];
}

export function buildClassificationObservation(item) {
  const score = Number(item.score_total || 0);
  const classification = item.classification || 'SIN CLASIFICACIÓN';
  const driver = getMainDriver(item);
  const borderlineText = item.is_borderline
    ? ' Está en zona gris; requiere revisión comercial.'
    : '';

  const base = `Clasificación ${classification} por score ${score.toFixed(2)}.`;

  if (classification === 'TOP') {
    return `${base} Producto prioritario por desempeño superior; su principal fortaleza es ${driver.label} (${driver.value.toFixed(2)}).${borderlineText}`;
  }

  if (classification === 'A') {
    return `${base} Producto fuerte que debe mantenerse y gestionarse; destaca principalmente en ${driver.label} (${driver.value.toFixed(2)}).${borderlineText}`;
  }

  if (classification === 'B') {
    return `${base} Producto correcto, con desempeño medio; su mejor variable es ${driver.label} (${driver.value.toFixed(2)}).${borderlineText}`;
  }

  if (classification === 'C') {
    return `${base} Producto débil para seguimiento; revisar precio, exhibición, inventario o promoción. Mejor variable: ${driver.label} (${driver.value.toFixed(2)}).${borderlineText}`;
  }

  if (classification === 'DESCONTINUAR') {
    return `${base} Candidato a descontinuar o depurar por bajo desempeño relativo. Revisar antes de retirar si cumple rol estratégico, tráfico o temporada.${borderlineText}`;
  }

  return `${base}${borderlineText}`;
}

export function escapeCsvValue(value) {
  const text = value === null || value === undefined ? '' : String(value);
  const escaped = text.replace(/"/g, '""');
  return `"${escaped}"`;
}
