import { useEffect, useMemo, useState } from 'react';

export function usePortfolioFilters(enrichedProducts) {
  /*
    Centraliza todos los filtros del dashboard.
    Todo lo filtrado impacta KPIs, gráfica, tabla, insights y exportación.
  */
  const [classificationFilter, setClassificationFilter] = useState('TODAS');
  const [businessUnitFilter, setBusinessUnitFilter] = useState('TODAS');
  const [categoryFilter, setCategoryFilter] = useState('TODAS');
  const [roleFilter, setRoleFilter] = useState('TODOS');
  const [providerFilter, setProviderFilter] = useState('TODOS');
  const [manufactureTypeFilter, setManufactureTypeFilter] = useState('TODAS');
  const [insightFilter, setInsightFilter] = useState('TODOS');
  const [search, setSearch] = useState('');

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

  const insightSummary = useMemo(() => {
    const counts = new Map();
    enrichedProducts.forEach((item) => {
      const type = item.insight?.insight_type || 'SIN_ALERTA';
      counts.set(type, (counts.get(type) || 0) + 1);
    });

    return Array.from(counts.entries()).map(([type, count]) => ({ type, count }));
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
      const matchesInsight =
        insightFilter === 'TODOS' || (item.insight?.insight_type || 'SIN_ALERTA') === insightFilter;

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
        matchesInsight &&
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
    insightFilter,
    search,
  ]);

  function resetFilters() {
    setClassificationFilter('TODAS');
    setBusinessUnitFilter('TODAS');
    setCategoryFilter('TODAS');
    setRoleFilter('TODOS');
    setProviderFilter('TODOS');
    setManufactureTypeFilter('TODAS');
    setInsightFilter('TODOS');
    setSearch('');
  }

  return {
    filteredProducts,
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
      insightFilter,
      setInsightFilter,
      search,
      setSearch,
    },
    options: {
      businessUnits,
      categories,
      roles,
      providers,
      manufactureTypes,
      insightSummary,
    },
  };
}
