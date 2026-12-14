import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Trash2, Edit2, Plus } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { useData } from '../contexts/DataContext';

export interface GIFData {
  id: string;
  tipo: 'Material Indirecto' | 'Mano de Obra Indirecta' | 'Otros Gastos';
  descripcion: string;
  monto: number;
  periodo: string; // Formato: YYYY-MM
}

export function GastosIndirectos() {
  const { gastosIndirectos, agregarGasto, actualizarGasto, eliminarGasto } = useData();
  
  const [editingGasto, setEditingGasto] = useState<any | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  const [formData, setFormData] = useState({
    tipo: 'Material Indirecto' as 'Material Indirecto' | 'Mano de Obra Indirecta' | 'Otros Gastos',
    descripcion: '',
    monto: '',
    periodo: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newGasto = {
      id: Date.now().toString(),
      tipo: formData.tipo,
      descripcion: formData.descripcion,
      monto: parseFloat(formData.monto),
      periodo: formData.periodo,
    };
    
    agregarGasto(newGasto);
    setFormData({
      tipo: 'Material Indirecto',
      descripcion: '',
      monto: '',
      periodo: '',
    });
    setIsAdding(false);
    toast.success('Gasto indirecto agregado correctamente');
  };

  const handleEditar = () => {
    if (!editingGasto) return;

    actualizarGasto(editingGasto.id, editingGasto);
    setEditingGasto(null);
    toast.success('Gasto actualizado correctamente');
  };

  const handleEliminar = (id: string) => {
    eliminarGasto(id);
    toast.success('Gasto eliminado correctamente');
  };

  const getPeriodoString = (periodo: string) => {
    const [year, month] = periodo.split('-');
    const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
                   'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    return `${meses[parseInt(month) - 1]} ${year}`;
  };

  const getTotalPorTipo = (tipo: GIFData['tipo'], periodo?: string) => {
    return gastosIndirectos
      .filter(g => g.tipo === tipo && (!periodo || g.periodo === periodo))
      .reduce((sum, g) => sum + g.monto, 0);
  };

  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-[#333333] mb-2">Gastos Indirectos de Fabricación (GIF)</h1>
          <p className="text-[#333333] opacity-70">Registro de gastos indirectos por periodo</p>
        </div>
        <Dialog open={isAdding} onOpenChange={setIsAdding}>
          <DialogTrigger asChild>
            <Button className="h-12 rounded-lg" style={{ backgroundColor: '#1A73E8' }}>
              <Plus className="w-5 h-5 mr-2" />
              Agregar GIF
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nuevo Gasto Indirecto</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Tipo de Gasto</Label>
                <select
                  value={formData.tipo}
                  onChange={(e) => setFormData({ ...formData, tipo: e.target.value as GIFData['tipo'] })}
                  className="w-full h-10 px-3 rounded-lg border border-gray-200"
                >
                  <option value="Material Indirecto">Material Indirecto</option>
                  <option value="Mano de Obra Indirecta">Mano de Obra Indirecta</option>
                  <option value="Otros Gastos">Otros Gastos</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label>Descripción</Label>
                <Input
                  value={formData.descripcion}
                  onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                  placeholder="Descripción del gasto"
                  className="h-10 rounded-lg"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Monto ($)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.monto}
                  onChange={(e) => setFormData({ ...formData, monto: e.target.value })}
                  placeholder="0.00"
                  className="h-10 rounded-lg"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Periodo</Label>
                <Input
                  type="month"
                  value={formData.periodo}
                  onChange={(e) => setFormData({ ...formData, periodo: e.target.value })}
                  className="h-10 rounded-lg"
                  required
                />
              </div>
              <Button
                type="submit"
                className="w-full h-12 rounded-lg"
                style={{ backgroundColor: '#1A73E8' }}
              >
                Guardar Gasto
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="rounded-xl border-gray-200">
        <CardHeader className="bg-[#E8F0FE] border-b border-gray-200">
          <CardTitle className="text-[#1A73E8]">Listado de Gastos Indirectos de Fabricación</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Descripción</TableHead>
                  <TableHead>Periodo</TableHead>
                  <TableHead className="text-right">Monto ($)</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {gastosIndirectos.map((gasto) => (
                  <TableRow key={gasto.id}>
                    <TableCell>
                      <span className={`inline-block px-3 py-1 rounded-full text-xs ${
                        gasto.tipo === 'Material Indirecto' ? 'bg-blue-100 text-blue-700' :
                        gasto.tipo === 'Mano de Obra Indirecta' ? 'bg-green-100 text-green-700' :
                        'bg-purple-100 text-purple-700'
                      }`}>
                        {gasto.tipo}
                      </span>
                    </TableCell>
                    <TableCell>{gasto.descripcion}</TableCell>
                    <TableCell>{getPeriodoString(gasto.periodo)}</TableCell>
                    <TableCell className="text-right">${gasto.monto.toFixed(2)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-2 justify-end">
                        <Dialog
                          open={editingGasto?.id === gasto.id}
                          onOpenChange={(open) => !open && setEditingGasto(null)}
                        >
                          <DialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setEditingGasto(gasto)}
                              className="text-[#1A73E8] hover:text-[#1A73E8] hover:bg-[#E8F0FE]"
                            >
                              <Edit2 className="w-4 h-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Editar Gasto Indirecto</DialogTitle>
                            </DialogHeader>
                            {editingGasto && (
                              <div className="space-y-4 pt-4">
                                <div className="space-y-2">
                                  <Label>Tipo de Gasto</Label>
                                  <select
                                    value={editingGasto.tipo}
                                    onChange={(e) => setEditingGasto({ ...editingGasto, tipo: e.target.value as GIFData['tipo'] })}
                                    className="w-full h-10 px-3 rounded-lg border border-gray-200"
                                  >
                                    <option value="Material Indirecto">Material Indirecto</option>
                                    <option value="Mano de Obra Indirecta">Mano de Obra Indirecta</option>
                                    <option value="Otros Gastos">Otros Gastos</option>
                                  </select>
                                </div>
                                <div className="space-y-2">
                                  <Label>Descripción</Label>
                                  <Input
                                    value={editingGasto.descripcion}
                                    onChange={(e) => setEditingGasto({ ...editingGasto, descripcion: e.target.value })}
                                    className="h-10 rounded-lg"
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label>Monto ($)</Label>
                                  <Input
                                    type="number"
                                    step="0.01"
                                    value={editingGasto.monto}
                                    onChange={(e) => setEditingGasto({ ...editingGasto, monto: parseFloat(e.target.value) || 0 })}
                                    className="h-10 rounded-lg"
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label>Periodo</Label>
                                  <Input
                                    type="month"
                                    value={editingGasto.periodo}
                                    onChange={(e) => setEditingGasto({ ...editingGasto, periodo: e.target.value })}
                                    className="h-10 rounded-lg"
                                  />
                                </div>
                                <Button
                                  onClick={handleEditar}
                                  className="w-full h-12 rounded-lg"
                                  style={{ backgroundColor: '#1A73E8' }}
                                >
                                  Actualizar Gasto
                                </Button>
                              </div>
                            )}
                          </DialogContent>
                        </Dialog>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEliminar(gasto.id)}
                          className="text-red-500 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {gastosIndirectos.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-[#333333] opacity-60 py-8">
                      No hay gastos indirectos registrados
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {gastosIndirectos.length > 0 && (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-[#333333] opacity-70 mb-1">Material Indirecto</p>
                <p className="text-blue-700">${getTotalPorTipo('Material Indirecto').toFixed(2)}</p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <p className="text-sm text-[#333333] opacity-70 mb-1">Mano de Obra Indirecta</p>
                <p className="text-green-700">${getTotalPorTipo('Mano de Obra Indirecta').toFixed(2)}</p>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <p className="text-sm text-[#333333] opacity-70 mb-1">Otros Gastos</p>
                <p className="text-purple-700">${getTotalPorTipo('Otros Gastos').toFixed(2)}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}