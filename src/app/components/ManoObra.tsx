import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Trash2, Edit2, Plus } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { useData, type TrabajadorPlanilla } from '../contexts/DataContext';

interface AsignacionMOD {
  id: string;
  trabajadorId: string;
  ordenProduccion: string;
  periodo: string;
}

export function ManoObra() {
  const { trabajadores, ordenes, agregarTrabajador, actualizarTrabajador, eliminarTrabajador } = useData();
  
  const [periodoSeleccionado, setPeriodoSeleccionado] = useState('2025-01');

  const [isAddingTrabajador, setIsAddingTrabajador] = useState(false);
  const [editingTrabajador, setEditingTrabajador] = useState<TrabajadorPlanilla | null>(null);

  const [formTrabajador, setFormTrabajador] = useState({
    nombre: '',
    cargo: '',
    lineaProduccion: '',
    sueldoMensual: '',
  });

  const handleAgregarTrabajador = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formTrabajador.nombre) {
      toast.error('Ingresa el nombre del trabajador');
      return;
    }

    const nuevoTrabajador: TrabajadorPlanilla = {
      id: Date.now().toString(),
      nombre: formTrabajador.nombre,
      cargo: formTrabajador.cargo,
      lineaProduccion: formTrabajador.lineaProduccion,
      sueldoMensual: parseFloat(formTrabajador.sueldoMensual) || 0,
      periodo: periodoSeleccionado,
    };

    agregarTrabajador(nuevoTrabajador);
    setFormTrabajador({ nombre: '', cargo: '', lineaProduccion: '', sueldoMensual: '' });
    setIsAddingTrabajador(false);
    toast.success('Trabajador agregado correctamente');
  };

  const handleEditarTrabajador = () => {
    if (!editingTrabajador) return;

    actualizarTrabajador(editingTrabajador.id, editingTrabajador);
    setEditingTrabajador(null);
    toast.success('Trabajador actualizado correctamente');
  };

  const handleEliminarTrabajador = (id: string) => {
    eliminarTrabajador(id);
    toast.success('Trabajador eliminado correctamente');
  };

  const getPeriodoString = (periodo: string) => {
    const [year, month] = periodo.split('-');
    const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
                   'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    return `${meses[parseInt(month) - 1]} ${year}`;
  };

  const calcularTotalPlanilla = () => {
    return trabajadores
      .filter(t => t.periodo === periodoSeleccionado)
      .reduce((sum, t) => sum + t.sueldoMensual, 0);
  };

  const calcularTotalUnidadesDelMes = () => {
    return ordenes
      .filter(o => o.periodo === periodoSeleccionado)
      .reduce((sum, o) => sum + o.cantidad, 0);
  };

  const calcularCostoPorUnidad = () => {
    const totalUnidades = calcularTotalUnidadesDelMes();
    if (totalUnidades === 0) return 0;
    return calcularTotalPlanilla() / totalUnidades;
  };

  const calcularMODPorOP = (numeroOP: string) => {
    const orden = ordenes.find(o => o.numeroOP === numeroOP && o.periodo === periodoSeleccionado);
    if (!orden) return 0;
    return orden.cantidad * calcularCostoPorUnidad();
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-[#333333] mb-2">Mano de Obra Directa (MOD)</h1>
        <p className="text-[#333333] opacity-70">Método de planilla mensual con prorrateo por unidades producidas</p>
      </div>

      <Card className="rounded-xl border-gray-200 mb-6">
        <CardHeader className="bg-[#E8F0FE] border-b border-gray-200">
          <CardTitle className="text-[#1A73E8]">Seleccionar Periodo</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="max-w-md">
            <Label>Periodo (Mes)</Label>
            <Input
              type="month"
              value={periodoSeleccionado}
              onChange={(e) => setPeriodoSeleccionado(e.target.value)}
              className="h-10 rounded-lg mt-2"
            />
            <p className="text-sm text-[#333333] opacity-70 mt-2">
              Mostrando: {getPeriodoString(periodoSeleccionado)}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Planilla del Mes */}
      <Card className="rounded-xl border-gray-200 mb-6">
        <CardHeader className="bg-[#E8F0FE] border-b border-gray-200 flex flex-row items-center justify-between">
          <CardTitle className="text-[#1A73E8]">Planilla del Mes - {getPeriodoString(periodoSeleccionado)}</CardTitle>
          <Dialog open={isAddingTrabajador} onOpenChange={setIsAddingTrabajador}>
            <DialogTrigger asChild>
              <Button className="h-10 rounded-lg" style={{ backgroundColor: '#1A73E8' }}>
                <Plus className="w-4 h-4 mr-2" />
                Agregar Personal
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Nuevo Personal en Planilla</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAgregarTrabajador} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label>Nombre del Trabajador</Label>
                  <Input
                    value={formTrabajador.nombre}
                    onChange={(e) => setFormTrabajador({ ...formTrabajador, nombre: e.target.value })}
                    placeholder="Ej: Juan Pérez"
                    className="h-10 rounded-lg"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Cargo</Label>
                  <Input
                    value={formTrabajador.cargo}
                    onChange={(e) => setFormTrabajador({ ...formTrabajador, cargo: e.target.value })}
                    placeholder="Ej: Operador"
                    className="h-10 rounded-lg"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Línea de Producción</Label>
                  <Input
                    value={formTrabajador.lineaProduccion}
                    onChange={(e) => setFormTrabajador({ ...formTrabajador, lineaProduccion: e.target.value })}
                    placeholder="Ej: Línea 1"
                    className="h-10 rounded-lg"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Sueldo Mensual ($)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={formTrabajador.sueldoMensual}
                    onChange={(e) => setFormTrabajador({ ...formTrabajador, sueldoMensual: e.target.value })}
                    placeholder="0.00"
                    className="h-10 rounded-lg"
                    required
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full h-12 rounded-lg"
                  style={{ backgroundColor: '#1A73E8' }}
                >
                  Agregar a Planilla
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent className="p-6">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Trabajador</TableHead>
                  <TableHead>Cargo/Ocupación</TableHead>
                  <TableHead>Línea de Producción</TableHead>
                  <TableHead className="text-right">Sueldo Mensual ($)</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {trabajadores
                  .filter(t => t.periodo === periodoSeleccionado)
                  .map((trabajador) => (
                    <TableRow key={trabajador.id}>
                      <TableCell>{trabajador.nombre}</TableCell>
                      <TableCell>{trabajador.cargo}</TableCell>
                      <TableCell>{trabajador.lineaProduccion}</TableCell>
                      <TableCell className="text-right">$ {trabajador.sueldoMensual.toFixed(2)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-2 justify-end">
                          <Dialog
                            open={editingTrabajador?.id === trabajador.id}
                            onOpenChange={(open) => !open && setEditingTrabajador(null)}
                          >
                            <DialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setEditingTrabajador(trabajador)}
                                className="text-[#1A73E8] hover:text-[#1A73E8] hover:bg-[#E8F0FE]"
                              >
                                <Edit2 className="w-4 h-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Editar Trabajador</DialogTitle>
                              </DialogHeader>
                              {editingTrabajador && (
                                <div className="space-y-4 pt-4">
                                  <div className="space-y-2">
                                    <Label>Nombre del Trabajador</Label>
                                    <Input
                                      value={editingTrabajador.nombre}
                                      onChange={(e) =>
                                        setEditingTrabajador({ ...editingTrabajador, nombre: e.target.value })
                                      }
                                      className="h-10 rounded-lg"
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <Label>Cargo</Label>
                                    <Input
                                      value={editingTrabajador.cargo}
                                      onChange={(e) =>
                                        setEditingTrabajador({ ...editingTrabajador, cargo: e.target.value })
                                      }
                                      className="h-10 rounded-lg"
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <Label>Línea de Producción</Label>
                                    <Input
                                      value={editingTrabajador.lineaProduccion}
                                      onChange={(e) =>
                                        setEditingTrabajador({ ...editingTrabajador, lineaProduccion: e.target.value })
                                      }
                                      className="h-10 rounded-lg"
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <Label>Sueldo Mensual ($)</Label>
                                    <Input
                                      type="number"
                                      step="0.01"
                                      value={editingTrabajador.sueldoMensual}
                                      onChange={(e) =>
                                        setEditingTrabajador({
                                          ...editingTrabajador,
                                          sueldoMensual: parseFloat(e.target.value) || 0,
                                        })
                                      }
                                      className="h-10 rounded-lg"
                                    />
                                  </div>
                                  <Button
                                    onClick={handleEditarTrabajador}
                                    className="w-full h-12 rounded-lg"
                                    style={{ backgroundColor: '#1A73E8' }}
                                  >
                                    Actualizar Trabajador
                                  </Button>
                                </div>
                              )}
                            </DialogContent>
                          </Dialog>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEliminarTrabajador(trabajador.id)}
                            className="text-red-500 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                {trabajadores.filter(t => t.periodo === periodoSeleccionado).length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-[#333333] opacity-60 py-8">
                      No hay personal en planilla para este periodo
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          
          {trabajadores.filter(t => t.periodo === periodoSeleccionado).length > 0 && (
            <div className="mt-6 flex justify-end">
              <div className="bg-[#E8F0FE] p-4 rounded-lg border-2 border-[#1A73E8]">
                <p className="text-sm text-[#333333] opacity-70 mb-1">Total Planilla del Mes</p>
                <p className="text-[#1A73E8]">$ {calcularTotalPlanilla().toFixed(2)}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Prorrateo por Orden de Producción */}
      <Card className="rounded-xl border-gray-200">
        <CardHeader className="bg-[#E8F0FE] border-b border-gray-200">
          <CardTitle className="text-[#1A73E8]">Prorrateo de MOD por Orden de Producción</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="mb-6 p-4 bg-[#F7F7F7] rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-[#333333] opacity-70 mb-1">Total Planilla</p>
                <p className="text-[#333333]">$ {calcularTotalPlanilla().toFixed(2)}</p>
              </div>
              <div>
                <p className="text-sm text-[#333333] opacity-70 mb-1">Total Unidades del Mes</p>
                <p className="text-[#333333]">{calcularTotalUnidadesDelMes()} unidades</p>
              </div>
              <div>
                <p className="text-sm text-[#333333] opacity-70 mb-1">Costo MOD por Unidad</p>
                <p className="text-[#1A73E8]">$ {calcularCostoPorUnidad().toFixed(2)}</p>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Número OP</TableHead>
                  <TableHead className="text-right">Unidades</TableHead>
                  <TableHead className="text-right">Costo MOD/Unidad</TableHead>
                  <TableHead className="text-right">Total MOD Asignado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ordenes
                  .filter(o => o.periodo === periodoSeleccionado)
                  .map((orden) => (
                    <TableRow key={orden.numeroOP}>
                      <TableCell>{orden.numeroOP}</TableCell>
                      <TableCell className="text-right">{orden.cantidad}</TableCell>
                      <TableCell className="text-right">$ {calcularCostoPorUnidad().toFixed(2)}</TableCell>
                      <TableCell className="text-right">
                        <strong>$ {calcularMODPorOP(orden.numeroOP).toFixed(2)}</strong>
                      </TableCell>
                    </TableRow>
                  ))}
                {ordenes.filter(o => o.periodo === periodoSeleccionado).length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-[#333333] opacity-60 py-8">
                      No hay órdenes de producción para este periodo
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <div className="mt-6 p-4 bg-[#E8F0FE] rounded-lg">
            <p className="text-sm text-[#333333] opacity-70 mb-2">
              <strong>Método de Cálculo:</strong>
            </p>
            <ul className="list-disc list-inside text-sm text-[#333333] space-y-1">
              <li>Se suma toda la planilla mensual del personal que participa</li>
              <li>Se divide el total de planilla entre las unidades totales producidas del mes</li>
              <li>El costo por unidad se multiplica por las unidades de cada OP para prorratear</li>
              <li>Cada OP recibe su parte proporcional según sus unidades producidas</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}