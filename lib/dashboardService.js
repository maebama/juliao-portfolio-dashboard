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
  const rows = await fetchAllRows(() =>
    supabase
      .from('classifications_commercial')
      .select('period_year, period_month')
      .eq('store_id', storeId)
      .order('period_year', { ascending: false })
      .order('period_month', { ascending: false })
  );

  const unique = new Map();
  rows.forEach((row) => {
    unique.set(`${row.period_year}-${row.period_month}`, row);
  });

  return Array.from(unique.values()).sort((a, b) => {
    if (b.period_year !== a.period_year) return b.period_year - a.period_year;
    return b.period_month - a.period_month;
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

export async function getClassifiedProducts({ storeId, year, month }) {
  return fetchAllRows(() =>
    supabase
      .from('classifications_commercial')
      .select(`
        id,
        product_id,
        score_total,
        score_gross_value,
        score_quantity,
        score_margin,
        score_contribution,
        classification,
        is_borderline,
        llm_recommended_classification,
        llm_reason,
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
      .eq('period_year', year)
      .eq('period_month', month)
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

export async function getAlerts({ storeId, year, month }) {
  const { data, error } = await supabase
    .from('alerts')
    .select(`
      id,
      alert_type,
      severity,
      title,
      description,
      product_id,
      products:product_id (
        sku,
        description
      )
    `)
    .eq('store_id', storeId)
    .eq('period_year', year)
    .eq('period_month', month)
    .order('created_at', { ascending: false })
    .limit(30);

  if (error) throw error;
  return data || [];
}
