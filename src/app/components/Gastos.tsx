import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Trash2, Edit2 } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { useData, type GastoOperativo } from '../contexts/DataContext';

export function Gastos() {
  const { gastosOperativos, agregarGastoOperativo, actualizarGastoOperativo, eliminarGastoOperativo } = useData();

  const [formData, setFormData] = useState({
    descripcion: '',
    monto: '',
    periodo: '',
  });

  const [editingGasto, setEditingGasto] = useState<GastoOperativo | null>(null);

  const handleSubmit = (categoria: GastoOperativo['categoria']) => (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.periodo) {
      toast.error('Por favor selecciona un periodo');
      return;
    }

    const newGasto: GastoOperativo = {
      id: Date.now().toString(),
      descripcion: formData.descripcion,
      monto: parseFloat(formData.monto),
      periodo: formData.periodo,
      categoria,
    };
    
    agregarGastoOperativo(newGasto);
    setFormData({
      descripcion: '',
      monto: '',
      periodo: '',
    });
    toast.success('Gasto registrado correctamente');
  };

  const handleUpdate = (categoria: GastoOperativo['categoria']) => (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.periodo) {
      toast.error('Por favor selecciona un periodo');
      return;
    }

    const updatedGasto: GastoOperativo = {
      id: editingGasto!.id,
      descripcion: formData.descripcion,
      monto: parseFloat(formData.monto),
      periodo: formData.periodo,
      categoria,
    };
    
    actualizarGastoOperativo(updatedGasto);
    setFormData({
      descripcion: '',
      monto: '',
      periodo: '',
    });
    setEditingGasto(null);
    toast.success('Gasto actualizado correctamente');
  };

  const getPeriodoString = (periodo: string) => {
    const [year, month] = periodo.split('-');
    const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
                   'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    return `${meses[parseInt(month) - 1]} ${year}`;
  };

  const renderTabContent = (categoria: GastoOperativo['categoria'], titulo: string) => {
    const gastosFiltrados = gastosOperativos.filter(g => g.categoria === categoria);
    const totalCategoria = gastosFiltrados.reduce((sum, g) => sum + g.monto, 0);
    
    return (
      <div className="space-y-6">
        <Card className="rounded-xl border-gray-200">
          <CardHeader className="bg-[#E8F0FE] border-b border-gray-200">
            <CardTitle className="text-[#1A73E8]">Registrar Gasto {titulo}</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={editingGasto ? handleUpdate(categoria) : handleSubmit(categoria)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor={`descripcion-${categoria}`} className="text-sm text-[#333333]">
                    Descripción
                  </Label>
                  <Input
                    id={`descripcion-${categoria}`}
                    value={formData.descripcion}
                    onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                    className="h-10 rounded-lg border-gray-200"
                    placeholder="Descripción del gasto"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor={`monto-${categoria}`} className="text-sm text-[#333333]">
                    Monto ($)
                  </Label>
                  <Input
                    id={`monto-${categoria}`}
                    type="number"
                    step="0.01"
                    value={formData.monto}
                    onChange={(e) => setFormData({ ...formData, monto: e.target.value })}
                    className="h-10 rounded-lg border-gray-200"
                    placeholder="0.00"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor={`periodo-${categoria}`} className="text-sm text-[#333333]">
                    Periodo (Mes)
                  </Label>
                  <Input
                    id={`periodo-${categoria}`}
                    type="month"
                    value={formData.periodo}
                    onChange={(e) => setFormData({ ...formData, periodo: e.target.value })}
                    className="h-10 rounded-lg border-gray-200"
                    required
                  />
                </div>
              </div>
              
              <Button 
                type="submit" 
                className="h-12 px-6 rounded-lg"
                style={{ backgroundColor: '#1A73E8' }}
              >
                {editingGasto ? 'Actualizar Gasto' : 'Registrar Gasto'}
              </Button>
              {editingGasto && (
                <Button 
                  type="button"
                  onClick={() => {
                    setEditingGasto(null);
                    setFormData({
                      descripcion: '',
                      monto: '',
                      periodo: '',
                    });
                  }}
                  className="h-12 px-6 rounded-lg ml-2"
                  style={{ backgroundColor: '#F7F7F7', color: '#333333' }}
                >
                  Cancelar
                </Button>
              )}
            </form>
          </CardContent>
        </Card>

        <Card className="rounded-xl border-gray-200">
          <CardHeader className="bg-[#E8F0FE] border-b border-gray-200 flex flex-row items-center justify-between">
            <CardTitle className="text-[#1A73E8]">Listado de Gastos {titulo}</CardTitle>
            <div className="bg-white px-4 py-2 rounded-lg border border-[#1A73E8]">
              <p className="text-sm text-[#333333] opacity-70">Total</p>
              <p className="text-[#1A73E8]">${totalCategoria.toFixed(2)}</p>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm text-[#333333] opacity-70">Descripción</th>
                    <th className="text-left py-3 px-4 text-sm text-[#333333] opacity-70">Periodo</th>
                    <th className="text-right py-3 px-4 text-sm text-[#333333] opacity-70">Monto</th>
                    <th className="text-right py-3 px-4 text-sm text-[#333333] opacity-70">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {gastosFiltrados.map((gasto) => (
                    <tr key={gasto.id} className="border-b border-gray-100">
                      <td className="py-3 px-4 text-sm text-[#333333]">{gasto.descripcion}</td>
                      <td className="py-3 px-4 text-sm text-[#333333]">{getPeriodoString(gasto.periodo)}</td>
                      <td className="py-3 px-4 text-sm text-[#333333] text-right">${gasto.monto.toFixed(2)}</td>
                      <td className="py-3 px-4 text-sm text-[#333333] text-right">
                        <Button
                          className="bg-[#F8F8F8] border border-gray-200 rounded-lg px-2 py-1"
                          onClick={() => {
                            setFormData({
                              descripcion: gasto.descripcion,
                              monto: gasto.monto.toString(),
                              periodo: gasto.periodo,
                            });
                            setEditingGasto(gasto);
                          }}
                        >
                          <Edit2 className="w-4 h-4 text-[#1A73E8]" />
                        </Button>
                        <Button
                          className="bg-[#F8F8F8] border border-gray-200 rounded-lg px-2 py-1 ml-2"
                          onClick={() => {
                            eliminarGastoOperativo(gasto.id);
                            toast.success('Gasto eliminado correctamente');
                          }}
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {gastosFiltrados.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-[#333333] opacity-60">
                        No hay gastos registrados en esta categoría
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-[#333333] mb-2">Gastos por Periodo</h1>
        <p className="text-[#333333] opacity-70">Registro de gastos administrativos, de venta, distribución y financieros</p>
      </div>

      <Tabs defaultValue="administrativo" className="w-full">
        <TabsList className="grid w-full grid-cols-4 h-12 bg-[#E8F0FE] rounded-lg p-1">
          <TabsTrigger 
            value="administrativo" 
            className="rounded-lg data-[state=active]:bg-white data-[state=active]:text-[#1A73E8]"
          >
            Administrativos
          </TabsTrigger>
          <TabsTrigger 
            value="venta"
            className="rounded-lg data-[state=active]:bg-white data-[state=active]:text-[#1A73E8]"
          >
            Ventas
          </TabsTrigger>
          <TabsTrigger 
            value="distribucion"
            className="rounded-lg data-[state=active]:bg-white data-[state=active]:text-[#1A73E8]"
          >
            Distribución
          </TabsTrigger>
          <TabsTrigger 
            value="financiero"
            className="rounded-lg data-[state=active]:bg-white data-[state=active]:text-[#1A73E8]"
          >
            Financieros
          </TabsTrigger>
        </TabsList>
        
        <div className="mt-6">
          <TabsContent value="administrativo">
            {renderTabContent('administrativo', 'Administrativo')}
          </TabsContent>
          
          <TabsContent value="venta">
            {renderTabContent('venta', 'de Venta')}
          </TabsContent>
          
          <TabsContent value="distribucion">
            {renderTabContent('distribucion', 'de Distribución')}
          </TabsContent>
          
          <TabsContent value="financiero">
            {renderTabContent('financiero', 'Financiero')}
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}