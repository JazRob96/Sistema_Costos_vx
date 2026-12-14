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

export function OrdenProduccion() {
  const { ordenes, productos, agregarOrden, actualizarOrden, eliminarOrden } = useData();
  
  const [editingOrden, setEditingOrden] = useState<any | null>(null);

  const [formData, setFormData] = useState({
    producto: '',
    periodo: '',
    cantidad: '',
    fechaInicio: '',
    fechaFin: '',
  });

  // Generar siguiente número de OP correlativo
  const getNextNumeroOP = () => {
    if (ordenes.length === 0) return 'OP-001';
    const maxNum = Math.max(...ordenes.map(o => parseInt(o.numeroOP.split('-')[1])));
    return `OP-${String(maxNum + 1).padStart(3, '0')}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.producto || !formData.periodo) {
      toast.error('Por favor completa todos los campos obligatorios');
      return;
    }

    const newOrden = {
      id: Date.now().toString(),
      numeroOP: getNextNumeroOP(),
      producto: formData.producto,
      periodo: formData.periodo,
      estado: 'Pendiente',
      cantidad: parseInt(formData.cantidad),
      fechaInicio: formData.fechaInicio,
      fechaFin: formData.fechaFin,
    };
    
    agregarOrden(newOrden);
    setFormData({
      producto: '',
      periodo: '',
      cantidad: '',
      fechaInicio: '',
      fechaFin: '',
    });
    toast.success(`Orden de Producción ${newOrden.numeroOP} creada correctamente`);
  };

  const handleEditarOrden = () => {
    if (!editingOrden) return;

    actualizarOrden(editingOrden.id, editingOrden);
    setEditingOrden(null);
    toast.success('Orden de Producción actualizada correctamente');
  };

  const handleEliminarOrden = (id: string) => {
    eliminarOrden(id);
    toast.success('Orden de Producción eliminada correctamente');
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
        <h1 className="text-[#333333] mb-2">Orden de Producción</h1>
        <p className="text-[#333333] opacity-70">Gestión de órdenes de producción por periodo</p>
      </div>

      <Card className="rounded-xl border-gray-200 mb-6">
        <CardHeader className="bg-[#E8F0FE] border-b border-gray-200">
          <CardTitle className="text-[#1A73E8]">Nueva Orden de Producción</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="producto" className="text-sm text-[#333333]">
                  Producto *
                </Label>
                <Select value={formData.producto} onValueChange={(value) => setFormData({ ...formData, producto: value })}>
                  <SelectTrigger className="h-10 rounded-lg">
                    <SelectValue placeholder="Seleccionar producto" />
                  </SelectTrigger>
                  <SelectContent>
                    {productos.map((producto) => (
                      <SelectItem key={producto.id} value={producto.nombre}>
                        {producto.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="periodo" className="text-sm text-[#333333]">
                  Periodo (Mes de Producción) *
                </Label>
                <Input
                  id="periodo"
                  type="month"
                  value={formData.periodo}
                  onChange={(e) => setFormData({ ...formData, periodo: e.target.value })}
                  className="h-10 rounded-lg border-gray-200"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="cantidad" className="text-sm text-[#333333]">
                  Cantidad a Producir *
                </Label>
                <Input
                  id="cantidad"
                  type="number"
                  value={formData.cantidad}
                  onChange={(e) => setFormData({ ...formData, cantidad: e.target.value })}
                  className="h-10 rounded-lg border-gray-200"
                  placeholder="0"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="fechaInicio" className="text-sm text-[#333333]">
                  Fecha Inicio
                </Label>
                <Input
                  id="fechaInicio"
                  type="date"
                  value={formData.fechaInicio}
                  onChange={(e) => setFormData({ ...formData, fechaInicio: e.target.value })}
                  className="h-10 rounded-lg border-gray-200"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="fechaFin" className="text-sm text-[#333333]">
                  Fecha Fin
                </Label>
                <Input
                  id="fechaFin"
                  type="date"
                  value={formData.fechaFin}
                  onChange={(e) => setFormData({ ...formData, fechaFin: e.target.value })}
                  className="h-10 rounded-lg border-gray-200"
                />
              </div>
            </div>
            
            <Button 
              type="submit" 
              className="h-12 px-6 rounded-lg"
              style={{ backgroundColor: '#1A73E8' }}
            >
              Registrar OP
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="rounded-xl border-gray-200">
        <CardHeader className="bg-[#E8F0FE] border-b border-gray-200">
          <CardTitle className="text-[#1A73E8]">Listado de Órdenes de Producción</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Número OP</TableHead>
                  <TableHead>Producto</TableHead>
                  <TableHead>Periodo</TableHead>
                  <TableHead className="text-right">Cantidad</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ordenes.map((orden) => (
                  <TableRow key={orden.id}>
                    <TableCell>{orden.numeroOP}</TableCell>
                    <TableCell>{orden.producto}</TableCell>
                    <TableCell>{getPeriodoString(orden.periodo)}</TableCell>
                    <TableCell className="text-right">{orden.cantidad}</TableCell>
                    <TableCell>
                      <span 
                        className={`inline-block px-3 py-1 rounded-full text-xs ${
                          orden.estado === 'Completada' 
                            ? 'bg-green-100 text-green-700'
                            : orden.estado === 'En Proceso'
                            ? 'bg-[#E8F0FE] text-[#1A73E8]'
                            : 'bg-yellow-100 text-yellow-700'
                        }`}
                      >
                        {orden.estado}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-2 justify-end">
                        <Dialog
                          open={editingOrden?.id === orden.id}
                          onOpenChange={(open) => !open && setEditingOrden(null)}
                        >
                          <DialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setEditingOrden(orden)}
                              className="text-[#1A73E8] hover:text-[#1A73E8] hover:bg-[#E8F0FE]"
                            >
                              <Edit2 className="w-4 h-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Editar Orden de Producción</DialogTitle>
                            </DialogHeader>
                            {editingOrden && (
                              <div className="space-y-4 pt-4">
                                <div className="space-y-2">
                                  <Label>Producto</Label>
                                  <Select 
                                    value={editingOrden.producto} 
                                    onValueChange={(value) => setEditingOrden({ ...editingOrden, producto: value })}
                                  >
                                    <SelectTrigger className="h-10 rounded-lg">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {productos.map((producto) => (
                                        <SelectItem key={producto.id} value={producto.nombre}>
                                          {producto.nombre}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="space-y-2">
                                  <Label>Periodo</Label>
                                  <Input
                                    type="month"
                                    value={editingOrden.periodo}
                                    onChange={(e) => setEditingOrden({ ...editingOrden, periodo: e.target.value })}
                                    className="h-10 rounded-lg"
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label>Cantidad</Label>
                                  <Input
                                    type="number"
                                    value={editingOrden.cantidad}
                                    onChange={(e) => setEditingOrden({ ...editingOrden, cantidad: parseInt(e.target.value) || 0 })}
                                    className="h-10 rounded-lg"
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label>Estado</Label>
                                  <Select 
                                    value={editingOrden.estado} 
                                    onValueChange={(value) => setEditingOrden({ ...editingOrden, estado: value })}
                                  >
                                    <SelectTrigger className="h-10 rounded-lg">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="Pendiente">Pendiente</SelectItem>
                                      <SelectItem value="En Proceso">En Proceso</SelectItem>
                                      <SelectItem value="Completada">Completada</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <Button
                                  onClick={handleEditarOrden}
                                  className="w-full h-12 rounded-lg"
                                  style={{ backgroundColor: '#1A73E8' }}
                                >
                                  Actualizar Orden
                                </Button>
                              </div>
                            )}
                          </DialogContent>
                        </Dialog>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEliminarOrden(orden.id)}
                          className="text-red-500 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {ordenes.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-[#333333] opacity-60 py-8">
                      No hay órdenes de producción registradas
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}