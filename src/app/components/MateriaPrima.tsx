import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Trash2, Edit2 } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { useData } from '../contexts/DataContext';

export function MateriaPrima() {
  const { ordenes, materiaPrimaAsignaciones, agregarMateriaPrimaMultiple, eliminarMateriaPrima, productos } = useData();
  
  const [opSeleccionada, setOpSeleccionada] = useState('');
  const [materiasCalculadas, setMateriasCalculadas] = useState<any[]>([]);

  const handleCalcularMaterias = () => {
    if (!opSeleccionada) {
      toast.error('Por favor selecciona una Orden de Producción');
      return;
    }

    const orden = ordenes.find(o => o.numeroOP === opSeleccionada);
    if (!orden) {
      toast.error('Orden de producción no encontrada');
      return;
    }

    // Buscar el producto en el contexto
    const producto = productos.find(p => p.nombre === orden.producto);
    if (!producto) {
      toast.error('No se encontró el producto en el sistema');
      return;
    }

    if (producto.materiales.length === 0) {
      toast.error('El producto no tiene materiales asignados en la hoja de materia prima');
      return;
    }

    const materiasCalculadasNuevas = producto.materiales.map((material, index) => ({
      id: material.id,
      componentePrincipal: material.componentePrincipal,
      subcomponente: material.subcomponente,
      cantidadPorUnidad: material.cantidad,
      cantidadTotal: material.cantidad * orden.cantidad,
      costoUnitario: material.costoUnitario,
      costoTotal: material.cantidad * orden.cantidad * material.costoUnitario,
    }));

    setMateriasCalculadas(materiasCalculadasNuevas);
    toast.success(`Materia prima calculada para ${orden.numeroOP} (${orden.cantidad} unidades)`);
  };

  const handleAsignarMateriaPrima = () => {
    if (!opSeleccionada) {
      toast.error('Por favor selecciona una Orden de Producción');
      return;
    }

    if (materiasCalculadas.length === 0) {
      toast.error('Primero calcula la materia prima');
      return;
    }

    const orden = ordenes.find(o => o.numeroOP === opSeleccionada);
    if (!orden) return;

    // Verificar si ya existe asignación para esta OP
    const yaExiste = materiaPrimaAsignaciones.some(mp => mp.numeroOP === opSeleccionada);
    if (yaExiste) {
      toast.error('Ya existe una asignación de materia prima para esta OP');
      return;
    }

    // Guardar cada material en el contexto
    const asignaciones = materiasCalculadas.map((material, index) => ({
      id: `${orden.id}-${material.id}-${Date.now()}-${index}`,
      ordenProduccionId: orden.id,
      numeroOP: orden.numeroOP,
      periodo: orden.periodo,
      materiaPrima: material.subcomponente !== '-' 
        ? `${material.componentePrincipal} - ${material.subcomponente}`
        : material.componentePrincipal,
      cantidad: material.cantidadTotal,
      unidad: 'unidad',
      costoUnitario: material.costoUnitario,
      costoTotal: material.costoTotal,
    }));

    agregarMateriaPrimaMultiple(asignaciones);

    toast.success(`Materia prima asignada exitosamente a ${opSeleccionada}`);
    setOpSeleccionada('');
    setMateriasCalculadas([]);
  };

  // Calcular totales por OP
  const materiasAgrupadasPorOP = materiaPrimaAsignaciones.reduce((acc, mp) => {
    if (!acc[mp.numeroOP]) {
      acc[mp.numeroOP] = {
        numeroOP: mp.numeroOP,
        periodo: mp.periodo,
        items: [],
        totalCosto: 0,
      };
    }
    acc[mp.numeroOP].items.push(mp);
    acc[mp.numeroOP].totalCosto += mp.costoTotal;
    return acc;
  }, {} as Record<string, any>);

  const opsList = Object.values(materiasAgrupadasPorOP);

  const handleEliminarAsignacion = (numeroOP: string) => {
    const idsAEliminar = materiaPrimaAsignaciones
      .filter(mp => mp.numeroOP === numeroOP)
      .map(mp => mp.id);
    
    idsAEliminar.forEach(id => eliminarMateriaPrima(id));
    toast.success(`Materia prima de ${numeroOP} eliminada correctamente`);
  };

  const getPeriodoString = (periodo: string) => {
    const [year, month] = periodo.split('-');
    const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
                   'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    return `${meses[parseInt(month) - 1]} ${year}`;
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-[#333333] mb-2">Materia Prima</h1>
        <p className="text-[#333333] opacity-70">Asignación de materiales a órdenes de producción</p>
      </div>

      <Card className="rounded-xl border-gray-200 mb-6">
        <CardHeader className="bg-[#E8F0FE] border-b border-gray-200">
          <CardTitle className="text-[#1A73E8]">Calcular Materia Prima para una OP</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="op" className="text-sm text-[#333333]">
                  Seleccionar Orden de Producción
                </Label>
                <Select value={opSeleccionada} onValueChange={setOpSeleccionada}>
                  <SelectTrigger className="h-10 rounded-lg">
                    <SelectValue placeholder="Seleccionar OP" />
                  </SelectTrigger>
                  <SelectContent>
                    {ordenes.map((orden) => (
                      <SelectItem key={orden.id} value={orden.numeroOP}>
                        {orden.numeroOP} - {orden.producto} ({orden.cantidad} unidades)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end gap-2">
                <Button 
                  onClick={handleCalcularMaterias}
                  className="h-10 px-6 rounded-lg"
                  style={{ backgroundColor: '#1A73E8' }}
                >
                  Calcular Materiales
                </Button>
                {materiasCalculadas.length > 0 && (
                  <Button 
                    onClick={handleAsignarMateriaPrima}
                    className="h-10 px-6 rounded-lg"
                    style={{ backgroundColor: '#34A853' }}
                  >
                    Asignar Materia Prima
                  </Button>
                )}
              </div>
            </div>

            {materiasCalculadas.length > 0 && (
              <div className="mt-6">
                <h3 className="text-[#333333] mb-4">Materiales Calculados (Vista Previa)</h3>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Componente Principal</TableHead>
                        <TableHead>Subcomponente</TableHead>
                        <TableHead className="text-right">Cantidad x Unidad</TableHead>
                        <TableHead className="text-right">Cantidad Total</TableHead>
                        <TableHead className="text-right">Costo Unitario</TableHead>
                        <TableHead className="text-right">Costo Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {materiasCalculadas.map((material) => (
                        <TableRow key={material.id}>
                          <TableCell>{material.componentePrincipal}</TableCell>
                          <TableCell>{material.subcomponente}</TableCell>
                          <TableCell className="text-right">{material.cantidadPorUnidad}</TableCell>
                          <TableCell className="text-right">{material.cantidadTotal}</TableCell>
                          <TableCell className="text-right">$ {material.costoUnitario.toFixed(2)}</TableCell>
                          <TableCell className="text-right">$ {material.costoTotal.toFixed(2)}</TableCell>
                        </TableRow>
                      ))}
                      <TableRow className="bg-[#E8F0FE]">
                        <TableCell colSpan={5} className="text-right">
                          <strong>Total Materia Prima</strong>
                        </TableCell>
                        <TableCell className="text-right">
                          <strong>
                            $ {materiasCalculadas.reduce((sum, m) => sum + m.costoTotal, 0).toFixed(2)}
                          </strong>
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-xl border-gray-200">
        <CardHeader className="bg-[#E8F0FE] border-b border-gray-200">
          <CardTitle className="text-[#1A73E8]">Materia Prima Asignada</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {opsList.length === 0 ? (
            <div className="text-center py-8 text-[#333333] opacity-60">
              No hay materia prima asignada
            </div>
          ) : (
            <div className="space-y-6">
              {opsList.map((opData) => (
                <div key={opData.numeroOP} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <h3 className="text-[#1A73E8]">{opData.numeroOP}</h3>
                      <p className="text-sm text-[#333333] opacity-70">
                        Periodo: {getPeriodoString(opData.periodo)}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEliminarAsignacion(opData.numeroOP)}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Eliminar
                    </Button>
                  </div>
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
                        {opData.items.map((item: any) => (
                          <TableRow key={item.id}>
                            <TableCell>{item.materiaPrima}</TableCell>
                            <TableCell className="text-right">{item.cantidad}</TableCell>
                            <TableCell className="text-right">$ {item.costoUnitario.toFixed(2)}</TableCell>
                            <TableCell className="text-right">$ {item.costoTotal.toFixed(2)}</TableCell>
                          </TableRow>
                        ))}
                        <TableRow className="bg-[#E8F0FE]">
                          <TableCell colSpan={3} className="text-right">
                            <strong>Total</strong>
                          </TableCell>
                          <TableCell className="text-right">
                            <strong>$ {opData.totalCosto.toFixed(2)}</strong>
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}