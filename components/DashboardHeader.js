import { RefreshCw } from 'lucide-react';

function formatDate(dateString) {
  if (!dateString) return '';
  const [year, month, day] = dateString.split('-');
  return `${day}/${month}/${year}`;
}

export default function DashboardHeader({
  store,
  stores,
  storeId,
  setStoreId,
  periods,
  periodStart,
  setPeriodStart,
  periodEnd,
  setPeriodEnd,
  onRefresh,
  onResetFilters,
}) {
  function handlePeriodChange(value) {
    const [nextStart, nextEnd] = value.split('|');
    setPeriodStart(nextStart);
    setPeriodEnd(nextEnd);
  }

  return (
    <header className="flex flex-col gap-4 rounded-3xl bg-white p-6 shadow-sm border border-slate-200 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500">Dashboard comercial estratégico</p>
        <h1 className="mt-1 text-3xl font-bold text-slate-950">
          {store ? `${store.name}` : 'Portafolio Juliao'}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Clasificación acumulada TOP/A/B/C/Descontinuar por ventana de análisis.
        </p>
        <p className="mt-1 text-xs font-medium text-slate-400">
          Ventana: {formatDate(periodStart)} → {formatDate(periodEnd)}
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
          value={`${periodStart}|${periodEnd}`}
          onChange={(event) => handlePeriodChange(event.target.value)}
          className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm"
          title="Ventana de análisis"
        >
          {periods.map((item) => (
            <option key={`${item.period_start}|${item.period_end}`} value={`${item.period_start}|${item.period_end}`}>
              Acumulado {formatDate(item.period_start)} → {formatDate(item.period_end)}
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
