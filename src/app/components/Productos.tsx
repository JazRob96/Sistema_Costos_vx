import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Plus, Trash2, Edit2, Package } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { toast } from 'sonner@2.0.3';
import { useData, type Producto, type ProductoMaterial } from '../contexts/DataContext';

export function Productos() {
  const { productos, setProductos, agregarProducto, actualizarProducto, eliminarProducto } = useData();
  
  const [selectedProducto, setSelectedProducto] = useState<Producto | null>(productos.length > 0 ? productos[0] : null);
  const [isAddingProducto, setIsAddingProducto] = useState(false);
  const [isAddingMaterial, setIsAddingMaterial] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<ProductoMaterial | null>(null);
  
  const [nuevoProducto, setNuevoProducto] = useState({ nombre: '' });
  const [nuevoMaterial, setNuevoMaterial] = useState({
    componentePrincipal: '',
    subcomponente: '-',
    cantidad: 0,
    costoUnitario: 0,
  });

  // Actualizar selectedProducto cuando cambie productos
  useEffect(() => {
    if (selectedProducto) {
      const updated = productos.find(p => p.id === selectedProducto.id);
      if (updated) {
        setSelectedProducto(updated);
      }
    } else if (productos.length > 0) {
      setSelectedProducto(productos[0]);
    }
  }, [productos]);

  const handleAgregarProducto = () => {
    if (!nuevoProducto.nombre) {
      toast.error('Ingresa el nombre del producto');
      return;
    }

    const producto: Producto = {
      id: Date.now().toString(),
      nombre: nuevoProducto.nombre,
      materiales: [],
    };

    agregarProducto(producto);
    setSelectedProducto(producto);
    setNuevoProducto({ nombre: '' });
    setIsAddingProducto(false);
    toast.success('Producto agregado correctamente');
  };

  const handleEliminarProducto = (id: string) => {
    if (productos.length === 1) {
      toast.error('Debe existir al menos un producto');
      return;
    }

    eliminarProducto(id);
    if (selectedProducto?.id === id) {
      setSelectedProducto(productos.find(p => p.id !== id) || null);
    }
    toast.success('Producto eliminado correctamente');
  };

  const handleAgregarMaterial = () => {
    if (!selectedProducto) return;

    if (!nuevoMaterial.componentePrincipal) {
      toast.error('Ingresa el componente principal');
      return;
    }

    const material: ProductoMaterial = {
      id: Date.now().toString(),
      ...nuevoMaterial,
    };

    const productosActualizados = productos.map(p =>
      p.id === selectedProducto.id
        ? { ...p, materiales: [...p.materiales, material] }
        : p
    );

    setProductos(productosActualizados);
    setSelectedProducto({ ...selectedProducto, materiales: [...selectedProducto.materiales, material] });
    setNuevoMaterial({ componentePrincipal: '', subcomponente: '-', cantidad: 0, costoUnitario: 0 });
    setIsAddingMaterial(false);
    toast.success('Material agregado correctamente');
  };

  const handleEditarMaterial = () => {
    if (!selectedProducto || !editingMaterial) return;

    const productosActualizados = productos.map(p =>
      p.id === selectedProducto.id
        ? {
            ...p,
            materiales: p.materiales.map(m =>
              m.id === editingMaterial.id ? editingMaterial : m
            ),
          }
        : p
    );

    setProductos(productosActualizados);
    setSelectedProducto({
      ...selectedProducto,
      materiales: selectedProducto.materiales.map(m =>
        m.id === editingMaterial.id ? editingMaterial : m
      ),
    });
    setEditingMaterial(null);
    toast.success('Material actualizado correctamente');
  };

  const handleEliminarMaterial = (id: string) => {
    if (!selectedProducto) return;

    const productosActualizados = productos.map(p =>
      p.id === selectedProducto.id
        ? { ...p, materiales: p.materiales.filter(m => m.id !== id) }
        : p
    );

    setProductos(productosActualizados);
    setSelectedProducto({ ...selectedProducto, materiales: selectedProducto.materiales.filter(m => m.id !== id) });
    toast.success('Material eliminado correctamente');
  };

  const calcularCostoTotal = () => {
    if (!selectedProducto) return 0;
    return selectedProducto.materiales.reduce((total, m) => total + (m.cantidad * m.costoUnitario), 0);
  };

  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-[#333333] mb-2">Gestión de Productos</h1>
          <p className="text-[#333333] opacity-70">Administra los productos y sus hojas de materia prima</p>
        </div>
        <Dialog open={isAddingProducto} onOpenChange={setIsAddingProducto}>
          <DialogTrigger asChild>
            <Button className="h-12 rounded-lg" style={{ backgroundColor: '#1A73E8' }}>
              <Plus className="w-5 h-5 mr-2" />
              Agregar Producto
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nuevo Producto</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Nombre del Producto</Label>
                <Input
                  value={nuevoProducto.nombre}
                  onChange={(e) => setNuevoProducto({ nombre: e.target.value })}
                  placeholder="Ej: Impresora modelo FT330"
                  className="h-10 rounded-lg"
                />
              </div>
              <Button
                onClick={handleAgregarProducto}
                className="w-full h-12 rounded-lg"
                style={{ backgroundColor: '#1A73E8' }}
              >
                Guardar Producto
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Lista de productos */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6">
        {productos.map((producto) => (
          <Card
            key={producto.id}
            className={`cursor-pointer transition-all ${
              selectedProducto?.id === producto.id
                ? 'border-2 border-[#1A73E8] bg-[#E8F0FE]'
                : 'hover:border-[#1A73E8]'
            }`}
            onClick={() => setSelectedProducto(producto)}
          >
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3 flex-1">
                  <div className="w-10 h-10 bg-[#1A73E8] rounded-lg flex items-center justify-center">
                    <Package className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-[#333333]">{producto.nombre}</p>
                    <p className="text-xs text-[#333333] opacity-60 mt-1">
                      {producto.materiales.length} materiales
                    </p>
                  </div>
                </div>
                {productos.length > 1 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEliminarProducto(producto.id);
                    }}
                    className="text-red-500 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Hoja de Materia Prima */}
      {selectedProducto && (
        <Card className="rounded-xl border-gray-200">
          <CardHeader className="bg-[#E8F0FE] border-b border-gray-200">
            <div className="flex items-center justify-between">
              <CardTitle className="text-[#1A73E8]">
                Hoja de Materia Prima - {selectedProducto.nombre}
              </CardTitle>
              <Dialog open={isAddingMaterial} onOpenChange={setIsAddingMaterial}>
                <DialogTrigger asChild>
                  <Button className="h-10 rounded-lg" style={{ backgroundColor: '#1A73E8' }}>
                    <Plus className="w-4 h-4 mr-2" />
                    Agregar Material
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Nuevo Material</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 pt-4">
                    <div className="space-y-2">
                      <Label>Componente Principal</Label>
                      <Input
                        value={nuevoMaterial.componentePrincipal}
                        onChange={(e) => setNuevoMaterial({ ...nuevoMaterial, componentePrincipal: e.target.value })}
                        placeholder="Ej: Estructura Base"
                        className="h-10 rounded-lg"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Subcomponente</Label>
                      <Input
                        value={nuevoMaterial.subcomponente}
                        onChange={(e) => setNuevoMaterial({ ...nuevoMaterial, subcomponente: e.target.value })}
                        placeholder="Ej: Aluminio industrial (o - si no aplica)"
                        className="h-10 rounded-lg"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Cantidad</Label>
                        <Input
                          type="number"
                          value={nuevoMaterial.cantidad}
                          onChange={(e) => setNuevoMaterial({ ...nuevoMaterial, cantidad: parseFloat(e.target.value) || 0 })}
                          className="h-10 rounded-lg"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Costo Unitario ($)</Label>
                        <Input
                          type="number"
                          value={nuevoMaterial.costoUnitario}
                          onChange={(e) => setNuevoMaterial({ ...nuevoMaterial, costoUnitario: parseFloat(e.target.value) || 0 })}
                          className="h-10 rounded-lg"
                        />
                      </div>
                    </div>
                    <Button
                      onClick={handleAgregarMaterial}
                      className="w-full h-12 rounded-lg"
                      style={{ backgroundColor: '#1A73E8' }}
                    >
                      Guardar Material
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Componente Principal</TableHead>
                    <TableHead>Subcomponente</TableHead>
                    <TableHead className="text-right">Cantidad</TableHead>
                    <TableHead className="text-right">Costo Unit. ($)</TableHead>
                    <TableHead className="text-right">Costo Total ($)</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {selectedProducto.materiales.map((material) => (
                    <TableRow key={material.id}>
                      <TableCell>{material.componentePrincipal}</TableCell>
                      <TableCell>{material.subcomponente}</TableCell>
                      <TableCell className="text-right">{material.cantidad}</TableCell>
                      <TableCell className="text-right">${material.costoUnitario.toFixed(2)}</TableCell>
                      <TableCell className="text-right">
                        ${(material.cantidad * material.costoUnitario).toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-2 justify-end">
                          <Dialog
                            open={editingMaterial?.id === material.id}
                            onOpenChange={(open) => !open && setEditingMaterial(null)}
                          >
                            <DialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setEditingMaterial(material)}
                                className="text-[#1A73E8] hover:text-[#1A73E8] hover:bg-[#E8F0FE]"
                              >
                                <Edit2 className="w-4 h-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Editar Material</DialogTitle>
                              </DialogHeader>
                              {editingMaterial && (
                                <div className="space-y-4 pt-4">
                                  <div className="space-y-2">
                                    <Label>Componente Principal</Label>
                                    <Input
                                      value={editingMaterial.componentePrincipal}
                                      onChange={(e) =>
                                        setEditingMaterial({ ...editingMaterial, componentePrincipal: e.target.value })
                                      }
                                      className="h-10 rounded-lg"
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <Label>Subcomponente</Label>
                                    <Input
                                      value={editingMaterial.subcomponente}
                                      onChange={(e) =>
                                        setEditingMaterial({ ...editingMaterial, subcomponente: e.target.value })
                                      }
                                      className="h-10 rounded-lg"
                                    />
                                  </div>
                                  <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                      <Label>Cantidad</Label>
                                      <Input
                                        type="number"
                                        value={editingMaterial.cantidad}
                                        onChange={(e) =>
                                          setEditingMaterial({
                                            ...editingMaterial,
                                            cantidad: parseFloat(e.target.value) || 0,
                                          })
                                        }
                                        className="h-10 rounded-lg"
                                      />
                                    </div>
                                    <div className="space-y-2">
                                      <Label>Costo Unitario ($)</Label>
                                      <Input
                                        type="number"
                                        value={editingMaterial.costoUnitario}
                                        onChange={(e) =>
                                          setEditingMaterial({
                                            ...editingMaterial,
                                            costoUnitario: parseFloat(e.target.value) || 0,
                                          })
                                        }
                                        className="h-10 rounded-lg"
                                      />
                                    </div>
                                  </div>
                                  <Button
                                    onClick={handleEditarMaterial}
                                    className="w-full h-12 rounded-lg"
                                    style={{ backgroundColor: '#1A73E8' }}
                                  >
                                    Actualizar Material
                                  </Button>
                                </div>
                              )}
                            </DialogContent>
                          </Dialog>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEliminarMaterial(material.id)}
                            className="text-red-500 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {selectedProducto.materiales.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-[#333333] opacity-60 py-8">
                        No hay materiales registrados. Agrega el primer material.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
            {selectedProducto.materiales.length > 0 && (
              <div className="mt-6 flex justify-end">
                <div className="bg-[#E8F0FE] p-4 rounded-lg">
                  <p className="text-sm text-[#333333] opacity-70 mb-1">Costo Total de Materia Prima</p>
                  <p className="text-[#1A73E8]">${calcularCostoTotal().toFixed(2)}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}