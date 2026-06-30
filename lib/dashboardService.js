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
    Fuente unificada: dashboard_export_cache.
    Devuelve ventanas acumuladas disponibles por tienda.
  */
  const rows = await fetchAllRows(() =>
    supabase
      .from('dashboard_export_cache')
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

function mapDashboardExportRow(row) {
  /*
    Mantiene compatibilidad con el dashboard actual:
    - Campo plano para CSV y futuras APIs.
    - Estructura products para no romper filtros existentes.
    - Estructura insight para no romper panel de insights.
  */
  return {
    ...row,

    id: `${row.store_id}-${row.product_id}-${row.period_start}-${row.period_end}`,

    provider_name: row.provider_name || 'SIN PROVEEDOR',
    product_role: row.product_role || 'SIN ROL',
    manufacture_type: row.manufacture_type || 'SIN CLASIFICACIÓN UN',

    products: {
      sku: row.sku,
      description: row.description,
      business_unit: row.business_unit,
      category: row.category,
      subcategory: row.subcategory,
      manufacture_type: row.manufacture_type,
      providers: {
        name: row.provider_name || 'SIN PROVEEDOR',
      },
    },

    insight: {
      insight_type: row.insight_type || 'SIN_ALERTA',
      insight_description: row.insight_description || '',
      venta_actual: row.venta_actual,
      venta_anterior: row.venta_anterior,
      variacion_venta_pct: row.variacion_venta_pct,
      unidades_actual: row.unidades_actual,
      unidades_anterior: row.unidades_anterior,
      variacion_unidades_pct: row.variacion_unidades_pct,
      margen_pct_actual: row.margen_actual,
      margen_pct_anterior: row.margen_anterior,
      variacion_margen_puntos: row.variacion_margen_puntos,
    },
  };
}

export async function getClassifiedProducts({ storeId, periodStart, periodEnd }) {
  /*
    V1.1:
    El dashboard ya no arma datos desde varias tablas.
    Lee una sola fuente plana: dashboard_export_cache.
  */
  const rows = await fetchAllRows(() =>
    supabase
      .from('dashboard_export_cache')
      .select(`
		  *,
		  score_gross_value,
		  score_quantity,
		  score_margin,
		  score_contribution
		`)
      .eq('store_id', storeId)
      .eq('period_start', periodStart)
      .eq('period_end', periodEnd)
      .order('score_total', { ascending: false })
  );

  return rows.map(mapDashboardExportRow);
  console.log(rows[0]);
}

export async function getProductRoles(storeId) {
  /*
    Se mantiene por compatibilidad.
    En V1.1 el rol ya viene desde dashboard_export_cache.
  */
  return fetchAllRows(() =>
    supabase
      .from('product_roles')
      .select('product_id, role')
      .eq('store_id', storeId)
  );
}

export async function getProductInsights({ storeId, periodStart, periodEnd }) {
  /*
    Se mantiene por compatibilidad con hooks/componentes existentes.
    En V1.1 los insights ya vienen dentro de dashboard_export_cache.
  */
  const rows = await fetchAllRows(() =>
    supabase
      .from('dashboard_export_cache')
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
        margen_actual,
        margen_anterior,
        variacion_margen_puntos,
        insight_type,
        insight_description
      `)
      .eq('store_id', storeId)
      .eq('period_start', periodStart)
      .eq('period_end', periodEnd)
  );

  return rows.map((row) => ({
    product_id: row.product_id,
    period_start: row.period_start,
    period_end: row.period_end,
    venta_actual: row.venta_actual,
    venta_anterior: row.venta_anterior,
    variacion_venta_pct: row.variacion_venta_pct,
    unidades_actual: row.unidades_actual,
    unidades_anterior: row.unidades_anterior,
    variacion_unidades_pct: row.variacion_unidades_pct,
    margen_pct_actual: row.margen_actual,
    margen_pct_anterior: row.margen_anterior,
    variacion_margen_puntos: row.variacion_margen_puntos,
    insight_type: row.insight_type,
    insight_description: row.insight_description,
  }));
}
