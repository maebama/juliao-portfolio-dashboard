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
    El dashboard estratégico usa ventanas acumuladas, no meses sueltos.
    Fuente: classifications_commercial_period.
  */
  const rows = await fetchAllRows(() =>
    supabase
      .from('classifications_commercial_period')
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
    Clasificación acumulada por rango de fechas.
    Ya no consulta classifications_commercial mensual.
  */
  return fetchAllRows(() =>
    supabase
      .from('classifications_commercial_period')
      .select(`
        id,
        product_id,
        period_start,
        period_end,
        score_total,
        score_gross_value,
        score_quantity,
        score_margin,
        score_contribution,
        classification,
        is_borderline,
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
    Fuente: v_product_period_comparison.

    Regla de negocio:
    - Score permanece acumulado.
    - Insights comparan período actual vs mismo período del año anterior.
    - Cada insight debe poder filtrar la lista de productos.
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
