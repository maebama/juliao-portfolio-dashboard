'use client';

import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Download, RefreshCw, Search } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { supabase } from '../lib/supabase';
import KpiCard from '../components/KpiCard';

const DEFAULT_STORE_ID = process.env.NEXT_PUBLIC_DEFAULT_STORE_ID || '01453079-22ec-4d19-9ee0-3fab550a048a';
const DEFAULT_YEAR = Number(process.env.NEXT_PUBLIC_DEFAULT_YEAR || 2026);
const DEFAULT_MONTH = Number(process.env.NEXT_PUBLIC_DEFAULT_MONTH || 4);

const CLASS_ORDER = ['TOP', 'A', 'B', 'C', 'DESCONTINUAR'];
const PAGE_SIZE = 1000;

async function fetchAllRows(buildQuery) {
  /*
    Supabase/PostgREST devuelve máximo 1.000 filas por consulta.
    Esta función trae todas las páginas para que el dashboard no quede recortado.
  */
  let from = 0;
  let allRows = [];

  while (true) {
    const to = from + PAGE_SIZE - 1;
    const { data, error } = await buildQuery().range(from, to);

    if (error) throw error;

    const rows = data || [];
    allRows = allRows.concat(rows);

    if (rows.length < PAGE_SIZE) break;
    from += PAGE_SIZE;
  }

  return allRows;
}


function getMainDriver(item) {
  /*
    Identifica la variable que más empuja el score del producto.
    No cambia la clasificación; solo ayuda a explicar la lectura comercial.
  */
  const drivers = [
    { label: 'venta en valor', value: Number(item.score_gross_value || 0) },
    { label: 'unidades', value: Number(item.score_quantity || 0) },
    { label: 'margen', value: Number(item.score_margin || 0) },
    { label: 'contribución', value: Number(item.score_contribution || 0) },
  ];

  return drivers.sort((a, b) => b.value - a.value)[0];
}

function buildClassificationObservation(item) {
  /*
    Campo de observaciones para explicar por qué un SKU quedó en su clasificación.
    Usa los scores ya calculados por Supabase.
  */
  const score = Number(item.score_total || 0);
  const classification = item.classification || 'SIN CLASIFICACIÓN';
  const driver = getMainDriver(item);
  const borderlineText = item.is_borderline
    ? ' Está en zona gris; requiere revisión comercial.'
    : '';

  const base = `Clasificación ${classification} por score ${score.toFixed(2)}.`;

  if (classification === 'TOP') {
    return `${base} Producto prioritario por desempeño superior; su principal fortaleza es ${driver.label} (${driver.value.toFixed(2)}).${borderlineText}`;
  }

  if (classification === 'A') {
    return `${base} Producto fuerte que debe mantenerse y gestionarse; destaca principalmente en ${driver.label} (${driver.value.toFixed(2)}).${borderlineText}`;
  }

  if (classification === 'B') {
    return `${base} Producto correcto, con desempeño medio; su mejor variable es ${driver.label} (${driver.value.toFixed(2)}).${borderlineText}`;
  }

  if (classification === 'C') {
    return `${base} Producto débil para seguimiento; revisar precio, exhibición, inventario o promoción. Mejor variable: ${driver.label} (${driver.value.toFixed(2)}).${borderlineText}`;
  }

  if (classification === 'DESCONTINUAR') {
    return `${base} Candidato a descontinuar o depurar por bajo desempeño relativo. Revisar antes de retirar si cumple rol estratégico, tráfico o temporada.${borderlineText}`;
  }

  return `${base}${borderlineText}`;
}

export default function Home() {
  const [storeId] = useState(DEFAULT_STORE_ID);
  const [year] = useState(DEFAULT_YEAR);
  const [month] = useState(DEFAULT_MONTH);
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [classificationFilter, setClassificationFilter] = useState('TODAS');
  const [businessUnitFilter, setBusinessUnitFilter] = useState('TODAS');
  const [categoryFilter, setCategoryFilter] = useState('TODAS');
  const [roleFilter, setRoleFilter] = useState('TODOS');
  const [providerFilter, setProviderFilter] = useState('TODOS');
  const [manufactureTypeFilter, setManufactureTypeFilter] = useState('TODAS');
  const [productRoles, setProductRoles] = useState([]);
  const [search, setSearch] = useState('');

  async function loadDashboard() {
    setLoading(true);
    setError('');

    try {
      const { data: storeData, error: storeError } = await supabase
        .from('stores')
        .select('id, code, name')
        .eq('id', storeId)
        .maybeSingle();

      if (storeError) throw storeError;
      setStore(
        storeData || {
          id: storeId,
          code: '024',
          name: 'PARQUE ALEGRA',
        }
      );

      const classificationData = await fetchAllRows(() =>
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

      setProducts(classificationData || []);

      /*
        Cargar roles estratégicos por producto.
        Los roles dependen de tienda + SKU, por eso se consultan aparte y se cruzan en memoria.
      */
      const roleData = await fetchAllRows(() =>
        supabase
          .from('product_roles')
          .select('product_id, role')
          .eq('store_id', storeId)
      );

      setProductRoles(roleData || []);

      const { data: alertsData, error: alertsError } = await supabase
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

      if (alertsError) throw alertsError;
      setAlerts(alertsData || []);
    } catch (err) {
      setError(err.message || 'No se pudo cargar el dashboard.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);


  const roleByProductId = useMemo(() => {
    /*
      Mapa rápido product_id -> rol estratégico.
      Ejemplo de rol: DESTINO, TEMPORADA, CONVENIENCIA, RUTINA.
    */
    const map = new Map();
    productRoles.forEach((item) => {
      map.set(item.product_id, item.role);
    });
    return map;
  }, [productRoles]);

  const enrichedProducts = useMemo(() => {
    /*
      Agrega al producto clasificado datos auxiliares para filtros y exportación:
      - rol estratégico
      - proveedor
      - clasificación UN / tipo fabricación
    */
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
    /*
      Lista única de unidades de negocio disponibles en los productos cargados.
      Se alimenta desde products.business_unit, que viene en la consulta de Supabase.
    */
    const values = enrichedProducts
      .map((item) => item.products?.business_unit)
      .filter(Boolean);

    return Array.from(new Set(values)).sort((a, b) => a.localeCompare(b));
  }, [products]);

  const categories = useMemo(() => {
    /*
      Lista única de categorías dependiente de la unidad de negocio seleccionada.
      Si businessUnitFilter = TODAS, muestra todas las categorías.
      Si hay una unidad seleccionada, muestra solo sus categorías.
    */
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
    /*
      Cuando cambia la unidad de negocio, la categoría seleccionada puede dejar
      de existir dentro de esa unidad. En ese caso la reseteamos a TODAS.
    */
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

      const matchesCategory =
        categoryFilter === 'TODAS' || product.category === categoryFilter;

      const matchesRole =
        roleFilter === 'TODOS' || item.product_role === roleFilter;

      const matchesProvider =
        providerFilter === 'TODOS' || item.provider_name === providerFilter;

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
    /*
      Las alertas también respetan los filtros del dashboard.
      Si el producto de la alerta no está en la tabla filtrada, no se muestra.
    */
    const visibleProductIds = new Set(filteredProducts.map((item) => item.product_id));
    return alerts.filter((alert) => visibleProductIds.has(alert.product_id));
  }, [alerts, filteredProducts]);

  const distribution = useMemo(() => {
    /*
      La gráfica usa productos filtrados, no el universo completo.
      Así todos los filtros impactan todo el dashboard.
    */
    return CLASS_ORDER.map((classification) => ({
      classification,
      productos: filteredProducts.filter((item) => item.classification === classification).length,
    }));
  }, [filteredProducts]);

  const kpis = useMemo(() => {
    /*
      KPIs calculados sobre el subconjunto filtrado.
    */
    const count = (classification) => filteredProducts.filter((item) => item.classification === classification).length;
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

  function escapeCsvValue(value) {
    /*
      Convierte cualquier valor a un campo CSV seguro.
      - Escapa comillas dobles.
      - Protege comas, saltos de línea y punto y coma.
      - Excel abre este CSV correctamente.
    */
    const text = value === null || value === undefined ? '' : String(value);
    const escaped = text.replace(/"/g, '""');
    return `"${escaped}"`;
  }

  function resetFilters() {
    /* Limpia todos los filtros del dashboard. */
    setClassificationFilter('TODAS');
    setBusinessUnitFilter('TODAS');
    setCategoryFilter('TODAS');
    setRoleFilter('TODOS');
    setProviderFilter('TODOS');
    setManufactureTypeFilter('TODAS');
    setSearch('');
  }

  function exportFilteredProductsToCsv() {
    /*
      Exporta exactamente la tabla filtrada en pantalla.
      No usa librerías externas, para evitar problemas con npm/xlsx.
      Incluye una columna de observaciones para explicar la clasificación.
    */
    const headers = [
      'SKU',
      'Producto',
      'Unidad de negocio',
      'Categoría',
      'Subcategoría',
      'Rol del producto',
      'Proveedor',
      'Clasificación UN',
      'Score total',
      'Score venta valor',
      'Score unidades',
      'Score margen',
      'Score contribución',
      'Clasificación',
      'Zona gris',
      'Recomendación IA',
      'Razón IA',
      'Observaciones',
    ];

    const rows = filteredProducts.map((item) => {
      const product = item.products || {};

      return [
        product.sku || '',
        product.description || '',
        product.business_unit || '',
        product.category || '',
        product.subcategory || '',
        item.product_role || '',
        item.provider_name || '',
        item.manufacture_type || '',
        Number(item.score_total || 0).toFixed(2),
        Number(item.score_gross_value || 0).toFixed(2),
        Number(item.score_quantity || 0).toFixed(2),
        Number(item.score_margin || 0).toFixed(2),
        Number(item.score_contribution || 0).toFixed(2),
        item.classification || '',
        item.is_borderline ? 'Sí' : 'No',
        item.llm_recommended_classification || '',
        item.llm_reason || '',
        buildClassificationObservation(item),
      ];
    });

    const csvLines = [
      headers.map(escapeCsvValue).join(','),
      ...rows.map((row) => row.map(escapeCsvValue).join(',')),
    ];

    /*
      BOM UTF-8: ayuda a que Excel abra acentos y ñ correctamente.
    */
    const csvContent = `\uFEFF${csvLines.join('\r\n')}`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const storeCode = store?.code || 'tienda';
    const fileName = `productos_clasificados_${storeCode}_${year}_${String(month).padStart(2, '0')}.csv`;

    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <main className="min-h-screen p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-col gap-4 rounded-3xl bg-white p-6 shadow-sm border border-slate-200 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">Dashboard comercial</p>
            <h1 className="mt-1 text-3xl font-bold text-slate-950">
              {store ? `${store.name} — ${String(month).padStart(2, '0')}/${year}` : 'Portafolio Juliao'}
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Clasificación TOP/A/B/C/Descontinuar con score multivariable.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={resetFilters}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-300 px-4 py-3 text-sm font-medium hover:bg-slate-50"
            >
              Limpiar filtros
            </button>
            <button
              onClick={loadDashboard}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-300 px-4 py-3 text-sm font-medium hover:bg-slate-50"
            >
              <RefreshCw size={16} />
              Actualizar
            </button>
          </div>
        </header>

        {error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <KpiCard title="Productos clasificados" value={loading ? '...' : kpis.total} />
          <KpiCard title="TOP" value={loading ? '...' : kpis.top} />
          <KpiCard title="Zona gris" value={loading ? '...' : kpis.borderline} />
          <KpiCard title="Alertas visibles" value={loading ? '...' : kpis.alerts} subtitle="Últimas 30 alertas" />
        </section>

        <section className="grid gap-6 lg:grid-cols-5">
          <div className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200 lg:col-span-3">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Distribución por clasificación</h2>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={distribution}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="classification" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="productos" radius={[10, 10, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200 lg:col-span-2">
            <div className="mb-4 flex items-center gap-2">
              <AlertTriangle size={18} />
              <h2 className="text-lg font-semibold">Alertas</h2>
            </div>
            <div className="space-y-3 max-h-80 overflow-auto pr-1">
              {filteredAlerts.length === 0 ? (
                <p className="text-sm text-slate-500">No hay alertas para este período.</p>
              ) : (
                filteredAlerts.map((alert) => (
                  <div key={alert.id} className="rounded-2xl border border-slate-200 p-4">
                    <p className="text-xs font-semibold text-slate-500">{alert.severity}</p>
                    <p className="mt-1 text-sm font-semibold text-slate-900">{alert.title}</p>
                    <p className="mt-1 text-xs text-slate-500">{alert.description}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
          <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-semibold">Productos clasificados</h2>
              <p className="text-sm text-slate-500">
                Filtra por unidad de negocio, categoría dependiente, rol, proveedor, clasificación UN, clasificación comercial, SKU o descripción.
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Mostrando {filteredProducts.length} de {products.length} productos.
              </p>
            </div>

            <button
              onClick={exportFilteredProductsToCsv}
              disabled={filteredProducts.length === 0}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-950 px-4 py-3 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <Download size={16} />
              Exportar CSV
            </button>
          </div>

          <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
            <select
              value={businessUnitFilter}
              onChange={(event) => setBusinessUnitFilter(event.target.value)}
              className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm"
              title="Unidad de negocio"
            >
              <option value="TODAS">Todas las unidades</option>
              {businessUnits.map((businessUnit) => (
                <option key={businessUnit} value={businessUnit}>{businessUnit}</option>
              ))}
            </select>

            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm"
              title="Categoría"
            >
              <option value="TODAS">Todas las categorías</option>
              {categories.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>

            <select
              value={roleFilter}
              onChange={(event) => setRoleFilter(event.target.value)}
              className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm"
              title="Rol del producto"
            >
              <option value="TODOS">Todos los roles</option>
              {roles.map((role) => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>

            <select
              value={providerFilter}
              onChange={(event) => setProviderFilter(event.target.value)}
              className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm"
              title="Proveedor"
            >
              <option value="TODOS">Todos los proveedores</option>
              {providers.map((provider) => (
                <option key={provider} value={provider}>{provider}</option>
              ))}
            </select>

            <select
              value={manufactureTypeFilter}
              onChange={(event) => setManufactureTypeFilter(event.target.value)}
              className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm"
              title="Clasificación UN"
            >
              <option value="TODAS">Todas las clasif. UN</option>
              {manufactureTypes.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>

            <select
              value={classificationFilter}
              onChange={(event) => setClassificationFilter(event.target.value)}
              className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm"
              title="Clasificación"
            >
              <option value="TODAS">Todas las clasificaciones</option>
              {CLASS_ORDER.map((classification) => (
                <option key={classification} value={classification}>{classification}</option>
              ))}
            </select>

            <div className="relative">
              <Search className="absolute left-3 top-3.5 text-slate-400" size={16} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar producto"
                className="w-full rounded-2xl border border-slate-300 py-3 pl-10 pr-4 text-sm"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1600px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
                  <th className="py-3 pr-4">SKU</th>
                  <th className="py-3 pr-4">Producto</th>
                  <th className="py-3 pr-4">Unidad</th>
                  <th className="py-3 pr-4">Categoría</th>
                  <th className="py-3 pr-4">Rol</th>
                  <th className="py-3 pr-4">Proveedor</th>
                  <th className="py-3 pr-4">Clasif. UN</th>
                  <th className="py-3 pr-4 text-right">Score</th>
                  <th className="py-3 pr-4 text-right">Venta</th>
                  <th className="py-3 pr-4 text-right">Unid.</th>
                  <th className="py-3 pr-4 text-right">Margen</th>
                  <th className="py-3 pr-4">Clasificación</th>
                  <th className="py-3 pr-4">Observaciones</th>
                  <th className="py-3 pr-4">Zona gris</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((item) => {
                  const product = item.products || {};
                  return (
                    <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="py-3 pr-4 font-mono text-xs">{product.sku}</td>
                      <td className="py-3 pr-4 font-medium text-slate-900">{product.description}</td>
                      <td className="py-3 pr-4 text-slate-500">{product.business_unit}</td>
                      <td className="py-3 pr-4 text-slate-500">{product.category}</td>
                      <td className="py-3 pr-4 text-slate-500">{item.product_role}</td>
                      <td className="py-3 pr-4 text-slate-500">{item.provider_name}</td>
                      <td className="py-3 pr-4 text-slate-500">{item.manufacture_type}</td>
                      <td className="py-3 pr-4 text-right font-semibold">{Number(item.score_total).toFixed(2)}</td>
                      <td className="py-3 pr-4 text-right">{Number(item.score_gross_value).toFixed(2)}</td>
                      <td className="py-3 pr-4 text-right">{Number(item.score_quantity).toFixed(2)}</td>
                      <td className="py-3 pr-4 text-right">{Number(item.score_margin).toFixed(2)}</td>
                      <td className="py-3 pr-4">
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">
                          {item.classification}
                        </span>
                      </td>
                      <td className="max-w-sm py-3 pr-4 text-xs leading-5 text-slate-500">
                        {buildClassificationObservation(item)}
                      </td>
                      <td className="py-3 pr-4">{item.is_borderline ? 'Sí' : 'No'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
