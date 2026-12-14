import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { useData } from '../contexts/DataContext';

export function VisualizacionOP() {
  const { ordenes, materiaPrimaAsignaciones, trabajadores, gastosIndirectos } = useData();
  
  const [periodoSeleccionado, setPeriodoSeleccionado] = useState('');
  const [opSeleccionada, setOpSeleccionada] = useState('');

  // Obtener periodos únicos de las órdenes
  const periodosDisponibles = useMemo(() => {
    return [...new Set(ordenes.map(o => o.periodo))].sort();
  }, [ordenes]);

  // Órdenes del periodo seleccionado
  const ordenesDelPeriodo = useMemo(() => {
    return ordenes.filter(o => o.periodo === periodoSeleccionado);
  }, [ordenes, periodoSeleccionado]);

  // Orden actual seleccionada
  const ordenActual = useMemo(() => {
    return ordenes.find(o => o.numeroOP === opSeleccionada);
  }, [ordenes, opSeleccionada]);

  // Calcular costos de la orden actual
  const costosOrdenActual = useMemo(() => {
    if (!ordenActual) return null;

    // Materia Prima
    const materialesOP = materiaPrimaAsignaciones.filter(mp => mp.numeroOP === ordenActual.numeroOP);
    const totalMP = materialesOP.reduce((sum, mp) => sum + mp.costoTotal, 0);

    // Mano de Obra Directa (prorrateo)
    const trabajadoresPeriodo = trabajadores.filter(t => t.periodo === ordenActual.periodo);
    const totalPlanilla = trabajadoresPeriodo.reduce((sum, t) => sum + t.sueldoMensual, 0);
    const totalUnidadesPeriodo = ordenes
      .filter(o => o.periodo === ordenActual.periodo)
      .reduce((sum, o) => sum + o.cantidad, 0);
    const costoPorUnidad = totalUnidadesPeriodo > 0 ? totalPlanilla / totalUnidadesPeriodo : 0;
    const totalMOD = ordenActual.cantidad * costoPorUnidad;

    // GIF (prorrateo)
    const gifPeriodo = gastosIndirectos.filter(g => g.periodo === ordenActual.periodo);
    const totalGIFPeriodo = gifPeriodo.reduce((sum, g) => sum + g.monto, 0);
    const gifPorUnidad = totalUnidadesPeriodo > 0 ? totalGIFPeriodo / totalUnidadesPeriodo : 0;
    const totalGIF = ordenActual.cantidad * gifPorUnidad;

    return {
      materiales: materialesOP,
      totalMP,
      totalMOD,
      totalGIF,
      costoTotal: totalMP + totalMOD + totalGIF,
      costoPorUnidadTotal: ordenActual.cantidad > 0 ? (totalMP + totalMOD + totalGIF) / ordenActual.cantidad : 0,
    };
  }, [ordenActual, materiaPrimaAsignaciones, trabajadores, gastosIndirectos, ordenes]);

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
        <h1 className="text-[#333333] mb-2">Visualización de Órdenes de Producción</h1>
        <p className="text-[#333333] opacity-70">Detalle completo de costos por orden de producción</p>
      </div>

      {/* Filtros */}
      <Card className="rounded-xl border-gray-200 mb-6">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
            <div className="space-y-2">
              <Label htmlFor="op" className="text-sm text-[#333333]">
                Orden de Producción
              </Label>
              <Select 
                value={opSeleccionada} 
                onValueChange={setOpSeleccionada}
                disabled={!periodoSeleccionado}
              >
                <SelectTrigger className="h-10 rounded-lg">
                  <SelectValue placeholder="Seleccionar OP" />
                </SelectTrigger>
                <SelectContent>
                  {ordenesDelPeriodo.length === 0 ? (
                    <SelectItem value="no-data" disabled>No hay órdenes en este periodo</SelectItem>
                  ) : (
                    ordenesDelPeriodo.map((orden) => (
                      <SelectItem key={orden.id} value={orden.numeroOP}>
                        {orden.numeroOP} - {orden.producto} ({orden.cantidad} unidades)
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detalle de la orden */}
      {ordenActual && costosOrdenActual ? (
        <div className="space-y-6">
          {/* Información general */}
          <Card className="rounded-xl border-gray-200">
            <CardHeader className="bg-[#E8F0FE] border-b border-gray-200">
              <CardTitle className="text-[#1A73E8]">Información General - {ordenActual.numeroOP}</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-[#333333] opacity-70 mb-1">Producto</p>
                  <p className="text-[#333333]">{ordenActual.producto}</p>
                </div>
                <div>
                  <p className="text-sm text-[#333333] opacity-70 mb-1">Periodo</p>
                  <p className="text-[#333333]">{getPeriodoString(ordenActual.periodo)}</p>
                </div>
                <div>
                  <p className="text-sm text-[#333333] opacity-70 mb-1">Cantidad</p>
                  <p className="text-[#333333]">{ordenActual.cantidad} unidades</p>
                </div>
                <div>
                  <p className="text-sm text-[#333333] opacity-70 mb-1">Estado</p>
                  <span className={`inline-block px-3 py-1 rounded-full text-xs ${
                    ordenActual.estado === 'Completada' ? 'bg-green-100 text-green-700' :
                    ordenActual.estado === 'En Proceso' ? 'bg-blue-100 text-blue-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {ordenActual.estado}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Materia Prima */}
          <Card className="rounded-xl border-gray-200">
            <CardHeader className="bg-[#E8F0FE] border-b border-gray-200">
              <CardTitle className="text-[#1A73E8]">Materia Prima Directa</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {costosOrdenActual.materiales.length === 0 ? (
                <p className="text-center text-[#333333] opacity-60 py-4">
                  No hay materia prima asignada a esta orden
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Material</TableHead>
                        <TableHead className="text-right">Cantidad</TableHead>
                        <TableHead className="text-right">Costo Unitario</TableHead>
                        <TableHead className="text-right">Costo Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {costosOrdenActual.materiales.map((material) => (
                        <TableRow key={material.id}>
                          <TableCell>{material.materiaPrima}</TableCell>
                          <TableCell className="text-right">{material.cantidad}</TableCell>
                          <TableCell className="text-right">$ {material.costoUnitario.toFixed(2)}</TableCell>
                          <TableCell className="text-right">$ {material.costoTotal.toFixed(2)}</TableCell>
                        </TableRow>
                      ))}
                      <TableRow className="bg-[#E8F0FE]">
                        <TableCell colSpan={3} className="text-right">
                          <strong>Total Materia Prima</strong>
                        </TableCell>
                        <TableCell className="text-right">
                          <strong>$ {costosOrdenActual.totalMP.toFixed(2)}</strong>
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Resumen de Costos */}
          <Card className="rounded-xl border-gray-200">
            <CardHeader className="bg-[#E8F0FE] border-b border-gray-200">
              <CardTitle className="text-[#1A73E8]">Resumen de Costos de Producción</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Concepto</TableHead>
                      <TableHead className="text-right">Costo Total</TableHead>
                      <TableHead className="text-right">Costo por Unidad</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell>Materia Prima Directa (MPD)</TableCell>
                      <TableCell className="text-right">$ {costosOrdenActual.totalMP.toFixed(2)}</TableCell>
                      <TableCell className="text-right">
                        $ {ordenActual.cantidad > 0 ? (costosOrdenActual.totalMP / ordenActual.cantidad).toFixed(2) : '0.00'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Mano de Obra Directa (MOD)</TableCell>
                      <TableCell className="text-right">$ {costosOrdenActual.totalMOD.toFixed(2)}</TableCell>
                      <TableCell className="text-right">
                        $ {ordenActual.cantidad > 0 ? (costosOrdenActual.totalMOD / ordenActual.cantidad).toFixed(2) : '0.00'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Gastos Indirectos de Fabricación (GIF)</TableCell>
                      <TableCell className="text-right">$ {costosOrdenActual.totalGIF.toFixed(2)}</TableCell>
                      <TableCell className="text-right">
                        $ {ordenActual.cantidad > 0 ? (costosOrdenActual.totalGIF / ordenActual.cantidad).toFixed(2) : '0.00'}
                      </TableCell>
                    </TableRow>
                    <TableRow className="bg-[#E8F0FE]">
                      <TableCell>
                        <strong>Costo Total de Producción</strong>
                      </TableCell>
                      <TableCell className="text-right">
                        <strong>$ {costosOrdenActual.costoTotal.toFixed(2)}</strong>
                      </TableCell>
                      <TableCell className="text-right">
                        <strong>$ {costosOrdenActual.costoPorUnidadTotal.toFixed(2)}</strong>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card className="rounded-xl border-gray-200">
          <CardContent className="p-12 text-center">
            <p className="text-[#333333] opacity-60">
              {ordenes.length === 0 
                ? 'No hay órdenes de producción registradas'
                : 'Selecciona un periodo y una orden de producción para ver el detalle'}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
