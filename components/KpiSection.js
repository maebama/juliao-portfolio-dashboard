import KpiCard from './KpiCard';

export default function KpiSection({ loading, kpis }) {
  return (
    <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <KpiCard title="Productos clasificados" value={loading ? '...' : kpis.total} />
      <KpiCard title="TOP estratégicos" value={loading ? '...' : kpis.top} />
      <KpiCard title="Revisar" value={loading ? '...' : kpis.review} />
      <KpiCard title="Depurar / validar" value={loading ? '...' : kpis.discontinue} />
    </section>
  );
}
