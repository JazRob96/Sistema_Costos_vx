import { 
  ClipboardList, 
  Package, 
  Users, 
  Cog, 
  DollarSign, 
  FileText, 
  LogOut,
  Box,
  Eye,
  BarChart3,
  TrendingUp,
  Scale,
  LayoutDashboard,
  RotateCcw
} from 'lucide-react';
import { restablecerDatosDemo } from '../contexts/DataContext';
import type { Screen } from '../App';

interface SidebarProps {
  activeScreen: Screen;
  onNavigate: (screen: Screen) => void;
  onLogout: () => void;
}

export function Sidebar({ activeScreen, onNavigate, onLogout }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard' as Screen, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'productos' as Screen, label: 'Productos', icon: Box },
    { id: 'orden-produccion' as Screen, label: 'Orden de Producción', icon: ClipboardList },
    { id: 'materia-prima' as Screen, label: 'Materia Prima', icon: Package },
    { id: 'mano-obra' as Screen, label: 'Mano de Obra', icon: Users },
    { id: 'gif' as Screen, label: 'GIF', icon: Cog },
    { id: 'gastos' as Screen, label: 'Gastos', icon: DollarSign },
    { id: 'visualizacion-op' as Screen, label: 'Visualización OP', icon: Eye },
    { id: 'estructura-costos' as Screen, label: 'Estructura de Costos', icon: BarChart3 },
    { id: 'estado-ganancias' as Screen, label: 'EGP', icon: TrendingUp },
    { id: 'balance-general' as Screen, label: 'Balance General', icon: Scale },
    { id: 'reportes' as Screen, label: 'Reportes', icon: FileText },
  ];

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
      <div 
        className="p-6 border-b border-gray-200 cursor-pointer"
        onClick={() => onNavigate('dashboard')}
      >
        <h1 className="text-[#1A73E8]">Sistema de Costos</h1>
        <p className="text-sm text-[#333333] opacity-70 mt-1">Print3D - Impresoras 3D</p>
      </div>
      
      <nav className="flex-1 p-4 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeScreen === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-2 transition-all ${
                isActive 
                  ? 'bg-[#E8F0FE] text-[#1A73E8]' 
                  : 'text-[#333333] hover:bg-[#F7F7F7]'
              }`}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-200">
        <button
          onClick={() => {
            if (window.confirm('¿Restablecer los datos de ejemplo? Se borrarán los cambios guardados en este navegador.')) {
              restablecerDatosDemo();
            }
          }}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-2 text-[#333333] hover:bg-[#F7F7F7] transition-all"
        >
          <RotateCcw className="w-5 h-5" />
          <span className="text-sm">Restablecer datos demo</span>
        </button>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-[#333333] hover:bg-[#F7F7F7] transition-all"
        >
          <LogOut className="w-5 h-5" />
          <span className="text-sm">Cerrar Sesión</span>
        </button>
      </div>
    </aside>
  );
}