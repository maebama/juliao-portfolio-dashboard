import { useMemo } from 'react';
import { CLASS_ORDER } from '../lib/dashboardUtils';

export function usePortfolioMetrics(filteredProducts) {
  const distribution = useMemo(() => {
    return CLASS_ORDER.map((classification) => ({
      classification,
      productos: filteredProducts.filter((item) => item.classification === classification).length,
    }));
  }, [filteredProducts]);

  const kpis = useMemo(() => {
    const count = (classification) =>
      filteredProducts.filter((item) => item.classification === classification).length;

    return {
      total: filteredProducts.length,
      top: count('TOP'),
      a: count('A'),
      b: count('B'),
      c: count('C'),
      review: filteredProducts.filter((item) => item.recommended_action === 'REVISAR').length,
      discontinue: count('DESCONTINUAR'),
      borderline: filteredProducts.filter((item) => item.is_borderline).length,
      insights: filteredProducts.filter((item) => (item.insight?.insight_type || 'SIN_ALERTA') !== 'SIN_ALERTA').length,
    };
  }, [filteredProducts]);

  return { distribution, kpis };
}
