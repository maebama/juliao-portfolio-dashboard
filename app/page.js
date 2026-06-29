'use client';

import AuthGate from '../components/AuthGate';
import InsightsPanel from '../components/InsightsPanel';
import ClassificationChart from '../components/ClassificationChart';
import DashboardHeader from '../components/DashboardHeader';
import KpiSection from '../components/KpiSection';
import ProductsTable from '../components/ProductsTable';
import { useDashboard } from '../hooks/useDashboard';

function DashboardContent() {
  const dashboard = useDashboard();

  return (
    <main className="min-h-screen p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <DashboardHeader
          store={dashboard.store}
          stores={dashboard.stores}
          storeId={dashboard.storeId}
          setStoreId={dashboard.setStoreId}
          periods={dashboard.periods}
          periodStart={dashboard.periodStart}
          setPeriodStart={dashboard.setPeriodStart}
          periodEnd={dashboard.periodEnd}
          setPeriodEnd={dashboard.setPeriodEnd}
          onRefresh={dashboard.loadDashboard}
          onResetFilters={dashboard.resetFilters}
        />

        {dashboard.error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {dashboard.error}
          </div>
        ) : null}

        <KpiSection loading={dashboard.loading} kpis={dashboard.kpis} />

        <section className="grid gap-6 lg:grid-cols-5">
          <ClassificationChart distribution={dashboard.distribution} />
          <InsightsPanel
            insights={dashboard.options.insightSummary}
            activeInsight={dashboard.filters.insightFilter}
            setActiveInsight={dashboard.filters.setInsightFilter}
          />
        </section>

        <ProductsTable
          filteredProducts={dashboard.filteredProducts}
          totalProducts={dashboard.products.length}
          filters={dashboard.filters}
          options={dashboard.options}
          store={dashboard.store}
          periodStart={dashboard.periodStart}
          periodEnd={dashboard.periodEnd}
        />
      </div>
    </main>
  );
}

export default function Home() {
  return (
    <AuthGate>
      <DashboardContent />
    </AuthGate>
  );
}