import { Download } from 'lucide-react';
import { buildClassificationObservation, escapeCsvValue } from '../lib/dashboardUtils';
import ProductsFilters from './ProductsFilters';

export default function ProductsTable({
  filteredProducts,
  totalProducts,
  filters,
  options,
  store,
  year,
  month,
}) {
  function exportFilteredProductsToCsv() {
    const headers = [
      'SKU',
      'Producto',
      'Unidad de negocio',
      'Categoría',
      'Subcategoría',
      'Rol del producto',
      'Proveedor',
      'Clasificación UN',
      'Score total',
      'Score venta valor',
      'Score unidades',
      'Score margen',
      'Score contribución',
      'Clasificación',
      'Zona gris',
      'Recomendación IA',
      'Razón IA',
      'Observaciones',
    ];

    const rows = filteredProducts.map((item) => {
      const product = item.products || {};
      return [
        product.sku || '',
        product.description || '',
        product.business_unit || '',
        product.category || '',
        product.subcategory || '',
        item.product_role || '',
        item.provider_name || '',
        item.manufacture_type || '',
        Number(item.score_total || 0).toFixed(2),
        Number(item.score_gross_value || 0).toFixed(2),
        Number(item.score_quantity || 0).toFixed(2),
        Number(item.score_margin || 0).toFixed(2),
        Number(item.score_contribution || 0).toFixed(2),
        item.classification || '',
        item.is_borderline ? 'Sí' : 'No',
        item.llm_recommended_classification || '',
        item.llm_reason || '',
        buildClassificationObservation(item),
      ];
    });

    const csvLines = [
      headers.map(escapeCsvValue).join(','),
      ...rows.map((row) => row.map(escapeCsvValue).join(',')),
    ];

    const csvContent = `\uFEFF${csvLines.join('\r\n')}`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const storeCode = store?.code || 'tienda';
    const fileName = `productos_clasificados_${storeCode}_${year}_${String(month).padStart(2, '0')}.csv`;

    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <section className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-lg font-semibold">Productos clasificados</h2>
          <p className="text-sm text-slate-500">
            Filtra por unidad de negocio, categoría dependiente, rol, proveedor, clasificación UN, clasificación comercial, SKU o descripción.
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Mostrando {filteredProducts.length} de {totalProducts} productos.
          </p>
        </div>

        <button
          onClick={exportFilteredProductsToCsv}
          disabled={filteredProducts.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-950 px-4 py-3 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          <Download size={16} />
          Exportar CSV
        </button>
      </div>

      <ProductsFilters filters={filters} options={options} />

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1600px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
              <th className="py-3 pr-4">SKU</th>
              <th className="py-3 pr-4">Producto</th>
              <th className="py-3 pr-4">Unidad</th>
              <th className="py-3 pr-4">Categoría</th>
              <th className="py-3 pr-4">Rol</th>
              <th className="py-3 pr-4">Proveedor</th>
              <th className="py-3 pr-4">Clasif. UN</th>
              <th className="py-3 pr-4 text-right">Score</th>
              <th className="py-3 pr-4 text-right">Venta</th>
              <th className="py-3 pr-4 text-right">Unid.</th>
              <th className="py-3 pr-4 text-right">Margen</th>
              <th className="py-3 pr-4">Clasificación</th>
              <th className="py-3 pr-4">Observaciones</th>
              <th className="py-3 pr-4">Zona gris</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map((item) => {
              const product = item.products || {};
              return (
                <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="py-3 pr-4 font-mono text-xs">{product.sku}</td>
                  <td className="py-3 pr-4 font-medium text-slate-900">{product.description}</td>
                  <td className="py-3 pr-4 text-slate-500">{product.business_unit}</td>
                  <td className="py-3 pr-4 text-slate-500">{product.category}</td>
                  <td className="py-3 pr-4 text-slate-500">{item.product_role}</td>
                  <td className="py-3 pr-4 text-slate-500">{item.provider_name}</td>
                  <td className="py-3 pr-4 text-slate-500">{item.manufacture_type}</td>
                  <td className="py-3 pr-4 text-right font-semibold">{Number(item.score_total).toFixed(2)}</td>
                  <td className="py-3 pr-4 text-right">{Number(item.score_gross_value).toFixed(2)}</td>
                  <td className="py-3 pr-4 text-right">{Number(item.score_quantity).toFixed(2)}</td>
                  <td className="py-3 pr-4 text-right">{Number(item.score_margin).toFixed(2)}</td>
                  <td className="py-3 pr-4">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">
                      {item.classification}
                    </span>
                  </td>
                  <td className="max-w-sm py-3 pr-4 text-xs leading-5 text-slate-500">
                    {buildClassificationObservation(item)}
                  </td>
                  <td className="py-3 pr-4">{item.is_borderline ? 'Sí' : 'No'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
