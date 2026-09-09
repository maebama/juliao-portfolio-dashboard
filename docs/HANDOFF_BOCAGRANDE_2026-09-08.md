# Juliao Decision Intelligence
## Handoff técnico y hallazgos — Bocagrande
Fecha: 2026-09-08

Este documento resume los aprendizajes técnicos y metodológicos obtenidos al incorporar la tienda BOCAGRANDE al modelo de Juliao Decision Intelligence. Su objetivo es permitir que una siguiente sesión o IA continúe el proyecto sin reconstruir decisiones ya tomadas.

---

## 1. Tienda incorporada

BOCAGRANDE

- Código: 015
- Store UUID: c471552f-676c-4085-a52b-3d200d413a75
- Período cargado: 2025-01-01 a 2026-08-31
- Primera venta real: 2025-01-02
- Última venta: 2026-08-31
- Productos: 1,472

Fuente original:
Vta Bocagrande Ene 25 - Ago 26 080926.xlsx

---

## 2. Carga de ventas

La fuente contenía 142,451 registros de venta.

Las ventas fueron consolidadas por:

- tienda
- producto
- fecha

Resultado en sales_history:

- 93,806 filas diarias producto-fecha
- 1,472 productos
- Unidades: 176,351
- Venta bruta: 2,047,967,670.36
- Costo generado: 1,098,891,460.87
- Margen generado: 949,076,209.49
- Margen porcentual: 46.34%

El campo "Costo promedio total" del archivo fuente corresponde al costo total de la línea, no al costo unitario.

Para cargar sales_history se calculó:

avg_cost = costo_total_fuente / quantity

La tabla posteriormente genera:

total_cost = avg_cost * quantity

Existe una diferencia de aproximadamente 60.15 entre el costo fuente y el costo generado debido a que avg_cost está definido como NUMERIC(14,2).

La diferencia es materialmente irrelevante para el scoring y se decidió no modificar el esquema.

---

## 3. Scoring comercial

Función utilizada:

fn_run_classification_period

Período Bocagrande:

2025-01-01 → 2026-08-31

Resultado base:

- TOP: 71
- A: 263
- B: 398
- C: 417
- DESCONTINUAR: 323
- Total: 1,472

El score utiliza percentiles CUME_DIST y no min-max.

Pesos:

- Venta valor: 30%
- Unidades: 20%
- Margen: 25%
- Contribución: 25%

Cortes:

- TOP: >= 85
- A: >= 70
- B: >= 50
- C: >= 30
- DESCONTINUAR: < 30

Zona gris: ±3 puntos alrededor de cada corte.

---

## 4. Clasificación estratégica

Función:

fn_run_strategic_classification

Resultado:

- TOP: 71
- A: 275
- B: 394
- C: 321
- DESCONTINUAR: 411
- Total: 1,472

La clasificación estratégica incorpora además del score:

- lifecycle
- comparación YoY
- crecimiento/caída
- evidencia
- estacionalidad
- zona gris

Productos TOP/A históricos sin movimiento reciente no deben pasar automáticamente a DESCONTINUAR; la lógica protege esos casos para revisión.

---

## 5. Lifecycle

La lógica de lifecycle es dinámica respecto al period_end.

Estados utilizados:

- EXISTENTE_COMPARABLE
- TARDIO_PREV_ACTIVO_ACTUAL
- NUEVO_ACTUAL
- TARDIO_PREV_SIN_VENTA_ACTUAL
- SIN_MOVIMIENTO_RECIENTE

Resultado Bocagrande:

- EXISTENTE_COMPARABLE: 1,075
- NUEVO_ACTUAL: 89
- SIN_MOVIMIENTO_RECIENTE: 232
- TARDIO_PREV_ACTIVO_ACTUAL: 63
- TARDIO_PREV_SIN_VENTA_ACTUAL: 13

Total: 1,472

Para Bocagrande:

- Actual comparable: enero-agosto 2026
- Comparación YoY: enero-agosto 2025
- Productos tardíos del año previo: septiembre-diciembre 2025

---

## 6. Evidencias estratégicas

Función:

fn_generate_product_evidence

Resultado:

- CAIDA: 747
- CRECIMIENTO: 463
- ESTACIONALIDAD: 235
- NUEVO: 89
- SCORE_ALTO: 732
- SIN_MOVIMIENTO: 245
- TARDIO_ACTIVO: 63
- ZONA_GRIS: 442

NUEVO y TARDIO_ACTIVO coinciden con los estados lifecycle correspondientes.

---

## 7. Roles de producto

Hallazgo metodológico importante:

Los roles NO deben copiarse entre tiendas.

El rol se calcula individualmente para cada producto dentro de cada tienda según su comportamiento comercial.

Función:

fn_assign_product_roles(store_id, config_name)

Configuración default:

- min_margin_destino = 0.350
- min_freq_rutina = 10 meses

Reglas:

- margen >= 35% y meses activos >= 10 → DESTINO
- margen >= 35% y meses activos < 10 → TEMPORADA
- margen < 35% y meses activos >= 10 → RUTINA
- margen < 35% y meses activos < 10 → CONVENIENCIA

Resultado Bocagrande:

- DESTINO: 811
- TEMPORADA: 306
- RUTINA: 215
- CONVENIENCIA: 140

Total: 1,472

Esto confirma que un mismo SKU puede tener roles diferentes en diferentes tiendas.

No heredar roles de otra tienda.

---

## 8. Hallazgo frontend importante

El dashboard inicialmente mostraba Bocagrande con período disponible pero 0 productos.

Causa:

dashboardService.js mezclaba dos fuentes:

- getAvailablePeriods → v_dashboard_export_v2
- getClassifiedProducts → dashboard_export_cache
- getProductInsights → dashboard_export_cache

dashboard_export_cache no contenía Bocagrande.

Solución:

getAvailablePeriods, getClassifiedProducts y getProductInsights deben utilizar:

v_dashboard_export_v2

Después del cambio:

- productos Bocagrande: 1,472
- insights: 1,472
- scores completos
- clasificación estratégica completa

No volver a usar dashboard_export_cache como fuente principal del dashboard.

---

## 9. Vista principal de exportación

La fuente vigente recomendada es:

v_dashboard_export_v2

Validación Bocagrande:

- 1,472 productos
- 0 score_gross_value nulos
- 0 score_quantity nulos
- 0 score_margin nulos
- 0 score_contribution nulos
- 0 strategic_classification nulos

---

## 10. Filtros del dashboard

Los insights filtran el universo visible del dashboard.

Por ejemplo, si se selecciona:

"Alto score con caída"

las tarjetas KPI, gráfica y tabla mostrarán únicamente los productos de ese insight.

Para recuperar el portafolio completo debe seleccionarse:

"Todos los insights"

o limpiar filtros.

Esto es comportamiento esperado, no un error de carga.

---

## 11. Estado final de Bocagrande

BOCAGRANDE está funcionalmente integrada.

Tiene:

- ventas
- catálogo
- proveedores
- scoring base
- clasificación estratégica
- lifecycle
- evidencias
- scores componentes
- roles propios de tienda
- disponibilidad en selector frontend
- dashboard funcional

Total final: 1,472 productos.

---

## 12. Advertencias de desarrollo conocidas

Al ejecutar npm run dev pueden aparecer:

1. Puerto 3000 ocupado.
   Next.js puede utilizar automáticamente 3001.

2. Warning:
   "Encountered a script tag while rendering React component"

3. Warning Recharts:
   width(-1) / height(-1)

Actualmente estos warnings no impiden el funcionamiento del dashboard.

No tratar estos warnings como problemas de datos o Supabase.

---

## 13. Principios que no deben romperse

- Scoring siempre por tienda.
- Roles siempre por tienda.
- No heredar roles entre tiendas.
- Productos nuevos no deben penalizarse por falta de YoY.
- Lifecycle debe depender dinámicamente de period_end.
- Utilizar v_dashboard_export_v2 como fuente frontend vigente.
- No eliminar objetos legacy hasta validar completamente su reemplazo.
- Los insights deben actuar como filtros reales del portafolio.