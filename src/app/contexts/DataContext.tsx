import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// ===== PERSISTENCIA (localStorage) =====
const STORAGE_PREFIX = 'sistema-costos:';

function usePersistentState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PREFIX + key);
      return saved !== null ? (JSON.parse(saved) as T) : initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
    } catch {
      // Sin almacenamiento disponible: la app sigue funcionando en memoria
    }
  }, [key, value]);

  return [value, setValue] as const;
}

export function restablecerDatosDemo() {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(STORAGE_PREFIX))
      .forEach((k) => localStorage.removeItem(k));
  } catch {
    // ignorar
  }
  window.location.reload();
}

// ===== INTERFACES =====
export interface OrdenProduccionData {
  id: string;
  numeroOP: string;
  producto: string;
  periodo: string; // Formato: YYYY-MM
  cantidad: number;
  fechaInicio: string;
  fechaFin: string;
  estado: string;
}

export interface MateriaPrimaAsignacion {
  id: string;
  ordenProduccionId: string;
  numeroOP: string;
  periodo: string;
  materiaPrima: string;
  cantidad: number;
  unidad: string;
  costoUnitario: number;
  costoTotal: number;
}

export interface TrabajadorPlanilla {
  id: string;
  nombre: string;
  cargo: string;
  lineaProduccion: string;
  sueldoMensual: number;
  periodo: string;
}

export interface GastoIndirecto {
  id: string;
  concepto: string;
  monto: number;
  periodo: string;
  tipo: string;
}

export interface GastoOperativo {
  id: string;
  descripcion: string;
  monto: number;
  periodo: string;
  categoria: 'administrativo' | 'venta' | 'financiero' | 'distribucion';
}

export interface ProductoMaterial {
  id: string;
  componentePrincipal: string;
  subcomponente: string;
  cantidad: number;
  costoUnitario: number;
}

export interface Producto {
  id: string;
  nombre: string;
  materiales: ProductoMaterial[];
}

// ===== CONTEXT =====
interface DataContextType {
  // Órdenes de Producción
  ordenes: OrdenProduccionData[];
  setOrdenes: (ordenes: OrdenProduccionData[]) => void;
  agregarOrden: (orden: OrdenProduccionData) => void;
  actualizarOrden: (id: string, orden: OrdenProduccionData) => void;
  eliminarOrden: (id: string) => void;

  // Materia Prima
  materiaPrimaAsignaciones: MateriaPrimaAsignacion[];
  setMateriaPrimaAsignaciones: (asignaciones: MateriaPrimaAsignacion[]) => void;
  agregarMateriaPrima: (asignacion: MateriaPrimaAsignacion) => void;
  agregarMateriaPrimaMultiple: (asignaciones: MateriaPrimaAsignacion[]) => void;
  actualizarMateriaPrima: (id: string, asignacion: MateriaPrimaAsignacion) => void;
  eliminarMateriaPrima: (id: string) => void;

  // Mano de Obra
  trabajadores: TrabajadorPlanilla[];
  setTrabajadores: (trabajadores: TrabajadorPlanilla[]) => void;
  agregarTrabajador: (trabajador: TrabajadorPlanilla) => void;
  actualizarTrabajador: (id: string, trabajador: TrabajadorPlanilla) => void;
  eliminarTrabajador: (id: string) => void;

  // Gastos Indirectos
  gastosIndirectos: GastoIndirecto[];
  setGastosIndirectos: (gastos: GastoIndirecto[]) => void;
  agregarGasto: (gasto: GastoIndirecto) => void;
  actualizarGasto: (id: string, gasto: GastoIndirecto) => void;
  eliminarGasto: (id: string) => void;

  // Gastos Operativos
  gastosOperativos: GastoOperativo[];
  setGastosOperativos: (gastos: GastoOperativo[]) => void;
  agregarGastoOperativo: (gasto: GastoOperativo) => void;
  actualizarGastoOperativo: (gasto: GastoOperativo) => void;
  eliminarGastoOperativo: (id: string) => void;

  // Productos
  productos: Producto[];
  setProductos: (productos: Producto[]) => void;
  agregarProducto: (producto: Producto) => void;
  actualizarProducto: (id: string, producto: Producto) => void;
  eliminarProducto: (id: string) => void;

  // Parámetros del EGP
  unidadesVendidasEGP: number;
  setUnidadesVendidasEGP: (unidades: number) => void;
  precioVentaUnitarioEGP: number;
  setPrecioVentaUnitarioEGP: (precio: number) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

// ===== PROVIDER =====
export function DataProvider({ children }: { children: ReactNode }) {
  // Estados iniciales con datos de ejemplo
  const [ordenes, setOrdenes] = usePersistentState<OrdenProduccionData[]>('ordenes', [
    {
      id: 'op-1',
      numeroOP: 'OP-2025-001',
      producto: 'Impresora FDM 3D modelo FT330',
      periodo: '2025-11',
      cantidad: 100,
      fechaInicio: '2025-11-01',
      fechaFin: '2025-11-15',
      estado: 'En Proceso'
    },
    {
      id: 'op-2',
      numeroOP: 'OP-2025-002',
      producto: 'Impresora FDM 3D modelo FT330',
      periodo: '2025-11',
      cantidad: 150,
      fechaInicio: '2025-11-16',
      fechaFin: '2025-11-30',
      estado: 'En Proceso'
    }
  ]);
  const [materiaPrimaAsignaciones, setMateriaPrimaAsignaciones] = usePersistentState<MateriaPrimaAsignacion[]>('materiaPrimaAsignaciones', [
    // OP-2025-001 (100 unidades)
    { id: 'mp-1-1', ordenProduccionId: 'op-1', numeroOP: 'OP-2025-001', periodo: '2025-11', materiaPrima: 'Perfiles de Aluminio (V-Slot 2040/4040 cortados)', cantidad: 100, unidad: 'SET', costoUnitario: 18.00, costoTotal: 1800.00 },
    { id: 'mp-1-2', ordenProduccionId: 'op-1', numeroOP: 'OP-2025-001', periodo: '2025-11', materiaPrima: 'Motores Paso a Paso NEMA 17', cantidad: 400, unidad: 'UND', costoUnitario: 6.50, costoTotal: 2600.00 },
    { id: 'mp-1-3', ordenProduccionId: 'op-1', numeroOP: 'OP-2025-001', periodo: '2025-11', materiaPrima: 'Varilla Roscada (Eje Z) + Acople', cantidad: 100, unidad: 'SET', costoUnitario: 3.00, costoTotal: 300.00 },
    { id: 'mp-1-4', ordenProduccionId: 'op-1', numeroOP: 'OP-2025-001', periodo: '2025-11', materiaPrima: 'Correas Dentadas GT2 + Poleas', cantidad: 100, unidad: 'SET', costoUnitario: 4.00, costoTotal: 400.00 },
    { id: 'mp-1-5', ordenProduccionId: 'op-1', numeroOP: 'OP-2025-001', periodo: '2025-11', materiaPrima: 'Ruedas V-Slot (POM) con rodamientos', cantidad: 1200, unidad: 'UND', costoUnitario: 0.60, costoTotal: 720.00 },
    { id: 'mp-1-6', ordenProduccionId: 'op-1', numeroOP: 'OP-2025-001', periodo: '2025-11', materiaPrima: 'Kit Hotend completo (Disipador, Nozzle, Calentador)', cantidad: 100, unidad: 'UND', costoUnitario: 12.00, costoTotal: 1200.00 },
    { id: 'mp-1-7', ordenProduccionId: 'op-1', numeroOP: 'OP-2025-001', periodo: '2025-11', materiaPrima: 'Mecanismo de empuje (Aluminio)', cantidad: 100, unidad: 'UND', costoUnitario: 4.00, costoTotal: 400.00 },
    { id: 'mp-1-8', ordenProduccionId: 'op-1', numeroOP: 'OP-2025-001', periodo: '2025-11', materiaPrima: 'Ventiladores (Capa + Hotend)', cantidad: 200, unidad: 'UND', costoUnitario: 1.50, costoTotal: 300.00 },
    { id: 'mp-1-9', ordenProduccionId: 'op-1', numeroOP: 'OP-2025-001', periodo: '2025-11', materiaPrima: 'Placa 32-bits (Controladores silenciosos)', cantidad: 100, unidad: 'UND', costoUnitario: 22.00, costoTotal: 2200.00 },
    { id: 'mp-1-10', ordenProduccionId: 'op-1', numeroOP: 'OP-2025-001', periodo: '2025-11', materiaPrima: 'PSU 24V 350W (Tipo industrial)', cantidad: 100, unidad: 'UND', costoUnitario: 18.00, costoTotal: 1800.00 },
    { id: 'mp-1-11', ordenProduccionId: 'op-1', numeroOP: 'OP-2025-001', periodo: '2025-11', materiaPrima: 'Pantalla LCD con perilla y cable', cantidad: 100, unidad: 'UND', costoUnitario: 8.00, costoTotal: 800.00 },
    { id: 'mp-1-12', ordenProduccionId: 'op-1', numeroOP: 'OP-2025-001', periodo: '2025-11', materiaPrima: 'Finales de carrera (Endstops)', cantidad: 300, unidad: 'UND', costoUnitario: 0.60, costoTotal: 180.00 },
    { id: 'mp-1-13', ordenProduccionId: 'op-1', numeroOP: 'OP-2025-001', periodo: '2025-11', materiaPrima: 'Cama de aluminio con resistencia integrada 24V', cantidad: 100, unidad: 'UND', costoUnitario: 10.00, costoTotal: 1000.00 },
    { id: 'mp-1-14', ordenProduccionId: 'op-1', numeroOP: 'OP-2025-001', periodo: '2025-11', materiaPrima: 'Lámina PEI magnética o Vidrio Templado', cantidad: 100, unidad: 'UND', costoUnitario: 5.00, costoTotal: 500.00 },
    { id: 'mp-1-15', ordenProduccionId: 'op-1', numeroOP: 'OP-2025-001', periodo: '2025-11', materiaPrima: 'Tornillería, tuercas T, resortes', cantidad: 100, unidad: 'SET', costoUnitario: 4.00, costoTotal: 400.00 },
    { id: 'mp-1-16', ordenProduccionId: 'op-1', numeroOP: 'OP-2025-001', periodo: '2025-11', materiaPrima: 'Caja cartón, espumas protectoras, manual', cantidad: 100, unidad: 'SET', costoUnitario: 5.00, costoTotal: 500.00 },
    
    // OP-2025-002 (150 unidades)
    { id: 'mp-2-1', ordenProduccionId: 'op-2', numeroOP: 'OP-2025-002', periodo: '2025-11', materiaPrima: 'Perfiles de Aluminio (V-Slot 2040/4040 cortados)', cantidad: 150, unidad: 'SET', costoUnitario: 18.00, costoTotal: 2700.00 },
    { id: 'mp-2-2', ordenProduccionId: 'op-2', numeroOP: 'OP-2025-002', periodo: '2025-11', materiaPrima: 'Motores Paso a Paso NEMA 17', cantidad: 600, unidad: 'UND', costoUnitario: 6.50, costoTotal: 3900.00 },
    { id: 'mp-2-3', ordenProduccionId: 'op-2', numeroOP: 'OP-2025-002', periodo: '2025-11', materiaPrima: 'Varilla Roscada (Eje Z) + Acople', cantidad: 150, unidad: 'SET', costoUnitario: 3.00, costoTotal: 450.00 },
    { id: 'mp-2-4', ordenProduccionId: 'op-2', numeroOP: 'OP-2025-002', periodo: '2025-11', materiaPrima: 'Correas Dentadas GT2 + Poleas', cantidad: 150, unidad: 'SET', costoUnitario: 4.00, costoTotal: 600.00 },
    { id: 'mp-2-5', ordenProduccionId: 'op-2', numeroOP: 'OP-2025-002', periodo: '2025-11', materiaPrima: 'Ruedas V-Slot (POM) con rodamientos', cantidad: 1800, unidad: 'UND', costoUnitario: 0.60, costoTotal: 1080.00 },
    { id: 'mp-2-6', ordenProduccionId: 'op-2', numeroOP: 'OP-2025-002', periodo: '2025-11', materiaPrima: 'Kit Hotend completo (Disipador, Nozzle, Calentador)', cantidad: 150, unidad: 'UND', costoUnitario: 12.00, costoTotal: 1800.00 },
    { id: 'mp-2-7', ordenProduccionId: 'op-2', numeroOP: 'OP-2025-002', periodo: '2025-11', materiaPrima: 'Mecanismo de empuje (Aluminio)', cantidad: 150, unidad: 'UND', costoUnitario: 4.00, costoTotal: 600.00 },
    { id: 'mp-2-8', ordenProduccionId: 'op-2', numeroOP: 'OP-2025-002', periodo: '2025-11', materiaPrima: 'Ventiladores (Capa + Hotend)', cantidad: 300, unidad: 'UND', costoUnitario: 1.50, costoTotal: 450.00 },
    { id: 'mp-2-9', ordenProduccionId: 'op-2', numeroOP: 'OP-2025-002', periodo: '2025-11', materiaPrima: 'Placa 32-bits (Controladores silenciosos)', cantidad: 150, unidad: 'UND', costoUnitario: 22.00, costoTotal: 3300.00 },
    { id: 'mp-2-10', ordenProduccionId: 'op-2', numeroOP: 'OP-2025-002', periodo: '2025-11', materiaPrima: 'PSU 24V 350W (Tipo industrial)', cantidad: 150, unidad: 'UND', costoUnitario: 18.00, costoTotal: 2700.00 },
    { id: 'mp-2-11', ordenProduccionId: 'op-2', numeroOP: 'OP-2025-002', periodo: '2025-11', materiaPrima: 'Pantalla LCD con perilla y cable', cantidad: 150, unidad: 'UND', costoUnitario: 8.00, costoTotal: 1200.00 },
    { id: 'mp-2-12', ordenProduccionId: 'op-2', numeroOP: 'OP-2025-002', periodo: '2025-11', materiaPrima: 'Finales de carrera (Endstops)', cantidad: 450, unidad: 'UND', costoUnitario: 0.60, costoTotal: 270.00 },
    { id: 'mp-2-13', ordenProduccionId: 'op-2', numeroOP: 'OP-2025-002', periodo: '2025-11', materiaPrima: 'Cama de aluminio con resistencia integrada 24V', cantidad: 150, unidad: 'UND', costoUnitario: 10.00, costoTotal: 1500.00 },
    { id: 'mp-2-14', ordenProduccionId: 'op-2', numeroOP: 'OP-2025-002', periodo: '2025-11', materiaPrima: 'Lámina PEI magnética o Vidrio Templado', cantidad: 150, unidad: 'UND', costoUnitario: 5.00, costoTotal: 750.00 },
    { id: 'mp-2-15', ordenProduccionId: 'op-2', numeroOP: 'OP-2025-002', periodo: '2025-11', materiaPrima: 'Tornillería, tuercas T, resortes', cantidad: 150, unidad: 'SET', costoUnitario: 4.00, costoTotal: 600.00 },
    { id: 'mp-2-16', ordenProduccionId: 'op-2', numeroOP: 'OP-2025-002', periodo: '2025-11', materiaPrima: 'Caja cartón, espumas protectoras, manual', cantidad: 150, unidad: 'SET', costoUnitario: 5.00, costoTotal: 750.00 },
  ]);
  const [trabajadores, setTrabajadores] = usePersistentState<TrabajadorPlanilla[]>('trabajadores', [
    // Noviembre 2025
    { id: '1', nombre: 'Raul Robles', cargo: 'Supervisor de Línea', lineaProduccion: 'Ensamblaje', sueldoMensual: 2500, periodo: '2025-11' },
    { id: '2', nombre: 'Luis Perez', cargo: 'Operario de Ensamble 1', lineaProduccion: 'Estaciones Marco', sueldoMensual: 900, periodo: '2025-11' },
    { id: '3', nombre: 'John Perez', cargo: 'Operario de Ensamble 2', lineaProduccion: 'Estaciones Marco', sueldoMensual: 900, periodo: '2025-11' },
    { id: '4', nombre: 'Marco Oda', cargo: 'Operario de Ensamble 3', lineaProduccion: 'Estaciones Ejes X-Y-Z', sueldoMensual: 900, periodo: '2025-11' },
    { id: '5', nombre: 'Carmen Rosas', cargo: 'Operario de Ensamble 4', lineaProduccion: 'Estaciones Ejes X-Y-Z', sueldoMensual: 900, periodo: '2025-11' },
    { id: '6', nombre: 'Jorge Suarez', cargo: 'Operario de Ensamble 5', lineaProduccion: 'Estaciones Extrusor', sueldoMensual: 900, periodo: '2025-11' },
    { id: '7', nombre: 'Mateo Lopez', cargo: 'Operario de Ensamble 6', lineaProduccion: 'Estaciones Extrusor', sueldoMensual: 900, periodo: '2025-11' },
    { id: '8', nombre: 'Marcial Pedro', cargo: 'Operario de Ensamble 7', lineaProduccion: 'Estaciones Cableado', sueldoMensual: 900, periodo: '2025-11' },
    { id: '9', nombre: 'Juan Robles', cargo: 'Operario de Ensamble 8', lineaProduccion: 'Estaciones Cableado', sueldoMensual: 900, periodo: '2025-11' },
    { id: '10', nombre: 'Carlos Quevedo', cargo: 'Tecnico de Calidad 1', lineaProduccion: 'Ensamblaje', sueldoMensual: 1200, periodo: '2025-11' },
    { id: '11', nombre: 'Renzo Mateo', cargo: 'Tecnico de Calidad 2', lineaProduccion: 'Ensamblaje', sueldoMensual: 1200, periodo: '2025-11' },
    { id: '12', nombre: 'Julio Martinez', cargo: 'Empacador', lineaProduccion: 'Empaque y almacén', sueldoMensual: 800, periodo: '2025-11' },
    { id: '13', nombre: 'Roberto Fuji', cargo: 'Almacenero', lineaProduccion: 'Empaque y almacén', sueldoMensual: 800, periodo: '2025-11' },
    // Diciembre 2025
    { id: '14', nombre: 'Raul Robles', cargo: 'Supervisor de Línea', lineaProduccion: 'Ensamblaje', sueldoMensual: 2500, periodo: '2025-12' },
    { id: '15', nombre: 'Luis Perez', cargo: 'Operario de Ensamble 1', lineaProduccion: 'Estaciones Marco', sueldoMensual: 900, periodo: '2025-12' },
    { id: '16', nombre: 'John Perez', cargo: 'Operario de Ensamble 2', lineaProduccion: 'Estaciones Marco', sueldoMensual: 900, periodo: '2025-12' },
    { id: '17', nombre: 'Marco Oda', cargo: 'Operario de Ensamble 3', lineaProduccion: 'Estaciones Ejes X-Y-Z', sueldoMensual: 900, periodo: '2025-12' },
    { id: '18', nombre: 'Carmen Rosas', cargo: 'Operario de Ensamble 4', lineaProduccion: 'Estaciones Ejes X-Y-Z', sueldoMensual: 900, periodo: '2025-12' },
    { id: '19', nombre: 'Jorge Suarez', cargo: 'Operario de Ensamble 5', lineaProduccion: 'Estaciones Extrusor', sueldoMensual: 900, periodo: '2025-12' },
    { id: '20', nombre: 'Mateo Lopez', cargo: 'Operario de Ensamble 6', lineaProduccion: 'Estaciones Extrusor', sueldoMensual: 900, periodo: '2025-12' },
    { id: '21', nombre: 'Marcial Pedro', cargo: 'Operario de Ensamble 7', lineaProduccion: 'Estaciones Cableado', sueldoMensual: 900, periodo: '2025-12' },
    { id: '22', nombre: 'Juan Robles', cargo: 'Operario de Ensamble 8', lineaProduccion: 'Estaciones Cableado', sueldoMensual: 900, periodo: '2025-12' },
    { id: '23', nombre: 'Carlos Quevedo', cargo: 'Tecnico de Calidad 1', lineaProduccion: 'Ensamblaje', sueldoMensual: 1200, periodo: '2025-12' },
    { id: '24', nombre: 'Renzo Mateo', cargo: 'Tecnico de Calidad 2', lineaProduccion: 'Ensamblaje', sueldoMensual: 1200, periodo: '2025-12' },
    { id: '25', nombre: 'Julio Martinez', cargo: 'Empacador', lineaProduccion: 'Empaque y almacén', sueldoMensual: 800, periodo: '2025-12' },
    { id: '26', nombre: 'Roberto Fuji', cargo: 'Almacenero', lineaProduccion: 'Empaque y almacén', sueldoMensual: 800, periodo: '2025-12' },
  ]);
  const [gastosIndirectos, setGastosIndirectos] = usePersistentState<GastoIndirecto[]>('gastosIndirectos', [
    // Noviembre 2025
    { id: 'gif-1', concepto: 'Almacenistas-Limpieza', monto: 850, periodo: '2025-11', tipo: 'Mano de Obra Indirecta' },
    { id: 'gif-2', concepto: 'Personal Tercer', monto: 2000, periodo: '2025-11', tipo: 'Mano de Obra Indirecta' },
    { id: 'gif-3', concepto: 'Consumibles no inventariables: cinta de embalaje, etiquetas térmicas, etc', monto: 450, periodo: '2025-11', tipo: 'Material Indirecto' },
    { id: 'gif-4', concepto: 'Servicios Energia eléctrica', monto: 600, periodo: '2025-11', tipo: 'Otros Gastos' },
    { id: 'gif-5', concepto: 'Renta: Alquiler de la nave industrial y depreciación', monto: 1100, periodo: '2025-11', tipo: 'Otros Gastos' },
  ]);
  const [gastosOperativos, setGastosOperativos] = usePersistentState<GastoOperativo[]>('gastosOperativos', [
    // Administrativos - Noviembre 2025
    { id: 'go-1', descripcion: 'Personal Admin.', monto: 4500, periodo: '2025-11', categoria: 'administrativo' },
    { id: 'go-2', descripcion: 'Servicios Prof externo', monto: 800, periodo: '2025-11', categoria: 'administrativo' },
    { id: 'go-3', descripcion: 'Oficina y software', monto: 700, periodo: '2025-11', categoria: 'administrativo' },
    // Ventas - Noviembre 2025
    { id: 'go-4', descripcion: 'Equipo de Ventas', monto: 2000, periodo: '2025-11', categoria: 'venta' },
    { id: 'go-5', descripcion: 'Publicidad Digital', monto: 1500, periodo: '2025-11', categoria: 'venta' },
    { id: 'go-6', descripcion: 'Material Promocional', monto: 500, periodo: '2025-11', categoria: 'venta' },
    // Distribución - Noviembre 2025
    { id: 'go-7', descripcion: 'Logistica', monto: 800, periodo: '2025-11', categoria: 'distribucion' },
    { id: 'go-8', descripcion: 'Almacenamiento', monto: 400, periodo: '2025-11', categoria: 'distribucion' },
    // Financieros - Noviembre 2025
    { id: 'go-9', descripcion: 'Intereses Bancarios', monto: 1800, periodo: '2025-11', categoria: 'financiero' },
    { id: 'go-10', descripcion: 'Comisiones', monto: 200, periodo: '2025-11', categoria: 'financiero' },
  ]);
  const [productos, setProductos] = usePersistentState<Producto[]>('productos', [
    {
      id: '1',
      nombre: 'Impresora FDM 3D modelo FT330',
      materiales: [
        { id: '1', componentePrincipal: 'Estructura', subcomponente: 'Perfiles de Aluminio (V-Slot 2040/4040 cortados)', cantidad: 1, costoUnitario: 18.00 },
        { id: '2', componentePrincipal: 'Motores', subcomponente: 'Motores Paso a Paso NEMA 17', cantidad: 4, costoUnitario: 6.5 },
        { id: '3', componentePrincipal: 'Transmisión', subcomponente: 'Varilla Roscada (Eje Z) + Acople', cantidad: 1, costoUnitario: 3.00 },
        { id: '4', componentePrincipal: 'Transmisión', subcomponente: 'Correas Dentadas GT2 + Poleas', cantidad: 1, costoUnitario: 4.00 },
        { id: '5', componentePrincipal: 'Rodamientos', subcomponente: 'Ruedas V-Slot (POM) con rodamientos', cantidad: 12, costoUnitario: 0.6 },
        { id: '6', componentePrincipal: 'Cabezal', subcomponente: 'Kit Hotend completo (Disipador, Nozzle, Calentador)', cantidad: 1, costoUnitario: 12.00 },
        { id: '7', componentePrincipal: 'Extrusor', subcomponente: 'Mecanismo de empuje (Aluminio)', cantidad: 1, costoUnitario: 4.00 },
        { id: '8', componentePrincipal: 'Refrigeración', subcomponente: 'Ventiladores (Capa + Hotend)', cantidad: 2, costoUnitario: 1.50 },
        { id: '9', componentePrincipal: 'Mainboard', subcomponente: 'Placa 32-bits (Controladores silenciosos)', cantidad: 1, costoUnitario: 22.00 },
        { id: '10', componentePrincipal: 'Fuente de Poder', subcomponente: 'PSU 24V 350W (Tipo industrial)', cantidad: 1, costoUnitario: 18.00 },
        { id: '11', componentePrincipal: 'Interfaz', subcomponente: 'Pantalla LCD con perilla y cable', cantidad: 1, costoUnitario: 8.00 },
        { id: '12', componentePrincipal: 'Sensores', subcomponente: 'Finales de carrera (Endstops)', cantidad: 3, costoUnitario: 0.60 },
        { id: '13', componentePrincipal: 'Heated Bed', subcomponente: 'Cama de aluminio con resistencia integrada 24V', cantidad: 1, costoUnitario: 10.00 },
        { id: '14', componentePrincipal: 'Superficie', subcomponente: 'Lámina PEI magnética o Vidrio Templado', cantidad: 1, costoUnitario: 5.00 },
        { id: '15', componentePrincipal: 'Fijaciones', subcomponente: 'Tornillería, tuercas T, resortes', cantidad: 1, costoUnitario: 4.00 },
        { id: '16', componentePrincipal: 'Empaque', subcomponente: 'Caja cartón, espumas protectoras, manual', cantidad: 1, costoUnitario: 5.00 },
      ]
    }
  ]);

  // Parámetros del EGP
  const [unidadesVendidasEGP, setUnidadesVendidasEGP] = usePersistentState<number>('unidadesVendidasEGP', 200);
  const [precioVentaUnitarioEGP, setPrecioVentaUnitarioEGP] = usePersistentState<number>('precioVentaUnitarioEGP', 800);

  // Funciones para Órdenes de Producción
  const agregarOrden = (orden: OrdenProduccionData) => {
    setOrdenes([...ordenes, orden]);
  };

  const actualizarOrden = (id: string, ordenActualizada: OrdenProduccionData) => {
    setOrdenes(ordenes.map(o => o.id === id ? ordenActualizada : o));
  };

  const eliminarOrden = (id: string) => {
    setOrdenes(ordenes.filter(o => o.id !== id));
    // También eliminar materia prima asociada
    setMateriaPrimaAsignaciones(materiaPrimaAsignaciones.filter(mp => mp.ordenProduccionId !== id));
  };

  // Funciones para Materia Prima
  const agregarMateriaPrima = (asignacion: MateriaPrimaAsignacion) => {
    setMateriaPrimaAsignaciones([...materiaPrimaAsignaciones, asignacion]);
  };

  const agregarMateriaPrimaMultiple = (asignaciones: MateriaPrimaAsignacion[]) => {
    setMateriaPrimaAsignaciones([...materiaPrimaAsignaciones, ...asignaciones]);
  };

  const actualizarMateriaPrima = (id: string, asignacionActualizada: MateriaPrimaAsignacion) => {
    setMateriaPrimaAsignaciones(materiaPrimaAsignaciones.map(mp => mp.id === id ? asignacionActualizada : mp));
  };

  const eliminarMateriaPrima = (id: string) => {
    setMateriaPrimaAsignaciones(materiaPrimaAsignaciones.filter(mp => mp.id !== id));
  };

  // Funciones para Trabajadores
  const agregarTrabajador = (trabajador: TrabajadorPlanilla) => {
    setTrabajadores([...trabajadores, trabajador]);
  };

  const actualizarTrabajador = (id: string, trabajadorActualizado: TrabajadorPlanilla) => {
    setTrabajadores(trabajadores.map(t => t.id === id ? trabajadorActualizado : t));
  };

  const eliminarTrabajador = (id: string) => {
    setTrabajadores(trabajadores.filter(t => t.id !== id));
  };

  // Funciones para Gastos Indirectos
  const agregarGasto = (gasto: GastoIndirecto) => {
    setGastosIndirectos([...gastosIndirectos, gasto]);
  };

  const actualizarGasto = (id: string, gastoActualizado: GastoIndirecto) => {
    setGastosIndirectos(gastosIndirectos.map(g => g.id === id ? gastoActualizado : g));
  };

  const eliminarGasto = (id: string) => {
    setGastosIndirectos(gastosIndirectos.filter(g => g.id !== id));
  };

  // Funciones para Gastos Operativos
  const agregarGastoOperativo = (gasto: GastoOperativo) => {
    setGastosOperativos([...gastosOperativos, gasto]);
  };

  const actualizarGastoOperativo = (gasto: GastoOperativo) => {
    setGastosOperativos(gastosOperativos.map(g => g.id === gasto.id ? gasto : g));
  };

  const eliminarGastoOperativo = (id: string) => {
    setGastosOperativos(gastosOperativos.filter(g => g.id !== id));
  };

  // Funciones para Productos
  const agregarProducto = (producto: Producto) => {
    setProductos([...productos, producto]);
  };

  const actualizarProducto = (id: string, productoActualizado: Producto) => {
    setProductos(productos.map(p => p.id === id ? productoActualizado : p));
  };

  const eliminarProducto = (id: string) => {
    setProductos(productos.filter(p => p.id !== id));
  };

  const value = {
    ordenes,
    setOrdenes,
    agregarOrden,
    actualizarOrden,
    eliminarOrden,
    materiaPrimaAsignaciones,
    setMateriaPrimaAsignaciones,
    agregarMateriaPrima,
    agregarMateriaPrimaMultiple,
    actualizarMateriaPrima,
    eliminarMateriaPrima,
    trabajadores,
    setTrabajadores,
    agregarTrabajador,
    actualizarTrabajador,
    eliminarTrabajador,
    gastosIndirectos,
    setGastosIndirectos,
    agregarGasto,
    actualizarGasto,
    eliminarGasto,
    gastosOperativos,
    setGastosOperativos,
    agregarGastoOperativo,
    actualizarGastoOperativo,
    eliminarGastoOperativo,
    productos,
    setProductos,
    agregarProducto,
    actualizarProducto,
    eliminarProducto,
    unidadesVendidasEGP,
    setUnidadesVendidasEGP,
    precioVentaUnitarioEGP,
    setPrecioVentaUnitarioEGP,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

// ===== HOOK =====
export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}