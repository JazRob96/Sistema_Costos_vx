import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Package, Users, Cog, TrendingUp } from 'lucide-react';
import { useData } from '../contexts/DataContext';

export function Reportes() {
  const { ordenes, materiaPrimaAsignaciones, trabajadores, gastosIndirectos } = useData();
  
  const [periodoSeleccionado, setPeriodoSeleccionado] = useState('');

  // Generar opciones de periodos únicos
  const periodosDisponibles = useMemo(() => {
    return [...new Set(ordenes.map(o => o.periodo))].sort();
  }, [ordenes]);

  // Calcular datos del periodo seleccionado
  const datosDelPeriodo = useMemo(() => {
    if (!periodoSeleccionado) return null;

    // Materia Prima
    const mpDelPeriodo = materiaPrimaAsignaciones.filter(mp => mp.periodo === periodoSeleccionado);
    const totalMP = mpDelPeriodo.reduce((sum, mp) => sum + mp.costoTotal, 0);

    // Mano de Obra
    const modDelPeriodo = trabajadores.filter(t => t.periodo === periodoSeleccionado);
    const totalMOD = modDelPeriodo.reduce((sum, t) => sum + t.sueldoMensual, 0);

    // GIF
    const gifDelPeriodo = gastosIndirectos.filter(g => g.periodo === periodoSeleccionado);
    const totalGIF = gifDelPeriodo.reduce((sum, g) => sum + g.monto, 0);

    const costoTotal = totalMP + totalMOD + totalGIF;

    return {
      totalMP,
      totalMOD,
      totalGIF,
      costoTotal,
    };
  }, [periodoSeleccionado, materiaPrimaAsignaciones, trabajadores, gastosIndirectos]);

  const getPeriodoString = (periodo: string) => {
    if (!periodo) return '';
    const [year, month] = periodo.split('-');
    const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
                   'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    return `${meses[parseInt(month) - 1]} ${year}`;
  };

  // Datos para gráfico de barras por OP
  const dataBarras = useMemo(() => {
    if (!periodoSeleccionado) return [];
    
    const ordenesDelPeriodo = ordenes.filter(o => o.periodo === periodoSeleccionado);
    
    return ordenesDelPeriodo.map(orden => {
      const mpOP = materiaPrimaAsignaciones
        .filter(mp => mp.numeroOP === orden.numeroOP)
        .reduce((sum, mp) => sum + mp.costoTotal, 0);
      
      const trabajadoresPeriodo = trabajadores.filter(t => t.periodo === periodoSeleccionado);
      const totalPlanilla = trabajadoresPeriodo.reduce((sum, t) => sum + t.sueldoMensual, 0);
      const totalUnidadesPeriodo = ordenesDelPeriodo.reduce((sum, o) => sum + o.cantidad, 0);
      const modOP = totalUnidadesPeriodo > 0 ? (totalPlanilla / totalUnidadesPeriodo) * orden.cantidad : 0;
      
      const gifPeriodo = gastosIndirectos.filter(g => g.periodo === periodoSeleccionado);
      const totalGIF = gifPeriodo.reduce((sum, g) => sum + g.monto, 0);
      const gifOP = totalUnidadesPeriodo > 0 ? (totalGIF / totalUnidadesPeriodo) * orden.cantidad : 0;
      
      return {
        op: orden.numeroOP,
        materiaPrima: mpOP,
        manoObra: modOP,
        cif: gifOP,
      };
    });
  }, [periodoSeleccionado, ordenes, materiaPrimaAsignaciones, trabajadores, gastosIndirectos]);

  // Datos para gráfico circular
  const dataPie = useMemo(() => {
    if (!datosDelPeriodo) return [];
    
    return [
      { name: 'Materia Prima', value: datosDelPeriodo.totalMP, color: '#1A73E8' },
      { name: 'Mano de Obra', value: datosDelPeriodo.totalMOD, color: '#4285F4' },
      { name: 'CIF', value: datosDelPeriodo.totalGIF, color: '#8AB4F8' },
    ].filter(item => item.value > 0);
  }, [datosDelPeriodo]);

  const stats = useMemo(() => {
    if (!datosDelPeriodo) return [];
    
    return [
      { title: 'Total Materia Prima', value: `$ ${datosDelPeriodo.totalMP.toFixed(2)}`, icon: Package, color: '#1A73E8' },
      { title: 'Total Mano de Obra', value: `$ ${datosDelPeriodo.totalMOD.toFixed(2)}`, icon: Users, color: '#1A73E8' },
      { title: 'Total CIF', value: `$ ${datosDelPeriodo.totalGIF.toFixed(2)}`, icon: Cog, color: '#1A73E8' },
      { title: 'Costo Total Producción', value: `$ ${datosDelPeriodo.costoTotal.toFixed(2)}`, icon: TrendingUp, color: '#1A73E8' },
    ];
  }, [datosDelPeriodo]);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-[#333333] mb-2">Reportes</h1>
        <p className="text-[#333333] opacity-70">Análisis y resumen de costos de producción</p>
      </div>

      {/* Filtro de periodo */}
      <Card className="rounded-xl border-gray-200 mb-6">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="block text-sm text-[#333333] opacity-70">
                Seleccionar Periodo
              </label>
              <Select value={periodoSeleccionado} onValueChange={setPeriodoSeleccionado}>
                <SelectTrigger className="h-10 rounded-lg">
                  <SelectValue placeholder="Seleccionar periodo" />
                </SelectTrigger>
                <SelectContent>
                  {periodosDisponibles.length === 0 ? (
                    <SelectItem value="no-data" disabled>No hay periodos disponibles</SelectItem>
                  ) : (
                    periodosDisponibles.map((periodo) => (
                      <SelectItem key={periodo} value={periodo}>
                        {getPeriodoString(periodo)}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {periodoSeleccionado && datosDelPeriodo ? (
        <>
          {/* Estadísticas */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <Card key={index} className="rounded-xl border-gray-200">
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
                    <div className="text-[#333333]">{stat.value}</div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Gráficos */}
          {dataBarras.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <Card className="rounded-xl border-gray-200">
                <CardHeader>
                  <CardTitle className="text-[#333333]">
                    Costos por Orden de Producción
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={dataBarras}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F7F7F7" />
                      <XAxis dataKey="op" stroke="#333333" />
                      <YAxis stroke="#333333" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'white', 
                          border: '1px solid #E8F0FE',
                          borderRadius: '8px'
                        }}
                      />
                      <Legend />
                      <Bar dataKey="materiaPrima" fill="#1A73E8" name="Materia Prima" radius={[8, 8, 0, 0]} />
                      <Bar dataKey="manoObra" fill="#4285F4" name="Mano de Obra" radius={[8, 8, 0, 0]} />
                      <Bar dataKey="cif" fill="#8AB4F8" name="CIF" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {dataPie.length > 0 && (
                <Card className="rounded-xl border-gray-200">
                  <CardHeader>
                    <CardTitle className="text-[#333333]">Distribución de Costos</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={dataPie}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                          outerRadius={100}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {dataPie.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'white', 
                            border: '1px solid #E8F0FE',
                            borderRadius: '8px'
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Tabla de costos por OP */}
          {dataBarras.length > 0 && (
            <Card className="rounded-xl border-gray-200">
              <CardHeader>
                <CardTitle className="text-[#333333]">Detalle de Costos por Orden</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 text-sm text-[#333333] opacity-70">
                          Orden de Producción
                        </th>
                        <th className="text-right py-3 px-4 text-sm text-[#333333] opacity-70">Materia Prima</th>
                        <th className="text-right py-3 px-4 text-sm text-[#333333] opacity-70">Mano de Obra</th>
                        <th className="text-right py-3 px-4 text-sm text-[#333333] opacity-70">CIF</th>
                        <th className="text-right py-3 px-4 text-sm text-[#333333] opacity-70">Costo Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dataBarras.map((item, index) => (
                        <tr key={index} className="border-b border-gray-100">
                          <td className="py-3 px-4 text-sm text-[#333333]">{item.op}</td>
                          <td className="py-3 px-4 text-sm text-[#333333] text-right">
                            $ {item.materiaPrima.toFixed(2)}
                          </td>
                          <td className="py-3 px-4 text-sm text-[#333333] text-right">
                            $ {item.manoObra.toFixed(2)}
                          </td>
                          <td className="py-3 px-4 text-sm text-[#333333] text-right">
                            $ {item.cif.toFixed(2)}
                          </td>
                          <td className="py-3 px-4 text-sm text-[#333333] text-right">
                            $ {(item.materiaPrima + item.manoObra + item.cif).toFixed(2)}
                          </td>
                        </tr>
                      ))}
                      <tr className="border-t-2 border-gray-300 bg-[#E8F0FE]">
                        <td className="py-3 px-4 text-sm text-[#333333]"><strong>Total</strong></td>
                        <td className="py-3 px-4 text-sm text-[#333333] text-right">
                          <strong>$ {datosDelPeriodo.totalMP.toFixed(2)}</strong>
                        </td>
                        <td className="py-3 px-4 text-sm text-[#333333] text-right">
                          <strong>$ {datosDelPeriodo.totalMOD.toFixed(2)}</strong>
                        </td>
                        <td className="py-3 px-4 text-sm text-[#333333] text-right">
                          <strong>$ {datosDelPeriodo.totalGIF.toFixed(2)}</strong>
                        </td>
                        <td className="py-3 px-4 text-sm text-[#333333] text-right">
                          <strong>$ {datosDelPeriodo.costoTotal.toFixed(2)}</strong>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      ) : (
        <Card className="rounded-xl border-gray-200">
          <CardContent className="p-12 text-center">
            <div 
              className="w-16 h-16 rounded-lg flex items-center justify-center mx-auto mb-4"
              style={{ backgroundColor: '#E8F0FE' }}
            >
              <TrendingUp className="w-8 h-8" style={{ color: '#1A73E8' }} />
            </div>
            <h3 className="text-[#333333] mb-2">Sin datos disponibles</h3>
            <p className="text-[#333333] opacity-70 text-sm">
              {ordenes.length === 0
                ? 'No hay órdenes de producción registradas'
                : 'Selecciona un periodo para ver los reportes'}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}