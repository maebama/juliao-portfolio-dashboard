import { Search } from 'lucide-react';
import { CLASS_ORDER } from '../lib/dashboardUtils';
import { getInsightLabel } from './InsightsPanel';

export default function ProductsFilters({ filters, options }) {
  const {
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
  } = filters;

  return (
    <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8">
      <select
        value={businessUnitFilter}
        onChange={(event) => setBusinessUnitFilter(event.target.value)}
        className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm"
        title="Unidad de negocio"
      >
        <option value="TODAS">Todas las unidades</option>
        {(options.businessUnits || []).map((businessUnit) => (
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
        {(options.categories || []).map((category) => (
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
        {(options.roles || []).map((role) => (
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
        {(options.providers || []).map((provider) => (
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
        {(options.manufactureTypes || []).map((type) => (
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

      <select
        value={insightFilter}
        onChange={(event) => setInsightFilter(event.target.value)}
        className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm"
        title="Insight"
      >
        <option value="TODOS">Todos los insights</option>
        {(options.insightSummary || []).map((item) => (
          <option key={item.type} value={item.type}>
            {getInsightLabel(item.type)} ({item.count})
          </option>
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
  );
}
