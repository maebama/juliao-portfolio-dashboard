import { Lightbulb } from 'lucide-react';

const INSIGHT_LABELS = {
  ALTO_SCORE_CAIDA: 'Alto score con caída',
  DESCONTINUAR_CAIDA: 'Descontinuar con caída',
  POTENCIAR: 'Potenciar',
  MARGEN_DETERIORADO: 'Margen deteriorado',
  CAIDA_VENTAS: 'Caída de ventas',
  CRECIMIENTO_VENTAS: 'Crecimiento de ventas',
  SIN_ALERTA: 'Sin insight relevante',
};

const INSIGHT_HELP = {
  ALTO_SCORE_CAIDA: 'Producto fuerte que cae vs año anterior.',
  DESCONTINUAR_CAIDA: 'Candidato fuerte a depuración.',
  POTENCIAR: 'Producto fuerte y creciendo.',
  MARGEN_DETERIORADO: 'Perdió margen vs año anterior.',
  CAIDA_VENTAS: 'Venta cae más de 20% vs año anterior.',
  CRECIMIENTO_VENTAS: 'Venta crece más de 20% vs año anterior.',
  SIN_ALERTA: 'Sin señal accionable prioritaria.',
};

const INSIGHT_ORDER = [
  'ALTO_SCORE_CAIDA',
  'DESCONTINUAR_CAIDA',
  'POTENCIAR',
  'MARGEN_DETERIORADO',
  'CAIDA_VENTAS',
  'CRECIMIENTO_VENTAS',
  'SIN_ALERTA',
];

export function getInsightLabel(type) {
  return INSIGHT_LABELS[type] || type || 'Sin insight';
}

export default function InsightsPanel({ insights = [], activeInsight, setActiveInsight }) {
  const orderedInsights = INSIGHT_ORDER
    .map((type) => insights.find((item) => item.type === type))
    .filter(Boolean);

  const total = insights.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200 lg:col-span-2">
      <div className="mb-4 flex items-center gap-2">
        <Lightbulb size={18} className="text-[#E7334B]" />
        <h2 className="text-lg font-semibold">Insights del portafolio</h2>
      </div>

      <p className="mb-4 text-xs leading-5 text-slate-500">
        Comparativo contra el mismo período del año anterior. Haz clic en un insight para filtrar productos, KPIs, gráfica y exportación.
      </p>

      <div className="space-y-3 max-h-80 overflow-auto pr-1">
        <button
          onClick={() => setActiveInsight('TODOS')}
          className={`w-full rounded-2xl border p-4 text-left transition ${
            activeInsight === 'TODOS'
              ? 'border-[#E7334B] bg-[#E7334B] text-white'
              : 'border-slate-200 hover:bg-[#F7C600]/10'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold">Todos los insights</p>
            <p className="text-sm font-bold">{total}</p>
          </div>
          <p className={`mt-1 text-xs ${activeInsight === 'TODOS' ? 'text-slate-200' : 'text-slate-500'}`}>
            Ver todo el portafolio filtrado.
          </p>
        </button>

        {orderedInsights.map((item) => {
          const isActive = activeInsight === item.type;
          return (
            <button
              key={item.type}
              onClick={() => setActiveInsight(item.type)}
              className={`w-full rounded-2xl border p-4 text-left transition ${
                isActive
                  ? 'border-[#E7334B] bg-[#E7334B] text-white'
                  : 'border-slate-200 hover:bg-[#F7C600]/10'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold">{getInsightLabel(item.type)}</p>
                <p className="text-sm font-bold">{item.count}</p>
              </div>
              <p className={`mt-1 text-xs ${isActive ? 'text-slate-200' : 'text-slate-500'}`}>
                {INSIGHT_HELP[item.type] || 'Insight comparativo.'}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
