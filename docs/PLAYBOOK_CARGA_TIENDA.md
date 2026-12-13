# Playbook carga nueva tienda - v1 - 2026-12-13
Procedimiento actualizado a partir de cargas recientes y handoff Bocagrande. Sustituye el procedimiento antiguo de clasificacion mensual y tratamiento del costo como unitario. No modifica reglas del modelo. Verificar esquema vigente antes de ejecutar. Los marcadores XXX, STORE_UUID, INICIO, FIN y SOURCE deben sustituirse por valores comprobados; nunca ejecutar literalmente. Un paso por vez, esperar resultado.

## 1. Conversion
TXT SIESA tabulado, primeras 16 columnas; margen e impuesto se ignoran. En PowerShell:
```powershell
cd C:\juliao\dev
python convertir_txt_a_csv_juliao.py "archivo.txt" "archivo.csv"
```
CSV: fecha,co,desc_co,unidad_de_negocio,categoria,subcategoria,segmento,subsegmento,contenido,proveedor,clasificacion_un,item,desc_item,cantidad_inv,valor_subtotal_local,costo_promedio_total. Conservar ceros iniciales. Confirmar formato numerico LATAM (cantidad sin separador de miles para el SQL siguiente).

## 2. Staging
Confirmar que no haya otra carga pendiente antes de limpiar. Si el CSV correcto ya esta cargado, no limpiar. Solo staging:
```sql
TRUNCATE public.staging_sales_raw;
```
Supabase Table Editor > staging_sales_raw > Insert > Import data from CSV. Verificar columnas y filas.
```sql
SELECT COUNT(*) AS filas, COUNT(DISTINCT TRIM(item)) AS productos,
 MIN(TRIM(co)) AS codigo_tienda, MIN(TRIM(desc_co)) AS nombre_tienda,
 COUNT(DISTINCT TRIM(co)) AS codigos_distintos,
 MIN(TO_DATE(TRIM(fecha),'DD/MM/YYYY')) AS fecha_min,
 MAX(TO_DATE(TRIM(fecha),'DD/MM/YYYY')) AS fecha_max,
 SUM(REPLACE(TRIM(cantidad_inv),',','.')::numeric) AS unidades,
 SUM(REPLACE(REPLACE(REPLACE(TRIM(valor_subtotal_local),'$',''),'.',''),',','.')::numeric) AS ventas,
 SUM(REPLACE(REPLACE(REPLACE(TRIM(costo_promedio_total),'$',''),'.',''),',','.')::numeric) AS costos
FROM public.staging_sales_raw;
```
Confirmar un solo codigo, identidad, fechas, ausencia de claves vacias y formato valido. Detener ante discrepancias. Definir periodo acumulado segun cobertura confirmada, no copiar fechas de otra tienda.

## 3. Preflight
```sql
SELECT (SELECT COUNT(*) FROM public.stores WHERE code='XXX') AS tienda_existente,
 (SELECT COUNT(DISTINCT TRIM(s.item)) FROM public.staging_sales_raw s LEFT JOIN public.products p ON p.sku=TRIM(s.item) WHERE p.id IS NULL) AS productos_nuevos,
 (SELECT COUNT(DISTINCT TRIM(s.proveedor)) FROM public.staging_sales_raw s LEFT JOIN public.providers p ON p.name=TRIM(s.proveedor) WHERE NULLIF(TRIM(s.proveedor),'') IS NOT NULL AND p.id IS NULL) AS proveedores_nuevos;
```
Si tienda existente, consultar UUID e historico, fechas y solapamiento; detener y solicitar alcance autorizado. Este playbook es para tienda nueva, no reemplazo de historico.

## 4. Proveedores
```sql
SELECT DISTINCT TRIM(s.proveedor) AS proveedor_faltante
FROM public.staging_sales_raw s WHERE TRIM(s.co)='XXX'
AND NULLIF(TRIM(s.proveedor),'') IS NOT NULL
AND NOT EXISTS (SELECT 1 FROM public.providers p WHERE p.name=TRIM(s.proveedor));
```
Validar nombres y posibles variantes antes de insertar solo faltantes. Ejemplo:
```sql
INSERT INTO public.providers(name) VALUES ('NOMBRE_VALIDADO') RETURNING id,name;
```
## 5. Productos nuevos
No actualizar catalogo existente. Usar atributos de fecha mas reciente; revisar conflictos de atributos en empates antes de insertar.
```sql
WITH nuevos AS (
 SELECT DISTINCT ON (TRIM(s.item)) TRIM(s.item) AS sku,
 TRIM(s.desc_item) AS description, NULLIF(TRIM(s.unidad_de_negocio),'') AS business_unit,
 NULLIF(TRIM(s.categoria),'') AS category, NULLIF(TRIM(s.subcategoria),'') AS subcategory,
 NULLIF(TRIM(s.segmento),'') AS segment, NULLIF(TRIM(s.subsegmento),'') AS subsegment,
 NULLIF(TRIM(s.contenido),'') AS content, p.id AS provider_id,
 NULLIF(TRIM(s.clasificacion_un),'') AS manufacture_type
 FROM public.staging_sales_raw s LEFT JOIN public.providers p ON p.name=TRIM(s.proveedor)
 WHERE TRIM(s.co)='XXX' AND NOT EXISTS (SELECT 1 FROM public.products x WHERE x.sku=TRIM(s.item))
 ORDER BY TRIM(s.item), TO_DATE(TRIM(s.fecha),'DD/MM/YYYY') DESC
)
INSERT INTO public.products(sku,description,business_unit,category,subcategory,segment,subsegment,content,provider_id,manufacture_type)
SELECT sku,description,business_unit,category,subcategory,segment,subsegment,content,provider_id,manufacture_type FROM nuevos RETURNING sku,description;
```
Repetir preflight de catalogo: faltantes deben ser cero (proveedores vacios requieren revision).
## 6. Tienda
```sql
INSERT INTO public.stores(code,name) VALUES ('XXX','NOMBRE_VALIDADO') RETURNING id,code,name;
```
Guardar UUID. Antes de ventas comprobar que no existan filas para ese UUID.
## 7. Ventas
Costo promedio total de fuente es costo total de linea, no unitario. Consolidar SKU y fecha. No insertar columnas generadas total_cost y gross_margin_value. Si cantidad neta cero, avg_cost=0; revisar impacto de costo neto no cero. No repetir INSERT sin verificar persistencia.
```sql
WITH ventas AS (
 SELECT TRIM(item) AS sku, TO_DATE(TRIM(fecha),'DD/MM/YYYY') AS sale_date,
 SUM(REPLACE(TRIM(cantidad_inv),',','.')::numeric) AS quantity,
 SUM(REPLACE(REPLACE(REPLACE(TRIM(valor_subtotal_local),'$',''),'.',''),',','.')::numeric) AS gross_value,
 SUM(REPLACE(REPLACE(REPLACE(TRIM(costo_promedio_total),'$',''),'.',''),',','.')::numeric) AS total_cost
 FROM public.staging_sales_raw WHERE TRIM(co)='XXX'
 GROUP BY TRIM(item),TO_DATE(TRIM(fecha),'DD/MM/YYYY')
)
INSERT INTO public.sales_history(store_id,product_id,sale_date,quantity,gross_value,avg_cost,source_file)
SELECT 'STORE_UUID'::uuid,p.id,v.sale_date,v.quantity,v.gross_value,
 CASE WHEN v.quantity=0 THEN 0 ELSE ROUND(v.total_cost/v.quantity,2) END,'SOURCE'
FROM ventas v JOIN public.products p ON p.sku=v.sku;
```
SOURCE es nombre real TXT (escapar comillas SQL). Auditar:
```sql
SELECT COUNT(*) AS registros_consolidados,COUNT(DISTINCT product_id) AS productos,
 MIN(sale_date) AS fecha_min,MAX(sale_date) AS fecha_max,
 SUM(quantity) AS unidades,SUM(gross_value) AS ventas,SUM(total_cost) AS costos
FROM public.sales_history WHERE store_id='STORE_UUID';
```
Conciliar SKU, fechas, unidades, ventas y conteo agrupado con staging. Costo puede variar por redondeo avg_cost NUMERIC(14,2); cuantificar y explicar, detener ante diferencia no explicada.
## 8. Clasificaciones, evidencias y roles
Ejecutar cada SELECT por separado, esperar resultado y validar conteo antes del siguiente.
```sql
SELECT public.fn_run_classification_period('STORE_UUID'::uuid,'INICIO'::date,'FIN'::date,'default');
SELECT public.fn_run_strategic_classification('STORE_UUID'::uuid,'INICIO'::date,'FIN'::date);
SELECT public.fn_generate_product_evidence('STORE_UUID'::uuid,'INICIO'::date,'FIN'::date);
SELECT public.fn_assign_product_roles('STORE_UUID'::uuid,'default');
```
Si hace falta ampliar timeout, envolver una sola llamada en BEGIN; SET LOCAL statement_timeout='10min'; SELECT ...; COMMIT;. Ante error de conexion verificar persistencia en classifications_commercial_period, strategic_classifications, strategic_product_evidence o product_roles segun etapa, por tienda y periodo cuando corresponda. No asumir rollback. Roles por tienda, nunca heredados. Evidencias pueden superar numero de SKU.
## 9. Auditoria final
```sql
SELECT COUNT(*) AS productos_dashboard,COUNT(DISTINCT product_id) AS productos_unicos,
 COUNT(*) FILTER (WHERE classification IS NULL) AS sin_clasificacion,
 COUNT(*) FILTER (WHERE strategic_classification IS NULL) AS sin_clasificacion_estrategica,
 COUNT(*) FILTER (WHERE product_role IS NULL) AS sin_rol
FROM public.v_dashboard_export_v2 WHERE store_id='STORE_UUID' AND period_start='INICIO' AND period_end='FIN';
```
Conteos iguales al universo esperado y cero faltantes. Revisar scores componentes, lifecycle y distribuciones si hay discrepancias. Frontend: elegir tienda y periodo, Todos los insights, limpiar filtros, comparar universo y comprobar clasificaciones, roles e insights. Fuente vigente v_dashboard_export_v2; no volver a dashboard_export_cache. Solicitar confirmacion visual del operador.
## 10. Cierre
Registrar codigo, UUID, fuente, periodo, filas staging y consolidadas, SKU, unidades, ventas, costos y diferencia, altas catalogo, resultados de funciones, auditoria y confirmacion frontend. Learning Review incremental: consultar indice, guardar delta nuevo si procede, actualizar indice y checkpoint, verificar persistencia remota. Si no hay permiso de escritura, usar PowerShell con operador. No declarar sincronizado sin evidencia.
