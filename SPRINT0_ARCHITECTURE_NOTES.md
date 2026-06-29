# Sprint 0 — Refactor de arquitectura del dashboard

## Objetivo

Mantener el objetivo inicial del proyecto: tomar decisiones de portafolio comercial.

El dashboard debe responder:

- qué productos potenciar,
- qué productos revisar,
- qué productos descontinuar,
- qué productos tienen riesgo,
- qué productos crecen frente al año anterior,
- qué productos pierden margen.

## Cambio realizado

Se separó el hook grande `useDashboard.js` en módulos especializados:

```txt
hooks/useDashboard.js          Orquestador
hooks/useStores.js             Tiendas y ventanas acumuladas
hooks/usePortfolioData.js      Productos, roles e insights
hooks/usePortfolioFilters.js   Filtros y opciones dependientes
hooks/usePortfolioMetrics.js   KPIs y distribución
```

## Fuente de datos principal

Score acumulado:

```txt
classifications_commercial_period
```

Insights comparativos:

```txt
v_product_period_comparison
```

## Regla estratégica

- El score permanece acumulado sobre la ventana seleccionada.
- Los insights comparan contra el mismo período del año anterior.
- Todo insight debe poder filtrar la tabla de productos.
- La exportación CSV descarga la lista filtrada actual.

## Validación esperada

Al correr local:

- el panel de insights debe mostrar conteos reales,
- hacer clic en un insight debe filtrar la tabla,
- KPIs y gráfica deben actualizarse con el filtro,
- CSV debe incluir variables de score y comparación YoY.
