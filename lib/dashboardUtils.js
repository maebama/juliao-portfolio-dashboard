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

export function buildClassificationObservation(item) {
  const score = Number(item.score_total || 0);
  const base = item.base_classification || 'SIN BASE';
  const strategic = item.strategic_classification || item.classification || 'SIN CLASIFICACIÓN';
  const action = item.recommended_action || 'REVISAR';
  const reason = item.strategic_reason || 'Clasificación estratégica calculada con score y contexto del producto.';
  const borderlineText = item.is_borderline
    ? ' Está en zona gris; requiere revisión comercial.'
    : '';

  return `Score ${score.toFixed(2)}. Base: ${base}. Final: ${strategic}. Acción: ${action}. ${reason}${borderlineText}`;
}

export function escapeCsvValue(value) {
  const text = value === null || value === undefined ? '' : String(value);
  const escaped = text.replace(/"/g, '""');
  return `"${escaped}"`;
}
