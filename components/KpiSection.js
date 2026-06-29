import KpiCard from './KpiCard';

export default function KpiSection({ loading, kpis }) {
  return (
    <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <KpiCard title="Productos clasificados" value={loading ? '...' : kpis.total} />
      <KpiCard title="TOP" value={loading ? '...' : kpis.top} />
      <KpiCard title="Zona gris" value={loading ? '...' : kpis.borderline} />
      <KpiCard title="Insights accionables" value={loading ? '...' : kpis.insights} subtitle="Vs año anterior" />
    </section>
  );
}
