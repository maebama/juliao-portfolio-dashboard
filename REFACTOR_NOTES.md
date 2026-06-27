# Refactor Dashboard Juliao

## Qué cambia

- `app/page.js` queda como orquestador liviano.
- La lógica de carga queda en `hooks/useDashboard.js`.
- Las consultas Supabase quedan en `lib/dashboardService.js`.
- Utilidades de score/exportación quedan en `lib/dashboardUtils.js`.
- La UI queda dividida en componentes.

## Nuevos componentes

- `DashboardHeader.js`: título, selector de tienda, selector de período, actualizar, limpiar filtros.
- `KpiSection.js`: KPIs superiores.
- `ClassificationChart.js`: gráfica de distribución.
- `AlertsPanel.js`: alertas.
- `ProductsFilters.js`: filtros de tabla y dashboard.
- `ProductsTable.js`: tabla + exportación CSV.

## Validación esperada

1. Cargar dashboard.
2. Ver selector de tienda.
3. Cambiar tienda.
4. Ver períodos disponibles para esa tienda.
5. Confirmar que KPIs, gráfica, alertas y tabla cambian.
6. Confirmar que filtros siguen afectando todo el dashboard.
7. Confirmar exportación CSV.
