import { RefreshCw } from 'lucide-react';

export default function DashboardHeader({
  store,
  stores,
  storeId,
  setStoreId,
  periods,
  year,
  setYear,
  month,
  setMonth,
  onRefresh,
  onResetFilters,
}) {
  function handlePeriodChange(value) {
    const [nextYear, nextMonth] = value.split('-').map(Number);
    setYear(nextYear);
    setMonth(nextMonth);
  }

  return (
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

      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap lg:justify-end">
        <select
          value={storeId}
          onChange={(event) => setStoreId(event.target.value)}
          className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm"
          title="Tienda"
        >
          {stores.map((item) => (
            <option key={item.id} value={item.id}>
              {item.code} — {item.name}
            </option>
          ))}
        </select>

        <select
          value={`${year}-${month}`}
          onChange={(event) => handlePeriodChange(event.target.value)}
          className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm"
          title="Período"
        >
          {periods.map((item) => (
            <option key={`${item.period_year}-${item.period_month}`} value={`${item.period_year}-${item.period_month}`}>
              {String(item.period_month).padStart(2, '0')}/{item.period_year}
            </option>
          ))}
        </select>

        <button
          onClick={onResetFilters}
          className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-300 px-4 py-3 text-sm font-medium hover:bg-slate-50"
        >
          Limpiar filtros
        </button>

        <button
          onClick={onRefresh}
          className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-300 px-4 py-3 text-sm font-medium hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Actualizar
        </button>
      </div>
    </header>
  );
}
