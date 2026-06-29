import { useMemo } from 'react';
import { usePortfolioData } from './usePortfolioData';
import { usePortfolioFilters } from './usePortfolioFilters';
import { usePortfolioMetrics } from './usePortfolioMetrics';
import { useStores } from './useStores';

export function useDashboard() {
  /*
    Orquestador del dashboard.
    No contiene lógica pesada: delega en hooks especializados.
  */
  const storeState = useStores();

  const portfolio = usePortfolioData({
    storeId: storeState.storeId,
    periodStart: storeState.periodStart,
    periodEnd: storeState.periodEnd,
  });

  const filterState = usePortfolioFilters(portfolio.enrichedProducts);
  const metrics = usePortfolioMetrics(filterState.filteredProducts);

  const error = useMemo(() => {
    return storeState.error || portfolio.error || '';
  }, [storeState.error, portfolio.error]);

  return {
    stores: storeState.stores,
    periods: storeState.periods,
    storeId: storeState.storeId,
    setStoreId: storeState.setStoreId,
    periodStart: storeState.periodStart,
    setPeriodStart: storeState.setPeriodStart,
    periodEnd: storeState.periodEnd,
    setPeriodEnd: storeState.setPeriodEnd,
    store: portfolio.store,
    products: portfolio.products,
    filteredProducts: filterState.filteredProducts,
    distribution: metrics.distribution,
    kpis: metrics.kpis,
    loading: portfolio.loading,
    error,
    loadDashboard: portfolio.loadPortfolio,
    resetFilters: filterState.resetFilters,
    filters: filterState.filters,
    options: filterState.options,
  };
}
