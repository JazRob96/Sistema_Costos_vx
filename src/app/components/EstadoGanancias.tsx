import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Edit2, Trash2 } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { useData } from '../contexts/DataContext';

export function EstadoGanancias() {
  const { ordenes, materiaPrimaAsignaciones, trabajadores, gastosIndirectos, gastosOperativos, 
          unidadesVendidasEGP, setUnidadesVendidasEGP, precioVentaUnitarioEGP, setPrecioVentaUnitarioEGP } = useData();
  
  const [periodoSeleccionado, setPeriodoSeleccionado] = useState('');
  const [unidadesVendidas, setUnidadesVendidas] = useState('200');
  const [precioVentaUnitario, setPrecioVentaUnitario] = useState('800');
  const [editandoUnidades, setEditandoUnidades] = useState(false);
  const [editandoPrecio, setEditandoPrecio] = useState(false);

  // Obtener periodos únicos
  const periodosDisponibles = useMemo(() => {
    return [...new Set(ordenes.map(o => o.periodo))].sort();
  }, [ordenes]);

  // Calcular costos del periodo
  const costosDelPeriodo = useMemo(() => {
    if (!periodoSeleccionado) {
      return {
        unidadesProducidas: 0,
        costoMP: 0,
        costoMOD: 0,
        costoGIF: 0,
        gastosAdministrativos: 0,
        gastosDistribucion: 0,
        gastosVentas: 0,
        gastosFinancieros: 0,
      };
    }

    // Unidades producidas
    const ordenesDelPeriodo = ordenes.filter(o => o.periodo === periodoSeleccionado);
    const unidadesProducidas = ordenesDelPeriodo.reduce((sum, o) => sum + o.cantidad, 0);

    // Materia Prima
    const mpDelPeriodo = materiaPrimaAsignaciones.filter(mp => mp.periodo === periodoSeleccionado);
    const costoMP = mpDelPeriodo.reduce((sum, mp) => sum + mp.costoTotal, 0);

    // Mano de Obra
    const trabajadoresDelPeriodo = trabajadores.filter(t => t.periodo === periodoSeleccionado);
    const costoMOD = trabajadoresDelPeriodo.reduce((sum, t) => sum + t.sueldoMensual, 0);

    // GIF
    const gifDelPeriodo = gastosIndirectos.filter(g => g.periodo === periodoSeleccionado);
    const costoGIF = gifDelPeriodo.reduce((sum, g) => sum + g.monto, 0);

    // Gastos Operativos
    const gastosDelPeriodo = gastosOperativos.filter(g => g.periodo === periodoSeleccionado);
    const gastosAdministrativos = gastosDelPeriodo
      .filter(g => g.categoria === 'administrativo')
      .reduce((sum, g) => sum + g.monto, 0);
    const gastosDistribucion = gastosDelPeriodo
      .filter(g => g.categoria === 'distribucion')
      .reduce((sum, g) => sum + g.monto, 0);
    const gastosVentas = gastosDelPeriodo
      .filter(g => g.categoria === 'venta')
      .reduce((sum, g) => sum + g.monto, 0);
    const gastosFinancieros = gastosDelPeriodo
      .filter(g => g.categoria === 'financiero')
      .reduce((sum, g) => sum + g.monto, 0);

    return {
      unidadesProducidas,
      costoMP,
      costoMOD,
      costoGIF,
      gastosAdministrativos,
      gastosDistribucion,
      gastosVentas,
      gastosFinancieros,
    };
  }, [periodoSeleccionado, ordenes, materiaPrimaAsignaciones, trabajadores, gastosIndirectos, gastosOperativos]);

  // Calcular precio de venta unitario según estructura de costos
  const calcularPrecioVentaUnitario = () => {
    const costoProduccion = costosDelPeriodo.costoMP + costosDelPeriodo.costoMOD + costosDelPeriodo.costoGIF;
    const costoBruto = costoProduccion + costosDelPeriodo.gastosAdministrativos + 
                       costosDelPeriodo.gastosVentas + costosDelPeriodo.gastosDistribucion + 
                       costosDelPeriodo.gastosFinancieros;
    const utilidad = costoBruto * 0.20; // 20%
    const costoHacerVender = costoBruto + utilidad;
    const igv = costoHacerVender * 0.18; // 18%
    const precioVentaTotal = costoHacerVender + igv;
    
    if (costosDelPeriodo.unidadesProducidas === 0) return 0;
    return precioVentaTotal / costosDelPeriodo.unidadesProducidas;
  };

  const calcularIngreso = () => {
    return parseFloat(unidadesVendidas) * parseFloat(precioVentaUnitario);
  };

  const calcularCostoProduccion = () => {
    return costosDelPeriodo.costoMP + costosDelPeriodo.costoMOD + costosDelPeriodo.costoGIF;
  };

  const calcularUtilidadBruta = () => {
    return calcularIngreso() - calcularCostoProduccion();
  };

  const calcularUAII = () => {
    return calcularUtilidadBruta() - costosDelPeriodo.gastosAdministrativos - 
           costosDelPeriodo.gastosDistribucion - costosDelPeriodo.gastosVentas;
  };

  const calcularUAI = () => {
    return calcularUAII() - costosDelPeriodo.gastosFinancieros;
  };

  const calcularImpuestoRenta = () => {
    const uai = calcularUAI();
    return uai > 0 ? uai * 0.30 : 0;
  };

  const calcularParticipacion = () => {
    const uai = calcularUAI();
    return uai > 0 ? uai * 0.10 : 0;
  };

  const calcularUtilidadNeta = () => {
    return calcularUAI() - calcularImpuestoRenta() - calcularParticipacion();
  };

  const calcularDividendos = () => {
    const utilidadNeta = calcularUtilidadNeta();
    return utilidadNeta > 0 ? utilidadNeta * 0.01 : 0;
  };

  const calcularUtilidadRetenida = () => {
    return calcularUtilidadNeta() - calcularDividendos();
  };

  const handleGuardarUnidades = () => {
    setEditandoUnidades(false);
    toast.success('Unidades vendidas actualizadas correctamente');
    setUnidadesVendidasEGP(parseFloat(unidadesVendidas) || 0);
  };

  const handleBorrarUnidades = () => {
    setUnidadesVendidas('0');
    toast.success('Unidades vendidas eliminadas');
    setUnidadesVendidasEGP(0);
  };

  const handleGuardarPrecio = () => {
    setEditandoPrecio(false);
    toast.success('Precio de venta unitario actualizado correctamente');
    setPrecioVentaUnitarioEGP(parseFloat(precioVentaUnitario) || 0);
  };

  const handleBorrarPrecio = () => {
    setPrecioVentaUnitario('0');
    toast.success('Precio de venta unitario eliminado');
    setPrecioVentaUnitarioEGP(0);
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
        <h1 className="text-[#333333] mb-2">Estado de Ganancias y Pérdidas (EGP)</h1>
        <p className="text-[#333333] opacity-70">Análisis financiero del resultado del periodo</p>
      </div>

      {/* Selector de periodo y parámetros */}
      <Card className="rounded-xl border-gray-200 mb-6">
        <CardHeader className="bg-[#E8F0FE] border-b border-gray-200">
          <CardTitle className="text-[#1A73E8]">Parámetros del EGP</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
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
              <Label htmlFor="precioVenta" className="text-sm text-[#333333]">
                Precio de Venta Unitario ($)
              </Label>
              <div className="flex gap-2">
                <Input
                  id="precioVenta"
                  type="number"
                  value={precioVentaUnitario}
                  onChange={(e) => setPrecioVentaUnitario(e.target.value)}
                  className="h-10 rounded-lg border-gray-200"
                  placeholder="0"
                  disabled={!editandoPrecio}
                />
                {!editandoPrecio ? (
                  <Button
                    onClick={() => setEditandoPrecio(true)}
                    className="h-10 px-3 rounded-lg bg-[#1A73E8] hover:bg-blue-600"
                    size="sm"
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button
                    onClick={handleGuardarPrecio}
                    className="h-10 px-4 rounded-lg bg-green-600 hover:bg-green-700"
                    size="sm"
                  >
                    Guardar
                  </Button>
                )}
                <Button
                  onClick={handleBorrarPrecio}
                  className="h-10 px-3 rounded-lg bg-red-600 hover:bg-red-700"
                  size="sm"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="unidadesVendidas" className="text-sm text-[#333333]">
                Unidades Vendidas
              </Label>
              <div className="flex gap-2">
                <Input
                  id="unidadesVendidas"
                  type="number"
                  value={unidadesVendidas}
                  onChange={(e) => setUnidadesVendidas(e.target.value)}
                  className="h-10 rounded-lg border-gray-200"
                  placeholder="0"
                  disabled={!editandoUnidades}
                />
                {!editandoUnidades ? (
                  <Button
                    onClick={() => setEditandoUnidades(true)}
                    className="h-10 px-3 rounded-lg bg-[#1A73E8] hover:bg-blue-600"
                    size="sm"
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button
                    onClick={handleGuardarUnidades}
                    className="h-10 px-4 rounded-lg bg-green-600 hover:bg-green-700"
                    size="sm"
                  >
                    Guardar
                  </Button>
                )}
                <Button
                  onClick={handleBorrarUnidades}
                  className="h-10 px-3 rounded-lg bg-red-600 hover:bg-red-700"
                  size="sm"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {periodoSeleccionado ? (
        <Card className="rounded-xl border-gray-200">
          <CardHeader className="bg-[#E8F0FE] border-b border-gray-200">
            <CardTitle className="text-[#1A73E8]">
              Estado de Ganancias y Pérdidas - {getPeriodoString(periodoSeleccionado)}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-6">
              {/* Ingresos */}
              <div className="border-b border-gray-200 pb-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[#333333]">Ventas Netas ({unidadesVendidas} unidades × $ {parseFloat(precioVentaUnitario).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})</span>
                  <span className="text-[#333333]">$ {calcularIngreso().toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
              </div>

              {/* Costo de Producción */}
              <div className="border-b border-gray-200 pb-4">
                <h3 className="text-[#333333] mb-3">Costo de Producción</h3>
                <div className="space-y-2 pl-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-[#333333]">Materia Prima Directa (MPD)</span>
                    <span className="text-sm text-[#333333]">$ {costosDelPeriodo.costoMP.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-[#333333]">Mano de Obra Directa (MOD)</span>
                    <span className="text-sm text-[#333333]">$ {costosDelPeriodo.costoMOD.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-[#333333]">Gastos Indirectos de Fabricación (GIF)</span>
                    <span className="text-sm text-[#333333]">$ {costosDelPeriodo.costoGIF.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between items-center bg-gray-50 p-2 rounded mt-2">
                    <span className="text-[#333333]"><strong>Total Costo de Producción</strong></span>
                    <span className="text-[#333333]"><strong>$ {calcularCostoProduccion().toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></span>
                  </div>
                </div>
              </div>

              {/* Utilidad Bruta */}
              <div className="border-b border-gray-200 pb-4">
                <div className="flex justify-between items-center bg-green-50 p-3 rounded-lg">
                  <span className="text-[#333333]"><strong>Utilidad Bruta</strong></span>
                  <span className="text-green-700"><strong>$ {calcularUtilidadBruta().toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></span>
                </div>
              </div>

              {/* Gastos Operativos */}
              <div className="border-b border-gray-200 pb-4">
                <h3 className="text-[#333333] mb-3">Gastos Operativos</h3>
                <div className="space-y-2 pl-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-[#333333]">Gastos Administrativos</span>
                    <span className="text-sm text-[#333333]">$ {costosDelPeriodo.gastosAdministrativos.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-[#333333]">Gastos de Distribución</span>
                    <span className="text-sm text-[#333333]">$ {costosDelPeriodo.gastosDistribucion.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-[#333333]">Gastos de Ventas</span>
                    <span className="text-sm text-[#333333]">$ {costosDelPeriodo.gastosVentas.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                </div>
              </div>

              {/* UAII */}
              <div className="border-b border-gray-200 pb-4">
                <div className="flex justify-between items-center bg-blue-50 p-3 rounded-lg">
                  <span className="text-[#333333]"><strong>Utilidad antes de Intereses e Impuestos (UAII)</strong></span>
                  <span className="text-blue-700"><strong>$ {calcularUAII().toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></span>
                </div>
              </div>

              {/* Gastos Financieros */}
              <div className="border-b border-gray-200 pb-4">
                <div className="flex justify-between items-center">
                  <span className="text-[#333333]">(-) Gastos Financieros</span>
                  <span className="text-[#333333]">$ {costosDelPeriodo.gastosFinancieros.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
              </div>

              {/* UAI */}
              <div className="border-b border-gray-200 pb-4">
                <div className="flex justify-between items-center bg-purple-50 p-3 rounded-lg">
                  <span className="text-[#333333]"><strong>Utilidad antes de Impuestos (UAI)</strong></span>
                  <span className="text-purple-700"><strong>$ {calcularUAI().toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></span>
                </div>
              </div>

              {/* Impuestos y Participaciones */}
              <div className="border-b border-gray-200 pb-4">
                <div className="space-y-2 pl-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-[#333333]">(-) Impuesto a la Renta (30%)</span>
                    <span className="text-sm text-[#333333]">$ {calcularImpuestoRenta().toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-[#333333]">(-) Participación de Trabajadores (10%)</span>
                    <span className="text-sm text-[#333333]">$ {calcularParticipacion().toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                </div>
              </div>

              {/* Utilidad Neta */}
              <div className="border-b border-gray-200 pb-4">
                <div className="flex justify-between items-center bg-[#E8F0FE] p-4 rounded-lg">
                  <span className="text-[#1A73E8]"><strong>Utilidad Neta</strong></span>
                  <span className="text-[#1A73E8]">
                    <strong>$ {calcularUtilidadNeta().toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
                  </span>
                </div>
              </div>

              {/* Distribución de Utilidades */}
              <div>
                <h3 className="text-[#333333] mb-3">Distribución de Utilidades</h3>
                <div className="space-y-2 pl-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-[#333333]">(-) Dividendos (1%)</span>
                    <span className="text-sm text-[#333333]">$ {calcularDividendos().toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between items-center bg-green-50 p-3 rounded-lg mt-2">
                    <span className="text-[#333333]"><strong>Utilidad Retenida</strong></span>
                    <span className="text-green-700">
                      <strong>$ {calcularUtilidadRetenida().toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="rounded-xl border-gray-200">
          <CardContent className="p-12 text-center">
            <p className="text-[#333333] opacity-60">
              {ordenes.length === 0
                ? 'No hay órdenes de producción registradas'
                : 'Selecciona un periodo para ver el Estado de Ganancias y Pérdidas'}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}