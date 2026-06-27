import { useCallback, useEffect, useMemo, useState } from 'react';
import { CLASS_ORDER } from '../lib/dashboardUtils';
import {
  getAlerts,
  getAvailablePeriods,
  getClassifiedProducts,
  getProductRoles,
  getStore,
  getStores,
} from '../lib/dashboardService';

const DEFAULT_STORE_ID = process.env.NEXT_PUBLIC_DEFAULT_STORE_ID || '01453079-22ec-4d19-9ee0-3fab550a048a';
const DEFAULT_YEAR = Number(process.env.NEXT_PUBLIC_DEFAULT_YEAR || 2026);
const DEFAULT_MONTH = Number(process.env.NEXT_PUBLIC_DEFAULT_MONTH || 4);

export function useDashboard() {
  const [stores, setStores] = useState([]);
  const [periods, setPeriods] = useState([]);
  const [storeId, setStoreId] = useState(DEFAULT_STORE_ID);
  const [year, setYear] = useState(DEFAULT_YEAR);
  const [month, setMonth] = useState(DEFAULT_MONTH);
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [productRoles, setProductRoles] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [classificationFilter, setClassificationFilter] = useState('TODAS');
  const [businessUnitFilter, setBusinessUnitFilter] = useState('TODAS');
  const [categoryFilter, setCategoryFilter] = useState('TODAS');
  const [roleFilter, setRoleFilter] = useState('TODOS');
  const [providerFilter, setProviderFilter] = useState('TODOS');
  const [manufactureTypeFilter, setManufactureTypeFilter] = useState('TODAS');
  const [search, setSearch] = useState('');

  const loadStores = useCallback(async () => {
    const storeRows = await getStores();
    setStores(storeRows);

    if (!storeRows.find((item) => item.id === storeId) && storeRows.length > 0) {
      setStoreId(storeRows[0].id);
    }
  }, [storeId]);

  const loadPeriods = useCallback(async () => {
    if (!storeId) return;
    const periodRows = await getAvailablePeriods(storeId);
    setPeriods(periodRows);

    const currentExists = periodRows.some(
      (item) => item.period_year === year && item.period_month === month
    );

    if (!currentExists && periodRows.length > 0) {
      setYear(periodRows[0].period_year);
      setMonth(periodRows[0].period_month);
    }
  }, [storeId, year, month]);

  const loadDashboard = useCallback(async () => {
    if (!storeId || !year || !month) return;

    setLoading(true);
    setError('');

    try {
      const [storeData, classificationData, roleData, alertsData] = await Promise.all([
        getStore(storeId),
        getClassifiedProducts({ storeId, year, month }),
        getProductRoles(storeId),
        getAlerts({ storeId, year, month }),
      ]);

      setStore(storeData);
      setProducts(classificationData || []);
      setProductRoles(roleData || []);
      setAlerts(alertsData || []);
    } catch (err) {
      setError(err.message || 'No se pudo cargar el dashboard.');
    } finally {
      setLoading(false);
    }
  }, [storeId, year, month]);

  useEffect(() => {
    loadStores().catch((err) => setError(err.message || 'No se pudieron cargar las tiendas.'));
  }, [loadStores]);

  useEffect(() => {
    loadPeriods().catch((err) => setError(err.message || 'No se pudieron cargar los períodos.'));
  }, [loadPeriods]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const roleByProductId = useMemo(() => {
    const map = new Map();
    productRoles.forEach((item) => map.set(item.product_id, item.role));
    return map;
  }, [productRoles]);

  const enrichedProducts = useMemo(() => {
    return products.map((item) => {
      const product = item.products || {};
      return {
        ...item,
        product_role: roleByProductId.get(item.product_id) || 'SIN ROL',
        provider_name: product.providers?.name || 'SIN PROVEEDOR',
        manufacture_type: product.manufacture_type || 'SIN CLASIFICACIÓN UN',
      };
    });
  }, [products, roleByProductId]);

  const businessUnits = useMemo(() => {
    const values = enrichedProducts.map((item) => item.products?.business_unit).filter(Boolean);
    return Array.from(new Set(values)).sort((a, b) => a.localeCompare(b));
  }, [enrichedProducts]);

  const categories = useMemo(() => {
    const values = enrichedProducts
      .filter((item) => {
        const product = item.products || {};
        return businessUnitFilter === 'TODAS' || product.business_unit === businessUnitFilter;
      })
      .map((item) => item.products?.category)
      .filter(Boolean);

    return Array.from(new Set(values)).sort((a, b) => a.localeCompare(b));
  }, [enrichedProducts, businessUnitFilter]);

  const roles = useMemo(() => {
    const values = enrichedProducts.map((item) => item.product_role).filter(Boolean);
    return Array.from(new Set(values)).sort((a, b) => a.localeCompare(b));
  }, [enrichedProducts]);

  const providers = useMemo(() => {
    const values = enrichedProducts.map((item) => item.provider_name).filter(Boolean);
    return Array.from(new Set(values)).sort((a, b) => a.localeCompare(b));
  }, [enrichedProducts]);

  const manufactureTypes = useMemo(() => {
    const values = enrichedProducts.map((item) => item.manufacture_type).filter(Boolean);
    return Array.from(new Set(values)).sort((a, b) => a.localeCompare(b));
  }, [enrichedProducts]);

  useEffect(() => {
    if (categoryFilter !== 'TODAS' && !categories.includes(categoryFilter)) {
      setCategoryFilter('TODAS');
    }
  }, [businessUnitFilter, categories, categoryFilter]);

  const filteredProducts = useMemo(() => {
    const text = search.trim().toLowerCase();

    return enrichedProducts.filter((item) => {
      const product = item.products || {};

      const matchesClassification =
        classificationFilter === 'TODAS' || item.classification === classificationFilter;
      const matchesBusinessUnit =
        businessUnitFilter === 'TODAS' || product.business_unit === businessUnitFilter;
      const matchesCategory = categoryFilter === 'TODAS' || product.category === categoryFilter;
      const matchesRole = roleFilter === 'TODOS' || item.product_role === roleFilter;
      const matchesProvider = providerFilter === 'TODOS' || item.provider_name === providerFilter;
      const matchesManufactureType =
        manufactureTypeFilter === 'TODAS' || item.manufacture_type === manufactureTypeFilter;

      const matchesSearch =
        !text ||
        product.sku?.toLowerCase().includes(text) ||
        product.description?.toLowerCase().includes(text) ||
        product.business_unit?.toLowerCase().includes(text) ||
        product.category?.toLowerCase().includes(text) ||
        item.product_role?.toLowerCase().includes(text) ||
        item.provider_name?.toLowerCase().includes(text) ||
        item.manufacture_type?.toLowerCase().includes(text);

      return (
        matchesClassification &&
        matchesBusinessUnit &&
        matchesCategory &&
        matchesRole &&
        matchesProvider &&
        matchesManufactureType &&
        matchesSearch
      );
    });
  }, [
    enrichedProducts,
    classificationFilter,
    businessUnitFilter,
    categoryFilter,
    roleFilter,
    providerFilter,
    manufactureTypeFilter,
    search,
  ]);

  const filteredAlerts = useMemo(() => {
    const visibleProductIds = new Set(filteredProducts.map((item) => item.product_id));
    return alerts.filter((alert) => visibleProductIds.has(alert.product_id));
  }, [alerts, filteredProducts]);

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
      discontinue: count('DESCONTINUAR'),
      borderline: filteredProducts.filter((item) => item.is_borderline).length,
      alerts: filteredAlerts.length,
    };
  }, [filteredProducts, filteredAlerts]);

  function resetFilters() {
    setClassificationFilter('TODAS');
    setBusinessUnitFilter('TODAS');
    setCategoryFilter('TODAS');
    setRoleFilter('TODOS');
    setProviderFilter('TODOS');
    setManufactureTypeFilter('TODAS');
    setSearch('');
  }

  return {
    stores,
    periods,
    storeId,
    setStoreId,
    year,
    setYear,
    month,
    setMonth,
    store,
    products,
    filteredProducts,
    filteredAlerts,
    distribution,
    kpis,
    loading,
    error,
    loadDashboard,
    resetFilters,
    filters: {
      classificationFilter,
      setClassificationFilter,
      businessUnitFilter,
      setBusinessUnitFilter,
      categoryFilter,
      setCategoryFilter,
      roleFilter,
      setRoleFilter,
      providerFilter,
      setProviderFilter,
      manufactureTypeFilter,
      setManufactureTypeFilter,
      search,
      setSearch,
    },
    options: {
      businessUnits,
      categories,
      roles,
      providers,
      manufactureTypes,
    },
  };
}
