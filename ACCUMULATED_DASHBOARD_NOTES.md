# Cambio a dashboard acumulado

Este cambio actualiza el dashboard para leer la clasificación estratégica acumulada desde:

`classifications_commercial_period`

En vez de la clasificación mensual:

`classifications_commercial`

## Variables de entorno nuevas

```env
NEXT_PUBLIC_DEFAULT_PERIOD_START=2025-01-01
NEXT_PUBLIC_DEFAULT_PERIOD_END=2026-05-31
```

## Archivos modificados

- `lib/dashboardService.js`
- `hooks/useDashboard.js`
- `components/DashboardHeader.js`
- `components/ProductsTable.js`
- `app/page.js`
- `.env.local.example`

## Validación esperada

Para Parque Alegra, ventana `2025-01-01 → 2026-05-31`:

- TOP: 84
- A: 201
- B: 412
- C: 424
- DESCONTINUAR: 299
- Total: 1420

Para Pie de la Popa:

- TOP: 72
- A: 280
- B: 496
- C: 519
- DESCONTINUAR: 348
- Total: 1715
