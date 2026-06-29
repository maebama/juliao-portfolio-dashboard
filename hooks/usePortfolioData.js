import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  getClassifiedProducts,
  getProductInsights,
  getProductRoles,
  getStore,
} from '../lib/dashboardService';

export function usePortfolioData({ storeId, periodStart, periodEnd }) {
  /*
    Carga datos del portafolio para una tienda y ventana:
    - tienda
    - productos clasificados acumulados
    - roles
    - insights comparativos YoY
  */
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
      const [storeData, classificationData, roleData, insightData] = await Promise.all([
        getStore(storeId),
        getClassifiedProducts({ storeId, periodStart, periodEnd }),
        getProductRoles(storeId),
        getProductInsights({ storeId, periodStart, periodEnd }),
      ]);

      setStore(storeData || null);
      setProducts(classificationData || []);
      setProductRoles(roleData || []);
      setInsights(insightData || []);
    } catch (err) {
      setError(err.message || 'No se pudo cargar el dashboard.');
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
      return {
        ...item,
        llm_recommended_classification: null,
        llm_reason: null,
        product_role: roleByProductId.get(item.product_id) || 'SIN ROL',
        provider_name: product.providers?.name || 'SIN PROVEEDOR',
        manufacture_type: product.manufacture_type || 'SIN CLASIFICACIÓN UN',
        insight: insightByProductId.get(item.product_id) || {
          insight_type: 'SIN_ALERTA',
          insight_description: 'Sin insight relevante.',
        },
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
