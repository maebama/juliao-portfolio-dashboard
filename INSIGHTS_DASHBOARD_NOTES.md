# Dashboard con insights comparativos

## Objetivo

Mantener el objetivo inicial del proyecto: ayudar a tomar decisiones de portafolio comercial.

El score sigue siendo acumulado y descargable. Los insights comparan el período actual contra el mismo período del año anterior y sirven como filtros accionables.

## Cambios incluidos

- Panel derecho cambiado de Alertas a Insights del portafolio.
- Cada insight es clicable y filtra:
  - KPIs
  - gráfica
  - tabla
  - exportación CSV
- Nuevo filtro desplegable por insight.
- CSV incluye métricas comparativas:
  - venta actual
  - venta año anterior
  - variación venta
  - unidades actual/anterior
  - margen actual/anterior
  - variación margen
  - insight y descripción

## Fuente de datos

- Score acumulado: `classifications_commercial_period`
- Comparativo año anterior: `v_product_period_comparison`

