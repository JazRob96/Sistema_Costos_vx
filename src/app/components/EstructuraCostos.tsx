import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { useData } from '../contexts/DataContext';

export function EstructuraCostos() {
  const { ordenes, materiaPrimaAsignaciones, trabajadores, gastosIndirectos, gastosOperativos } = useData();
  
  const [periodoSeleccionado, setPeriodoSeleccionado] = useState('');

  // Obtener periodos únicos
  const periodosDisponibles = useMemo(() => {
    return [...new Set(ordenes.map(o => o.periodo))].sort();
  }, [ordenes]);

  // Calcular datos del periodo seleccionado
  const datosResumen = useMemo(() => {
    if (!periodoSeleccionado) {
      return {
        unidadesProducidas: 0,
        materiaPrima: 0,
        manoObra: 0,
        gif: 0,
        gastosAdministrativos: 0,
        gastosVentas: 0,
        gastosDistribucion: 0,
        gastosFinancieros: 0,
      };
    }

    const ordenesDelPeriodo = ordenes.filter(o => o.periodo === periodoSeleccionado);
    const unidadesProducidas = ordenesDelPeriodo.reduce((sum, o) => sum + o.cantidad, 0);

    // Materia Prima del periodo
    const mpDelPeriodo = materiaPrimaAsignaciones.filter(mp => mp.periodo === periodoSeleccionado);
    const materiaPrima = mpDelPeriodo.reduce((sum, mp) => sum + mp.costoTotal, 0);

    // Mano de Obra del periodo
    const trabajadoresDelPeriodo = trabajadores.filter(t => t.periodo === periodoSeleccionado);
    const manoObra = trabajadoresDelPeriodo.reduce((sum, t) => sum + t.sueldoMensual, 0);

    // GIF del periodo
    const gifDelPeriodo = gastosIndirectos.filter(g => g.periodo === periodoSeleccionado);
    const gif = gifDelPeriodo.reduce((sum, g) => sum + g.monto, 0);

    // Gastos Operativos del periodo
    const gastosDelPeriodo = gastosOperativos.filter(g => g.periodo === periodoSeleccionado);
    const gastosAdministrativos = gastosDelPeriodo
      .filter(g => g.categoria === 'administrativo')
      .reduce((sum, g) => sum + g.monto, 0);
    const gastosVentas = gastosDelPeriodo
      .filter(g => g.categoria === 'venta')
      .reduce((sum, g) => sum + g.monto, 0);
    const gastosDistribucion = gastosDelPeriodo
      .filter(g => g.categoria === 'distribucion')
      .reduce((sum, g) => sum + g.monto, 0);
    const gastosFinancieros = gastosDelPeriodo
      .filter(g => g.categoria === 'financiero')
      .reduce((sum, g) => sum + g.monto, 0);

    return {
      unidadesProducidas,
      materiaPrima,
      manoObra,
      gif,
      gastosAdministrativos,
      gastosVentas,
      gastosDistribucion,
      gastosFinancieros,
    };
  }, [periodoSeleccionado, ordenes, materiaPrimaAsignaciones, trabajadores, gastosIndirectos, gastosOperativos]);

  const calcularCostoProduccion = () => {
    return datosResumen.materiaPrima + datosResumen.manoObra + datosResumen.gif;
  };

  const calcularCostoBruto = () => {
    return calcularCostoProduccion() + datosResumen.gastosAdministrativos + 
           datosResumen.gastosVentas + datosResumen.gastosDistribucion + 
           datosResumen.gastosFinancieros;
  };

  const calcularUtilidad = () => {
    return calcularCostoBruto() * 0.20; // 20% del costo bruto
  };

  const calcularCostoHacerVender = () => {
    return calcularCostoBruto() + calcularUtilidad();
  };

  const calcularIGV = () => {
    return calcularCostoHacerVender() * 0.18; // 18% del costo de hacer y vender
  };

  const calcularPrecioVenta = () => {
    return calcularCostoHacerVender() + calcularIGV();
  };

  const calcularPrecioVentaUnitario = () => {
    if (datosResumen.unidadesProducidas === 0) return 0;
    return calcularPrecioVenta() / datosResumen.unidadesProducidas;
  };

  const getPeriodoString = (periodo: string) => {
    if (!periodo) return '';
    const [year, month] = periodo.split('-');
    const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
                   'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    return `${meses[parseInt(month) - 1]} ${year}`;
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-[#333333] mb-2">Estructura de Costos</h1>
        <p className="text-[#333333] opacity-70">Análisis detallado de costos y determinación del precio de venta</p>
      </div>

      {/* Selector de periodo */}
      <Card className="rounded-xl border-gray-200 mb-6">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div className="space-y-2">
              <Label htmlFor="periodo" className="text-sm text-[#333333]">
                Periodo
              </Label>
              <Select value={periodoSeleccionado} onValueChange={setPeriodoSeleccionado}>
                <SelectTrigger className="h-10 rounded-lg">
                  <SelectValue placeholder="Seleccionar periodo" />
                </SelectTrigger>
                <SelectContent>
                  {periodosDisponibles.length === 0 ? (
                    <SelectItem value="no-data" disabled>No hay periodos disponibles</SelectItem>
                  ) : (
                    periodosDisponibles.map((periodo) => (
                      <SelectItem key={periodo} value={periodo}>
                        {getPeriodoString(periodo)}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {periodoSeleccionado ? (
        <div className="space-y-6">
          {/* Resumen general */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="rounded-xl border-gray-200">
              <CardHeader className="bg-[#E8F0FE] border-b border-gray-200">
                <CardTitle className="text-[#1A73E8] text-sm">Unidades Producidas</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="text-[#333333]">{datosResumen.unidadesProducidas} unidades</div>
              </CardContent>
            </Card>
            <Card className="rounded-xl border-gray-200">
              <CardHeader className="bg-[#E8F0FE] border-b border-gray-200">
                <CardTitle className="text-[#1A73E8] text-sm">Costo Total de Producción</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="text-[#333333]">$ {calcularCostoProduccion().toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
              </CardContent>
            </Card>
            <Card className="rounded-xl border-gray-200">
              <CardHeader className="bg-green-100 border-b border-gray-200">
                <CardTitle className="text-green-700 text-sm">Precio de Venta Unitario</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="text-green-700">
                  <strong>$ {calcularPrecioVentaUnitario().toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Estructura de costos completa */}
          <Card className="rounded-xl border-gray-200">
            <CardHeader className="bg-[#E8F0FE] border-b border-gray-200">
              <CardTitle className="text-[#1A73E8]">
                Estructura de Costos y Precio de Venta - {getPeriodoString(periodoSeleccionado)}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                {/* Costo de Producción */}
                <div className="space-y-2">
                  <h3 className="text-[#333333] mb-2"><strong>COSTO DE PRODUCCIÓN</strong></h3>
                  <div className="pl-4 space-y-2">
                    <div className="flex justify-between items-center p-2">
                      <span className="text-sm text-[#333333]">Materia Prima Directa (MPD)</span>
                      <span className="text-[#333333]">$ {datosResumen.materiaPrima.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex justify-between items-center p-2">
                      <span className="text-sm text-[#333333]">Mano de Obra Directa (MOD)</span>
                      <span className="text-[#333333]">$ {datosResumen.manoObra.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex justify-between items-center p-2">
                      <span className="text-sm text-[#333333]">Gastos Indirectos de Fabricación (GIF)</span>
                      <span className="text-[#333333]">$ {datosResumen.gif.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex justify-between items-center bg-blue-50 p-3 rounded-lg">
                      <span className="text-[#333333]"><strong>COSTO TOTAL DE PRODUCCIÓN</strong></span>
                      <span className="text-blue-700"><strong>$ {calcularCostoProduccion().toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></span>
                    </div>
                  </div>
                </div>

                {/* Gastos Operativos */}
                <div className="space-y-2 pt-4 border-t border-gray-200">
                  <h3 className="text-[#333333] mb-2"><strong>GASTOS OPERATIVOS</strong></h3>
                  <div className="pl-4 space-y-2">
                    <div className="flex justify-between items-center p-2">
                      <span className="text-sm text-[#333333]">Gastos Administrativos</span>
                      <span className="text-[#333333]">$ {datosResumen.gastosAdministrativos.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex justify-between items-center p-2">
                      <span className="text-sm text-[#333333]">Gastos de Ventas</span>
                      <span className="text-[#333333]">$ {datosResumen.gastosVentas.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex justify-between items-center p-2">
                      <span className="text-sm text-[#333333]">Gastos de Distribución</span>
                      <span className="text-[#333333]">$ {datosResumen.gastosDistribucion.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex justify-between items-center p-2">
                      <span className="text-sm text-[#333333]">Gastos Financieros</span>
                      <span className="text-[#333333]">$ {datosResumen.gastosFinancieros.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                  </div>
                </div>

                {/* Costo Bruto */}
                <div className="flex justify-between items-center bg-orange-50 p-3 rounded-lg">
                  <span className="text-[#333333]"><strong>COSTO BRUTO</strong></span>
                  <span className="text-orange-700"><strong>$ {calcularCostoBruto().toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></span>
                </div>

                {/* Utilidad */}
                <div className="flex justify-between items-center bg-purple-50 p-3 rounded-lg">
                  <span className="text-[#333333]"><strong>UTILIDAD (20%)</strong></span>
                  <span className="text-purple-700"><strong>$ {calcularUtilidad().toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></span>
                </div>

                {/* Costo de Hacer y Vender */}
                <div className="flex justify-between items-center bg-indigo-50 p-3 rounded-lg">
                  <span className="text-[#333333]"><strong>COSTO DE HACER Y VENDER</strong></span>
                  <span className="text-indigo-700"><strong>$ {calcularCostoHacerVender().toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></span>
                </div>

                {/* IGV */}
                <div className="flex justify-between items-center bg-yellow-50 p-3 rounded-lg">
                  <span className="text-[#333333]"><strong>IGV (18%)</strong></span>
                  <span className="text-yellow-700"><strong>$ {calcularIGV().toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></span>
                </div>

                {/* Precio de Venta */}
                <div className="flex justify-between items-center bg-green-100 p-4 rounded-lg border-2 border-green-500">
                  <span className="text-green-800 text-lg"><strong>PRECIO DE VENTA TOTAL</strong></span>
                  <span className="text-green-800 text-lg"><strong>$ {calcularPrecioVenta().toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></span>
                </div>

                {/* Precio de Venta Unitario */}
                {datosResumen.unidadesProducidas > 0 && (
                  <div className="flex justify-between items-center bg-green-50 p-4 rounded-lg">
                    <span className="text-green-700"><strong>PRECIO DE VENTA UNITARIO</strong></span>
                    <span className="text-green-700 text-lg"><strong>$ {calcularPrecioVentaUnitario().toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Desglose por unidad */}
          {datosResumen.unidadesProducidas > 0 && (
            <Card className="rounded-xl border-gray-200">
              <CardHeader className="bg-[#E8F0FE] border-b border-gray-200">
                <CardTitle className="text-[#1A73E8]">Análisis por Unidad</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <p className="text-sm text-[#333333] opacity-70 mb-2">Costo Producción/Unidad</p>
                    <p className="text-blue-700">
                      $ {(calcularCostoProduccion() / datosResumen.unidadesProducidas).toFixed(2)}
                    </p>
                  </div>
                  <div className="text-center p-4 bg-orange-50 rounded-lg">
                    <p className="text-sm text-[#333333] opacity-70 mb-2">Costo Bruto/Unidad</p>
                    <p className="text-orange-700">
                      $ {(calcularCostoBruto() / datosResumen.unidadesProducidas).toFixed(2)}
                    </p>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <p className="text-sm text-[#333333] opacity-70 mb-2">Utilidad/Unidad</p>
                    <p className="text-purple-700">
                      $ {(calcularUtilidad() / datosResumen.unidadesProducidas).toFixed(2)}
                    </p>
                  </div>
                  <div className="text-center p-4 bg-green-100 rounded-lg border border-green-500">
                    <p className="text-sm text-[#333333] opacity-70 mb-2">Precio Venta/Unidad</p>
                    <p className="text-green-700">
                      <strong>$ {calcularPrecioVentaUnitario().toFixed(2)}</strong>
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      ) : (
        <Card className="rounded-xl border-gray-200">
          <CardContent className="p-12 text-center">
            <p className="text-[#333333] opacity-60">
              {ordenes.length === 0
                ? 'No hay órdenes de producción registradas'
                : 'Selecciona un periodo para ver la estructura de costos'}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// Export para compatibilidad
export { EstructuraCostos as ResumenCostos };
