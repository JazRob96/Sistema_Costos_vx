import { useState, useEffect } from 'react';
import { Toaster } from './components/ui/sonner';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { Productos } from './components/Productos';
import { OrdenProduccion } from './components/OrdenProduccion';
import { MateriaPrima } from './components/MateriaPrima';
import { ManoObra } from './components/ManoObra';
import { GastosIndirectos } from './components/GastosIndirectos';
import { Gastos } from './components/Gastos';
import { VisualizacionOP } from './components/VisualizacionOP';
import { EstructuraCostos } from './components/EstructuraCostos';
import { EstadoGanancias } from './components/EstadoGanancias';
import { BalanceGeneral } from './components/BalanceGeneral';
import { Reportes } from './components/Reportes';
import { Login } from './components/Login';
import { DataProvider } from './contexts/DataContext';

export type Screen = 
  | 'dashboard' 
  | 'productos'
  | 'orden-produccion' 
  | 'materia-prima' 
  | 'mano-obra' 
  | 'gif' 
  | 'gastos'
  | 'visualizacion-op'
  | 'estructura-costos'
  | 'estado-ganancias'
  | 'balance-general'
  | 'reportes';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      return sessionStorage.getItem('sistema-costos:sesion') === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      if (isAuthenticated) sessionStorage.setItem('sistema-costos:sesion', '1');
      else sessionStorage.removeItem('sistema-costos:sesion');
    } catch {
      // ignorar
    }
  }, [isAuthenticated]);
  const [activeScreen, setActiveScreen] = useState<Screen>('dashboard');

  const renderScreen = () => {
    switch (activeScreen) {
      case 'dashboard':
        return <Dashboard onNavigate={setActiveScreen} />;
      case 'productos':
        return <Productos />;
      case 'orden-produccion':
        return <OrdenProduccion />;
      case 'materia-prima':
        return <MateriaPrima />;
      case 'mano-obra':
        return <ManoObra />;
      case 'gif':
        return <GastosIndirectos />;
      case 'gastos':
        return <Gastos />;
      case 'visualizacion-op':
        return <VisualizacionOP />;
      case 'estructura-costos':
        return <EstructuraCostos />;
      case 'estado-ganancias':
        return <EstadoGanancias />;
      case 'balance-general':
        return <BalanceGeneral />;
      case 'reportes':
        return <Reportes />;
      default:
        return <Dashboard onNavigate={setActiveScreen} />;
    }
  };

  if (!isAuthenticated) {
    return (
      <>
        <Login onLogin={() => setIsAuthenticated(true)} />
        <Toaster position="top-right" />
      </>
    );
  }

  return (
    <DataProvider>
      <div className="flex h-screen bg-[#F7F7F7]">
        <Sidebar activeScreen={activeScreen} onNavigate={setActiveScreen} onLogout={() => setIsAuthenticated(false)} />
        <main className="flex-1 overflow-auto">
          {renderScreen()}
        </main>
      </div>
      <Toaster position="top-right" />
    </DataProvider>
  );
}