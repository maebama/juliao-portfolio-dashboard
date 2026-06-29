# Dashboard estratégico — v_strategic_product_decision

## Cambio principal

El dashboard ahora usa `v_strategic_product_decision` como fuente principal de productos.

Esta vista contiene:

- score acumulado
- clasificación base
- clasificación estratégica final
- acción recomendada
- ciclo de vida
- crecimiento contra referencia
- evidencias positivas
- evidencias negativas
- razón estratégica

Los insights YoY siguen usando `v_product_period_comparison` como filtro accionable.

## Archivos principales

- `lib/dashboardService.js`
- `hooks/usePortfolioData.js`
- `hooks/usePortfolioFilters.js`
- `hooks/usePortfolioMetrics.js`
- `components/ProductsFilters.js`
- `components/ProductsTable.js`
- `components/KpiSection.js`
- `lib/dashboardUtils.js`

## Validación esperada

La tabla debe mostrar:

- clasificación base
- clasificación final
- acción recomendada
- ciclo de vida
- evidencias
- razón estratégica

El CSV exporta la vista filtrada actual.
