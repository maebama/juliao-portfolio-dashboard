import { Search } from 'lucide-react';
import { CLASS_ORDER } from '../lib/dashboardUtils';
import { getInsightLabel } from './InsightsPanel';

function Field({ label, children }) {
  return (
    <label className="space-y-1.5">
      <span className="block text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</span>
      {children}
    </label>
  );
}

const inputClass =
  'h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition focus:border-[#E7334B] focus:ring-2 focus:ring-[#E7334B]/10';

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
    actionFilter,
    setActionFilter,
    lifecycleFilter,
    setLifecycleFilter,
    search,
    setSearch,
  } = filters;

  return (
    <div className="mb-6 space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
        <div className="mb-3 flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#F7C600]" />
          <h3 className="text-sm font-bold text-slate-900">Filtros principales</h3>
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <Field label="Unidad de negocio">
            <select value={businessUnitFilter} onChange={(event) => setBusinessUnitFilter(event.target.value)} className={inputClass} title="Unidad de negocio">
              <option value="TODAS">Todas las unidades</option>
              {(options.businessUnits || []).map((businessUnit) => <option key={businessUnit} value={businessUnit}>{businessUnit}</option>)}
            </select>
          </Field>

          <Field label="Categoría">
            <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} className={inputClass} title="Categoría">
              <option value="TODAS">Todas las categorías</option>
              {(options.categories || []).map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
          </Field>

          <Field label="Clasificación estratégica">
            <select value={classificationFilter} onChange={(event) => setClassificationFilter(event.target.value)} className={inputClass} title="Clasificación estratégica">
              <option value="TODAS">Todas las clasificaciones</option>
              {CLASS_ORDER.map((classification) => <option key={classification} value={classification}>{classification}</option>)}
            </select>
          </Field>

          <Field label="Acción recomendada">
            <select value={actionFilter} onChange={(event) => setActionFilter(event.target.value)} className={inputClass} title="Acción recomendada">
              <option value="TODAS">Todas las acciones</option>
              {(options.actions || []).map((action) => <option key={action} value={action}>{action}</option>)}
            </select>
          </Field>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="mb-3 flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#E7334B]" />
          <h3 className="text-sm font-bold text-slate-900">Filtros comerciales</h3>
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          <Field label="Rol del producto">
            <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)} className={inputClass} title="Rol del producto">
              <option value="TODOS">Todos los roles</option>
              {(options.roles || []).map((role) => <option key={role} value={role}>{role}</option>)}
            </select>
          </Field>

          <Field label="Proveedor">
            <select value={providerFilter} onChange={(event) => setProviderFilter(event.target.value)} className={inputClass} title="Proveedor">
              <option value="TODOS">Todos los proveedores</option>
              {(options.providers || []).map((provider) => <option key={provider} value={provider}>{provider}</option>)}
            </select>
          </Field>

          <Field label="Clasificación UN">
            <select value={manufactureTypeFilter} onChange={(event) => setManufactureTypeFilter(event.target.value)} className={inputClass} title="Clasificación UN">
              <option value="TODAS">Todas las clasif. UN</option>
              {(options.manufactureTypes || []).map((type) => <option key={type} value={type}>{type}</option>)}
            </select>
          </Field>

          <Field label="Ciclo de vida">
            <select value={lifecycleFilter} onChange={(event) => setLifecycleFilter(event.target.value)} className={inputClass} title="Ciclo de vida">
              <option value="TODOS">Todos los ciclos</option>
              {(options.lifecycleStatuses || []).map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          </Field>

          <Field label="Insight YoY">
            <select value={insightFilter} onChange={(event) => setInsightFilter(event.target.value)} className={inputClass} title="Insight">
              <option value="TODOS">Todos los insights</option>
              {(options.insightSummary || []).map((item) => (
                <option key={item.type} value={item.type}>{getInsightLabel(item.type)} ({item.count})</option>
              ))}
            </select>
          </Field>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <Field label="Búsqueda">
          <div className="relative max-w-2xl">
            <Search className="absolute left-3 top-3.5 text-slate-400" size={16} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar por SKU, producto, categoría, proveedor, rol o acción"
              className="h-11 w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#E7334B] focus:ring-2 focus:ring-[#E7334B]/10"
            />
          </div>
        </Field>
      </div>
    </div>
  );
}
