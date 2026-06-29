import UserMenu from './UserMenu';
import { RefreshCw } from 'lucide-react';

function formatDate(dateString) {
  if (!dateString) return '';
  const [year, month, day] = dateString.split('-');
  return `${day}/${month}/${year}`;
}

const selectClass =
  'h-11 min-w-[240px] rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none transition focus:border-[#E7334B] focus:ring-2 focus:ring-[#E7334B]/10';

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
    <header className="relative overflow-hidden rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
      <div className="absolute inset-x-0 top-0 h-2 bg-gradient-to-r from-[#F7C600] via-[#F7C600] to-[#E7334B]" />
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">Dashboard comercial estratégico</p>
          <h1 className="mt-1 text-3xl font-bold text-slate-950">
            {store ? `${store.name}` : 'Portafolio Juliao'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-500">
            Decisión estratégica TOP/A/B/C/Descontinuar con score, contexto comercial, evidencias e insights YoY.
          </p>
          <p className="mt-1 text-xs font-semibold text-[#E7334B]">
            Ventana: {formatDate(periodStart)} → {formatDate(periodEnd)}
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap lg:justify-end">
          <select value={storeId} onChange={(event) => setStoreId(event.target.value)} className={selectClass} title="Tienda">
            {stores.map((item) => (
              <option key={item.id} value={item.id}>{item.code} — {item.name}</option>
            ))}
          </select>

          <select value={`${periodStart}|${periodEnd}`} onChange={(event) => handlePeriodChange(event.target.value)} className={selectClass} title="Ventana de análisis">
            {periods.map((item) => (
              <option key={`${item.period_start}|${item.period_end}`} value={`${item.period_start}|${item.period_end}`}>
                Acumulado {formatDate(item.period_start)} → {formatDate(item.period_end)}
              </option>
            ))}
          </select>

          <button onClick={onResetFilters} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 text-sm font-medium hover:bg-[#F7C600]/10">
            Limpiar filtros
          </button>

          <button onClick={onRefresh} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 text-sm font-medium text-white hover:bg-[#E7334B]">
            <RefreshCw size={16} />
            Actualizar
          </button>
		  <UserMenu />
        </div>
      </div>
    </header>
  );
}
