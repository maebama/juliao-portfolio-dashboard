import { AlertTriangle } from 'lucide-react';

export default function AlertsPanel({ alerts }) {
  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200 lg:col-span-2">
      <div className="mb-4 flex items-center gap-2">
        <AlertTriangle size={18} />
        <h2 className="text-lg font-semibold">Alertas</h2>
      </div>
      <div className="space-y-3 max-h-80 overflow-auto pr-1">
        {alerts.length === 0 ? (
          <p className="text-sm text-slate-500">No hay alertas para este período.</p>
        ) : (
          alerts.map((alert) => (
            <div key={alert.id} className="rounded-2xl border border-slate-200 p-4">
              <p className="text-xs font-semibold text-slate-500">{alert.severity}</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">{alert.title}</p>
              <p className="mt-1 text-xs text-slate-500">{alert.description}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
