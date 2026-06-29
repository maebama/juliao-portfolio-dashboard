import { supabase } from './supabase';
import { fetchAllRows } from './dashboardUtils';

export async function getStores() {
  return fetchAllRows(() =>
    supabase
      .from('stores')
      .select('id, code, name')
      .order('code', { ascending: true })
  );
}

export async function getAvailablePeriods(storeId) {
  /*
    El dashboard estratégico usa ventanas acumuladas.
    La fuente final es v_strategic_product_decision.
  */
  const rows = await fetchAllRows(() =>
    supabase
      .from('v_strategic_product_decision')
      .select('period_start, period_end')
      .eq('store_id', storeId)
      .order('period_end', { ascending: false })
      .order('period_start', { ascending: false })
  );

  const unique = new Map();
  rows.forEach((row) => {
    unique.set(`${row.period_start}|${row.period_end}`, row);
  });

  return Array.from(unique.values()).sort((a, b) => {
    if (b.period_end !== a.period_end) return b.period_end.localeCompare(a.period_end);
    return b.period_start.localeCompare(a.period_start);
  });
}

export async function getStore(storeId) {
  const { data, error } = await supabase
    .from('stores')
    .select('id, code, name')
    .eq('id', storeId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function getClassifiedProducts({ storeId, periodStart, periodEnd }) {
  /*
    Fuente principal del dashboard estratégico.

    Ya no se usa solo classifications_commercial_period. Esta vista combina:
    - score acumulado
    - clasificación base
    - clasificación estratégica final
    - acción recomendada
    - evidencias positivas y negativas
    - razón estratégica
    - ciclo de vida del producto
  */
  return fetchAllRows(() =>
    supabase
      .from('v_strategic_product_decision')
      .select(`
        store_id,
        product_id,
        period_start,
        period_end,
        score_total,
        base_classification,
        strategic_classification,
        lifecycle_status,
        growth_reference_pct,
        possible_seasonal,
        is_borderline,
        evidence_score_total,
        positive_evidence,
        negative_evidence,
        strategic_reason,
        recommended_action,
        products:product_id (
          sku,
          description,
          business_unit,
          category,
          subcategory,
          manufacture_type,
          providers:provider_id (
            name
          )
        )
      `)
      .eq('store_id', storeId)
      .eq('period_start', periodStart)
      .eq('period_end', periodEnd)
      .order('score_total', { ascending: false })
  );
}

export async function getProductRoles(storeId) {
  return fetchAllRows(() =>
    supabase
      .from('product_roles')
      .select('product_id, role')
      .eq('store_id', storeId)
  );
}

export async function getProductInsights({ storeId, periodStart, periodEnd }) {
  /*
    Insights comparativos año contra año.
    Se mantienen como filtros accionables.
  */
  return fetchAllRows(() =>
    supabase
      .from('v_product_period_comparison')
      .select(`
        product_id,
        period_start,
        period_end,
        venta_actual,
        venta_anterior,
        variacion_venta_pct,
        unidades_actual,
        unidades_anterior,
        variacion_unidades_pct,
        margen_pct_actual,
        margen_pct_anterior,
        variacion_margen_puntos,
        insight_type,
        insight_description
      `)
      .eq('store_id', storeId)
      .eq('period_start', periodStart)
      .eq('period_end', periodEnd)
  );
}
