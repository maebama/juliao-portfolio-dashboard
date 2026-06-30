import { Download } from 'lucide-react';
import { buildClassificationObservation, escapeCsvValue } from '../lib/dashboardUtils';
import { getInsightLabel } from './InsightsPanel';
import ProductsFilters from './ProductsFilters';

function compactDate(dateString) {
  return String(dateString || '').replaceAll('-', '');
}

function formatNumber(value) {
  return Number(value || 0).toLocaleString('es-CO', { maximumFractionDigits: 0 });
}

function formatPercent(value) {
  if (value === null || value === undefined || value === '') return '';
  return `${(Number(value || 0) * 100).toFixed(1)}%`;
}

function formatMarginPoints(value) {
  if (value === null || value === undefined || value === '') return '';
  return `${(Number(value || 0) * 100).toFixed(1)} pp`;
}

function getProductField(item, field) {
  /*
    Compatible con:
    - Modelo anterior: item.products.field
    - Modelo V1.1 plano: item.field
  */
  return item.products?.[field] ?? item[field] ?? '';
}

function getProviderName(item) {
  return item.provider_name || item.products?.providers?.name || 'SIN PROVEEDOR';
}

function getManufactureType(item) {
  return item.manufacture_type || item.products?.manufacture_type || 'SIN CLASIFICACIÓN UN';
}

function buildStrategicObservation(item) {
  /*
    Observación compatible con el CSV anterior, enriquecida con la nueva lógica.
    Si la vista ya trae observation, se usa esa como fuente principal.
  */
  if (item.observation) return item.observation;

  const score = Number(item.score_total || 0).toFixed(2);
  const classification = item.strategic_classification || item.classification || '';
  const action = item.recommended_action || '';
  const growth = item.growth_reference_pct !== null && item.growth_reference_pct !== undefined
    ? ` Crecimiento referencia: ${formatPercent(item.growth_reference_pct)}.`
    : '';
  const evidence = item.positive_evidence
    ? ` Evidencias positivas: ${item.positive_evidence}.`
    : '';

  if (classification || action || evidence) {
    return `Clasificación ${classification} por score ${score}. Acción recomendada: ${action}.${growth}${evidence}`;
  }

  return buildClassificationObservation(item);
}

export default function ProductsTable({
  filteredProducts,
  totalProducts,
  filters,
  options,
  store,
  periodStart,
  periodEnd,
}) {
  function exportFilteredProductsToCsv() {
    /*
      Compatibilidad hacia atrás:
      Las primeras columnas mantienen exactamente la estructura anterior.
      Las columnas nuevas se agregan al final.
    */
    const headers = [
      'SKU',
      'Producto',
      'Unidad de negocio',
      'Categoría',
      'Subcategoría',
      'Rol del producto',
      'Proveedor',
      'Clasificación UN',
      'Score total',
      'Score venta valor',
      'Score unidades',
      'Score margen',
      'Score contribución',
      'Clasificación',
      'Zona gris',
      'Observaciones',

      /* Nuevas columnas V1.1 */
      'Clasificación base',
      'Clasificación estratégica',
      'Acción recomendada',
      'Ciclo de vida',
      'Crecimiento referencia %',
      'Score evidencias',
      'Evidencias positivas',
      'Evidencias negativas',
      'Razón estratégica',
      'Insight YoY',
      'Descripción insight YoY',
      'Venta actual',
      'Venta año anterior',
      'Var. venta %',
      'Unidades actual',
      'Unidades año anterior',
      'Var. unidades %',
      'Margen actual %',
      'Margen año anterior %',
      'Var. margen puntos',
    ];

    const rows = filteredProducts.map((item) => {
      const insight = item.insight || {};

      return [
        getProductField(item, 'sku'),
        getProductField(item, 'description'),
        getProductField(item, 'business_unit'),
        getProductField(item, 'category'),
        getProductField(item, 'subcategory'),
        item.product_role || '',
        getProviderName(item),
        getManufactureType(item),
        Number(item.score_total || 0).toFixed(2),
        Number(item.score_gross_value || 0).toFixed(2),
        Number(item.score_quantity || 0).toFixed(2),
        Number(item.score_margin || 0).toFixed(2),
        Number(item.score_contribution || 0).toFixed(2),
        item.strategic_classification || item.classification || '',
        item.is_borderline ? 'Sí' : 'No',
        buildStrategicObservation(item),

        item.base_classification || '',
        item.strategic_classification || item.classification || '',
        item.recommended_action || '',
        item.lifecycle_status || '',
        formatPercent(item.growth_reference_pct),
        Number(item.evidence_score_total || 0).toFixed(2),
        item.positive_evidence || '',
        item.negative_evidence || '',
        item.strategic_reason || '',
        getInsightLabel(insight.insight_type || item.insight_type || 'SIN_ALERTA'),
        insight.insight_description || item.insight_description || '',
        Number(insight.venta_actual ?? item.venta_actual ?? 0).toFixed(2),
        Number(insight.venta_anterior ?? item.venta_anterior ?? 0).toFixed(2),
        formatPercent(insight.variacion_venta_pct ?? item.variacion_venta_pct),
        Number(insight.unidades_actual ?? item.unidades_actual ?? 0).toFixed(2),
        Number(insight.unidades_anterior ?? item.unidades_anterior ?? 0).toFixed(2),
        formatPercent(insight.variacion_unidades_pct ?? item.variacion_unidades_pct),
        formatPercent(insight.margen_pct_actual ?? item.margen_actual),
        formatPercent(insight.margen_pct_anterior ?? item.margen_anterior),
        formatMarginPoints(insight.variacion_margen_puntos ?? item.variacion_margen_puntos),
      ];
    });

    const csvLines = [
      headers.map(escapeCsvValue).join(','),
      ...rows.map((row) => row.map(escapeCsvValue).join(',')),
    ];

    const csvContent = `\uFEFF${csvLines.join('\r\n')}`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const storeCode = store?.code || 'tienda';
    const fileName = `decision_portafolio_${storeCode}_${compactDate(periodStart)}_${compactDate(periodEnd)}.csv`;

    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);  }

  return (
    <section className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-lg font-semibold">Decisión estratégica de portafolio</h2>
          <p className="text-sm text-slate-500">
            Clasificación final TOP/A/B/C/Descontinuar con contexto, evidencias, acción recomendada e insights YoY.
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Mostrando {filteredProducts.length} de {totalProducts} productos.
          </p>
        </div>

        <button
          onClick={exportFilteredProductsToCsv}
          disabled={filteredProducts.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-950 px-4 py-3 text-sm font-medium text-white shadow-sm hover:bg-[#E7334B] disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          <Download size={16} />
          Exportar CSV
        </button>
      </div>

      <ProductsFilters filters={filters} options={options} />

      <div className="overflow-x-auto">
        <table className="w-full min-w-[2600px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
              <th className="py-3 pr-4">SKU</th>
              <th className="py-3 pr-4">Producto</th>
              <th className="py-3 pr-4">Unidad</th>
              <th className="py-3 pr-4">Categoría</th>
              <th className="py-3 pr-4">Rol</th>
              <th className="py-3 pr-4">Proveedor</th>
              <th className="py-3 pr-4 text-right">Score</th>
              <th className="py-3 pr-4">Base</th>
              <th className="py-3 pr-4">Final</th>
              <th className="py-3 pr-4">Acción</th>
              <th className="py-3 pr-4">Ciclo</th>
              <th className="py-3 pr-4 text-right">Crec.</th>
              <th className="py-3 pr-4 text-right">Evid.</th>
              <th className="py-3 pr-4">Insight YoY</th>
              <th className="py-3 pr-4 text-right">Venta act.</th>
              <th className="py-3 pr-4 text-right">Venta ant.</th>
              <th className="py-3 pr-4 text-right">Var. venta</th>
              <th className="py-3 pr-4">Evidencias +</th>
              <th className="py-3 pr-4">Evidencias -</th>
              <th className="py-3 pr-4">Razón estratégica</th>
              <th className="py-3 pr-4">Zona gris</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map((item) => {
              const insight = item.insight || {};
              return (
                <tr key={item.id || item.product_id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="py-3 pr-4 font-mono text-xs">{getProductField(item, 'sku')}</td>
                  <td className="py-3 pr-4 font-medium text-slate-900">{getProductField(item, 'description')}</td>
                  <td className="py-3 pr-4 text-slate-500">{getProductField(item, 'business_unit')}</td>
                  <td className="py-3 pr-4 text-slate-500">{getProductField(item, 'category')}</td>
                  <td className="py-3 pr-4 text-slate-500">{item.product_role}</td>
                  <td className="py-3 pr-4 text-slate-500">{getProviderName(item)}</td>
                  <td className="py-3 pr-4 text-right font-semibold">{Number(item.score_total || 0).toFixed(2)}</td>
                  <td className="py-3 pr-4"><span className="rounded-full bg-[#F7C600]/20 px-3 py-1 text-xs font-semibold text-slate-900">{item.base_classification}</span></td>
                  <td className="py-3 pr-4"><span className="rounded-full bg-[#E7334B] px-3 py-1 text-xs font-semibold text-white">{item.strategic_classification || item.classification}</span></td>
                  <td className="py-3 pr-4 text-slate-700">{item.recommended_action}</td>
                  <td className="py-3 pr-4 text-xs text-slate-500">{item.lifecycle_status}</td>
                  <td className="py-3 pr-4 text-right">{formatPercent(item.growth_reference_pct)}</td>
                  <td className="py-3 pr-4 text-right">{Number(item.evidence_score_total || 0).toFixed(0)}</td>
                  <td className="py-3 pr-4"><span className="rounded-full bg-[#F7C600]/20 px-3 py-1 text-xs font-semibold text-slate-900">{getInsightLabel(insight.insight_type || item.insight_type || 'SIN_ALERTA')}</span></td>
                  <td className="py-3 pr-4 text-right">{formatNumber(insight.venta_actual ?? item.venta_actual)}</td>
                  <td className="py-3 pr-4 text-right">{formatNumber(insight.venta_anterior ?? item.venta_anterior)}</td>
                  <td className="py-3 pr-4 text-right">{formatPercent(insight.variacion_venta_pct ?? item.variacion_venta_pct)}</td>
                  <td className="max-w-xs py-3 pr-4 text-xs leading-5 text-slate-500">{item.positive_evidence}</td>
                  <td className="max-w-xs py-3 pr-4 text-xs leading-5 text-slate-500">{item.negative_evidence}</td>
                  <td className="max-w-sm py-3 pr-4 text-xs leading-5 text-slate-500">{item.strategic_reason}</td>
                  <td className="py-3 pr-4">{item.is_borderline ? 'Sí' : 'No'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
