import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Factory, Lock, Mail } from 'lucide-react';
import { toast } from 'sonner';

const DEMO_EMAIL = 'demo@print3d.com.pe';
const DEMO_PASSWORD = 'demo123';

interface LoginProps {
  onLogin: () => void;
}

export function Login({ onLogin }: LoginProps) {
  const [formData, setFormData] = useState({
    email: DEMO_EMAIL,
    password: DEMO_PASSWORD,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validar credenciales específicas
    if (formData.email === DEMO_EMAIL && formData.password === DEMO_PASSWORD) {
      toast.success('¡Bienvenido al Sistema de Costos y Presupuesto!');
      onLogin();
    } else {
      toast.error('Credenciales incorrectas. Verifica tu usuario y contraseña.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1A73E8] to-[#4285F4] flex items-center justify-center p-4">
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        {/* Panel izquierdo - Información */}
        <div className="text-white space-y-6 hidden lg:block">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-14 h-14 bg-white rounded-lg flex items-center justify-center">
              <Factory className="w-8 h-8 text-[#1A73E8]" />
            </div>
            <div>
              <h1 className="text-white">Sistema de Costos y Presupuesto</h1>
              <p className="text-[#E8F0FE] opacity-90">Fabricación de Impresoras 3D</p>
            </div>
          </div>
          
          <div className="space-y-4">
            <h2 className="text-white">Gestión Integral de Costos de Producción</h2>
            <p className="text-[#E8F0FE] opacity-90 text-lg">
              Controla y optimiza todos los aspectos de la producción de impresoras 3D con nuestro sistema ERP especializado.
            </p>
          </div>

          <div className="space-y-4 pt-6">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <h3 className="text-white text-lg">Control de Productos y Órdenes</h3>
                <p className="text-[#E8F0FE] opacity-80">Gestiona tus productos y órdenes de producción</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <h3 className="text-white text-lg">Reportes Financieros Completos</h3>
                <p className="text-[#E8F0FE] opacity-80">EGP, Balance General y más</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <h3 className="text-white text-lg">Costos Detallados</h3>
                <p className="text-[#E8F0FE] opacity-80">Materia prima, mano de obra y GIF</p>
              </div>
            </div>
          </div>
        </div>

        {/* Panel derecho - Formulario */}
        <Card className="rounded-xl border-0 shadow-2xl">
          <CardHeader className="text-center pb-6">
            <div className="flex justify-center mb-4 lg:hidden">
              <div className="w-14 h-14 bg-[#E8F0FE] rounded-lg flex items-center justify-center">
                <Factory className="w-8 h-8 text-[#1A73E8]" />
              </div>
            </div>
            <CardTitle className="text-[#333333]">
              Iniciar Sesión
            </CardTitle>
            <p className="text-sm text-[#333333] opacity-70 mt-2">
              Ingresa tus credenciales para acceder al sistema
            </p>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm text-[#333333]">
                  Correo Electrónico
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#333333] opacity-40" />
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="h-12 pl-10 rounded-lg border-gray-200"
                    placeholder="usuario@print3d.com.pe"
                    required
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm text-[#333333]">
                  Contraseña
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#333333] opacity-40" />
                  <Input
                    id="password"
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="h-12 pl-10 rounded-lg border-gray-200"
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>
              
              <Button 
                type="submit" 
                className="w-full h-12 rounded-lg"
                style={{ backgroundColor: '#1A73E8' }}
              >
                Iniciar Sesión
              </Button>
            </form>

            <div className="mt-4 rounded-lg bg-[#E8F0FE] p-3 text-center text-xs text-[#1A73E8]">
              Acceso demo: <strong>{DEMO_EMAIL}</strong> / <strong>{DEMO_PASSWORD}</strong>
            </div>

            <div className="mt-6 text-center text-xs text-[#333333] opacity-60">
              Sistema de Costos y Presupuesto - Print3D &copy; 2026
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}