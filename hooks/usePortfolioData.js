import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  getClassifiedProducts,
  getProductInsights,
  getProductRoles,
  getStore,
} from '../lib/dashboardService';

export function usePortfolioData({ storeId, periodStart, periodEnd }) {
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [productRoles, setProductRoles] = useState([]);
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPortfolio = useCallback(async () => {
    if (!storeId || !periodStart || !periodEnd) return;

    setLoading(true);
    setError('');

    try {
      const [storeData, strategicData, roleData, insightData] = await Promise.all([
        getStore(storeId),
        getClassifiedProducts({ storeId, periodStart, periodEnd }),
        getProductRoles(storeId),
        getProductInsights({ storeId, periodStart, periodEnd }),
      ]);

      setStore(storeData || null);
      setProducts(strategicData || []);
      setProductRoles(roleData || []);
      setInsights(insightData || []);
    } catch (err) {
      setError(err.message || 'No se pudo cargar el dashboard estratégico.');
      setProducts([]);
      setProductRoles([]);
      setInsights([]);
    } finally {
      setLoading(false);
    }
  }, [storeId, periodStart, periodEnd]);

  useEffect(() => {
    loadPortfolio();
  }, [loadPortfolio]);

  const roleByProductId = useMemo(() => {
    const map = new Map();
    productRoles.forEach((item) => map.set(item.product_id, item.role));
    return map;
  }, [productRoles]);

  const insightByProductId = useMemo(() => {
    const map = new Map();
    insights.forEach((item) => map.set(item.product_id, item));
    return map;
  }, [insights]);

  const enrichedProducts = useMemo(() => {
    return products.map((item) => {
      const product = item.products || {};
      const insight = insightByProductId.get(item.product_id) || {
        insight_type: 'SIN_ALERTA',
        insight_description: 'Sin insight relevante.',
      };

      return {
        ...item,
        id: `${item.store_id}-${item.product_id}-${item.period_start}-${item.period_end}`,
        classification: item.strategic_classification,
		score_gross_value: Number(item.score_gross_value || 0),
		score_quantity: Number(item.score_quantity || 0),
		score_margin: Number(item.score_margin || 0),
		score_contribution: Number(item.score_contribution || 0),
        llm_recommended_classification: null,
        llm_reason: null,
        product_role: roleByProductId.get(item.product_id) || 'SIN ROL',
        provider_name: product.providers?.name || 'SIN PROVEEDOR',
        manufacture_type: product.manufacture_type || 'SIN CLASIFICACIÓN UN',
        insight,
      };
    });
  }, [products, roleByProductId, insightByProductId]);

  return {
    store,
    products,
    enrichedProducts,
    insights,
    loading,
    error,
    loadPortfolio,
  };
}
