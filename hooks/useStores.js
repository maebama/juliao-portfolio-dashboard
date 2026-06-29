import { useCallback, useEffect, useState } from 'react';
import { getAvailablePeriods, getStores } from '../lib/dashboardService';

const DEFAULT_STORE_ID = process.env.NEXT_PUBLIC_DEFAULT_STORE_ID || '01453079-22ec-4d19-9ee0-3fab550a048a';
const DEFAULT_PERIOD_START = process.env.NEXT_PUBLIC_DEFAULT_PERIOD_START || '2025-01-01';
const DEFAULT_PERIOD_END = process.env.NEXT_PUBLIC_DEFAULT_PERIOD_END || '2026-05-31';

export function useStores() {
  /*
    Maneja solamente selección de tienda y ventana de análisis.
    No conoce productos, filtros ni exportación.
  */
  const [stores, setStores] = useState([]);
  const [periods, setPeriods] = useState([]);
  const [storeId, setStoreId] = useState(DEFAULT_STORE_ID);
  const [periodStart, setPeriodStart] = useState(DEFAULT_PERIOD_START);
  const [periodEnd, setPeriodEnd] = useState(DEFAULT_PERIOD_END);
  const [error, setError] = useState('');

  const loadStores = useCallback(async () => {
    const storeRows = await getStores();
    setStores(storeRows || []);

    if (!storeRows.find((item) => item.id === storeId) && storeRows.length > 0) {
      setStoreId(storeRows[0].id);
    }
  }, [storeId]);

  const loadPeriods = useCallback(async () => {
    if (!storeId) return;

    const periodRows = await getAvailablePeriods(storeId);
    setPeriods(periodRows || []);

    const currentExists = periodRows.some(
      (item) => item.period_start === periodStart && item.period_end === periodEnd
    );

    if (!currentExists && periodRows.length > 0) {
      setPeriodStart(periodRows[0].period_start);
      setPeriodEnd(periodRows[0].period_end);
    }
  }, [storeId, periodStart, periodEnd]);

  useEffect(() => {
    loadStores().catch((err) => setError(err.message || 'No se pudieron cargar las tiendas.'));
  }, [loadStores]);

  useEffect(() => {
    loadPeriods().catch((err) => setError(err.message || 'No se pudieron cargar los períodos.'));
  }, [loadPeriods]);

  return {
    stores,
    periods,
    storeId,
    setStoreId,
    periodStart,
    setPeriodStart,
    periodEnd,
    setPeriodEnd,
    error,
  };
}
