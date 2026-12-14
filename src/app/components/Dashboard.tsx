import { ClipboardList, FileText, TrendingUp, Package, Box, BarChart3, Scale, Eye } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import type { Screen } from '../App';
import { useData } from '../contexts/DataContext';

interface DashboardProps {
  onNavigate: (screen: Screen) => void;
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const { ordenes, productos, materiaPrimaAsignaciones, trabajadores, gastosIndirectos } = useData();

  // Calcular totales
  const totalMateriaPrima = materiaPrimaAsignaciones.reduce((sum, mp) => sum + mp.costoTotal, 0);
  const totalManoObra = trabajadores.reduce((sum, t) => sum + t.sueldoMensual, 0);
  const totalGIF = gastosIndirectos.reduce((sum, g) => sum + g.monto, 0);
  const costoProduccionTotal = totalMateriaPrima + totalManoObra + totalGIF;

  const stats = [
    { 
      title: 'Total de Órdenes', 
      value: ordenes.length.toString(), 
      subtitle: 'Órdenes de producción',
      icon: ClipboardList,
      color: '#1A73E8',
      screen: 'orden-produccion' as Screen
    },
    { 
      title: 'Productos', 
      value: productos.length.toString(), 
      subtitle: 'Productos registrados',
      icon: Box,
      color: '#1A73E8',
      screen: 'productos' as Screen
    },
    { 
      title: 'Costo Producción', 
      value: `$${costoProduccionTotal.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 
      subtitle: 'Total acumulado',
      icon: TrendingUp,
      color: '#1A73E8',
      screen: 'resumen-costos' as Screen
    },
    { 
      title: 'Gastos Indirectos', 
      value: `$${totalGIF.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 
      subtitle: 'GIF acumulados',
      icon: BarChart3,
      color: '#1A73E8',
      screen: 'gif' as Screen
    },
  ];

  const quickActions = [
    {
      title: 'Gestión de Productos',
      description: 'Administra productos y hojas de materia prima',
      icon: Box,
      screen: 'productos' as Screen,
      color: '#1A73E8'
    },
    {
      title: 'Nueva Orden de Producción',
      description: 'Crea una nueva orden de producción',
      icon: ClipboardList,
      screen: 'orden-produccion' as Screen,
      color: '#1A73E8'
    },
    {
      title: 'Visualizar OP',
      description: 'Ver detalle de costos por orden',
      icon: Eye,
      screen: 'visualizacion-op' as Screen,
      color: '#1A73E8'
    },
    {
      title: 'Estado de Ganancias',
      description: 'Consultar el EGP del mes',
      icon: TrendingUp,
      screen: 'estado-ganancias' as Screen,
      color: '#1A73E8'
    },
    {
      title: 'Balance General',
      description: 'Ver balance general actualizado',
      icon: Scale,
      screen: 'balance-general' as Screen,
      color: '#1A73E8'
    },
    {
      title: 'Reportes',
      description: 'Análisis con gráficos y reportes',
      icon: FileText,
      screen: 'reportes' as Screen,
      color: '#1A73E8'
    },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-[#333333] mb-2">Dashboard</h1>
        <p className="text-[#333333] opacity-70">Sistema de Costos y Presupuesto - Fabricación de Impresoras 3D</p>
      </div>

      {/* Estadísticas principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card 
              key={index} 
              className="rounded-xl border-gray-200 cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => onNavigate(stat.screen)}
            >
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm text-[#333333] opacity-70">
                  {stat.title}
                </CardTitle>
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: '#E8F0FE' }}
                >
                  <Icon className="w-5 h-5" style={{ color: stat.color }} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-[#333333] mb-1">{stat.value}</div>
                <p className="text-xs text-[#333333] opacity-60">{stat.subtitle}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Acciones rápidas */}
      <div className="mb-8">
        <h2 className="text-[#333333] mb-4">Acciones Rápidas</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <Card 
                key={index}
                className="rounded-xl border-gray-200 cursor-pointer hover:shadow-lg transition-shadow"
              >
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div 
                      className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: '#E8F0FE' }}
                    >
                      <Icon className="w-6 h-6" style={{ color: action.color }} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-[#333333] mb-1">{action.title}</h3>
                      <p className="text-sm text-[#333333] opacity-70 mb-3">
                        {action.description}
                      </p>
                      <Button
                        onClick={() => onNavigate(action.screen)}
                        className="h-10 rounded-lg"
                        style={{ backgroundColor: '#1A73E8' }}
                      >
                        Ir al módulo
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Información del sistema */}
      <Card className="rounded-xl border-gray-200">
        <CardHeader className="bg-[#E8F0FE] border-b border-gray-200">
          <CardTitle className="text-[#1A73E8]">Información del Sistema</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-[#333333] mb-3">Módulos Disponibles</h3>
              <ul className="space-y-2 text-sm text-[#333333] opacity-70">
                <li>✓ Gestión de Productos y Hojas de Materia Prima</li>
                <li>✓ Órdenes de Producción por Periodo</li>
                <li>✓ Cálculo Automático de Materia Prima</li>
                <li>✓ Mano de Obra Directa con Prorrateo</li>
                <li>✓ Gastos Indirectos de Fabricación (GIF)</li>
                <li>✓ Gastos Administrativos, Ventas y Financieros</li>
              </ul>
            </div>
            <div>
              <h3 className="text-[#333333] mb-3">Reportes Financieros</h3>
              <ul className="space-y-2 text-sm text-[#333333] opacity-70">
                <li>✓ Visualización Detallada de Órdenes</li>
                <li>✓ Resumen de Estructura de Costos</li>
                <li>✓ Estado de Ganancias y Pérdidas (EGP)</li>
                <li>✓ Balance General con Utilidad Retenida</li>
                <li>✓ Reportes con Gráficos Interactivos</li>
                <li>✓ Análisis de Costos por Periodo</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}