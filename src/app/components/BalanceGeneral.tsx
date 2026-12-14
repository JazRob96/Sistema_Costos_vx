import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Edit2, Save, X, AlertTriangle, CheckCircle } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { useData } from '../contexts/DataContext';

export function BalanceGeneral() {
  const { ordenes, materiaPrimaAsignaciones, trabajadores, gastosIndirectos, gastosOperativos, 
          unidadesVendidasEGP, precioVentaUnitarioEGP } = useData();
  
  // Estados para valores editables del Balance (Noviembre 2025)
  const [caja, setCaja] = useState(3000);
  const [bancos, setBancos] = useState(144000);
  const [cuentasPorCobrar, setCuentasPorCobrar] = useState(16000);
  const [inventario, setInventario] = useState(20000);
  const [maquinaria, setMaquinaria] = useState(150000);
  const [equipos, setEquipos] = useState(90000);
  const [terreno, setTerreno] = useState(507000);
  const [edificios, setEdificios] = useState(1200000);
  const [pasivoCortoplazo, setPasivoCortoplazo] = useState(10000);
  const [pasivoLargoPlazo, setPasivoLargoPlazo] = useState(66332.1);
  const [capital, setCapital] = useState(2000000);

  // Estados temporales para edición
  const [editandoCaja, setEditandoCaja] = useState(false);
  const [editandoBancos, setEditandoBancos] = useState(false);
  const [editandoCuentasPorCobrar, setEditandoCuentasPorCobrar] = useState(false);
  const [editandoInventario, setEditandoInventario] = useState(false);
  const [editandoMaquinaria, setEditandoMaquinaria] = useState(false);
  const [editandoEquipos, setEditandoEquipos] = useState(false);
  const [editandoTerreno, setEditandoTerreno] = useState(false);
  const [editandoEdificios, setEditandoEdificios] = useState(false);
  const [editandoPasivoCortoplazo, setEditandoPasivoCortoplazo] = useState(false);
  const [editandoPasivoLargoPlazo, setEditandoPasivoLargoPlazo] = useState(false);
  const [editandoCapital, setEditandoCapital] = useState(false);
  const [editandoUtilidadRetenida, setEditandoUtilidadRetenida] = useState(false);

  const [tempCaja, setTempCaja] = useState(caja);
  const [tempBancos, setTempBancos] = useState(bancos);
  const [tempCuentasPorCobrar, setTempCuentasPorCobrar] = useState(cuentasPorCobrar);
  const [tempInventario, setTempInventario] = useState(inventario);
  const [tempMaquinaria, setTempMaquinaria] = useState(maquinaria);
  const [tempEquipos, setTempEquipos] = useState(equipos);
  const [tempTerreno, setTempTerreno] = useState(terreno);
  const [tempEdificios, setTempEdificios] = useState(edificios);
  const [tempPasivoCortoplazo, setTempPasivoCortoplazo] = useState(pasivoCortoplazo);
  const [tempPasivoLargoPlazo, setTempPasivoLargoPlazo] = useState(pasivoLargoPlazo);
  const [tempCapital, setTempCapital] = useState(capital);

  // Utilidad Retenida Manual (permite override del valor calculado del EGP)
  const [utilidadRetenidaManual, setUtilidadRetenidaManual] = useState<number | null>(null);
  const [tempUtilidadRetenida, setTempUtilidadRetenida] = useState(0);

  // Calcular Utilidad Retenida del EGP para Noviembre 2025
  const periodoNoviembre = '2025-11';

  const utilidadRetenidaEGP = useMemo(() => {
    // Calcular costos del periodo
    const ordenesDelPeriodo = ordenes.filter(o => o.periodo === periodoNoviembre);
    const unidadesProducidas = ordenesDelPeriodo.reduce((sum, o) => sum + o.cantidad, 0);

    const mpDelPeriodo = materiaPrimaAsignaciones.filter(mp => mp.periodo === periodoNoviembre);
    const costoMP = mpDelPeriodo.reduce((sum, mp) => sum + mp.costoTotal, 0);

    const trabajadoresDelPeriodo = trabajadores.filter(t => t.periodo === periodoNoviembre);
    const costoMOD = trabajadoresDelPeriodo.reduce((sum, t) => sum + t.sueldoMensual, 0);

    const gifDelPeriodo = gastosIndirectos.filter(g => g.periodo === periodoNoviembre);
    const costoGIF = gifDelPeriodo.reduce((sum, g) => sum + g.monto, 0);

    const gastosDelPeriodo = gastosOperativos.filter(g => g.periodo === periodoNoviembre);
    const gastosAdministrativos = gastosDelPeriodo.filter(g => g.categoria === 'administrativo').reduce((sum, g) => sum + g.monto, 0);
    const gastosDistribucion = gastosDelPeriodo.filter(g => g.categoria === 'distribucion').reduce((sum, g) => sum + g.monto, 0);
    const gastosVentas = gastosDelPeriodo.filter(g => g.categoria === 'venta').reduce((sum, g) => sum + g.monto, 0);
    const gastosFinancieros = gastosDelPeriodo.filter(g => g.categoria === 'financiero').reduce((sum, g) => sum + g.monto, 0);

    // Valores por defecto del EGP (200 unidades vendidas a $800)
    const unidadesVendidas = unidadesVendidasEGP;
    const precioVentaUnitario = precioVentaUnitarioEGP;
    const ingreso = unidadesVendidas * precioVentaUnitario;
    const costoProduccion = costoMP + costoMOD + costoGIF;
    const utilidadBruta = ingreso - costoProduccion;
    const uaii = utilidadBruta - gastosAdministrativos - gastosDistribucion - gastosVentas;
    const uai = uaii - gastosFinancieros;
    const impuestoRenta = uai > 0 ? uai * 0.30 : 0;
    const participacion = uai > 0 ? uai * 0.10 : 0;
    const utilidadNeta = uai - impuestoRenta - participacion;
    const dividendos = utilidadNeta > 0 ? utilidadNeta * 0.01 : 0;
    const utilidadRetenida = utilidadNeta - dividendos;

    return utilidadRetenida;
  }, [ordenes, materiaPrimaAsignaciones, trabajadores, gastosIndirectos, gastosOperativos, unidadesVendidasEGP, precioVentaUnitarioEGP]);

  // Cálculos de totales
  const totalActivoCorriente = caja + bancos + cuentasPorCobrar + inventario;
  const totalActivoFijo = maquinaria + equipos + terreno + edificios;
  const totalActivos = totalActivoCorriente + totalActivoFijo;
  
  const totalPasivoCL = pasivoCortoplazo + pasivoLargoPlazo;
  const totalPatrimonio = capital + (utilidadRetenidaManual !== null ? utilidadRetenidaManual : utilidadRetenidaEGP);
  const totalPasivos = totalPasivoCL + totalPatrimonio;

  const desbalance = totalActivos - totalPasivos;
  const estaBalanceado = Math.abs(desbalance) < 0.01;

  // Funciones de edición
  const handleEditarCaja = () => {
    setTempCaja(caja);
    setEditandoCaja(true);
  };

  const handleGuardarCaja = () => {
    const valor = Math.max(0, tempCaja);
    setCaja(valor);
    setEditandoCaja(false);
    toast.success('Caja actualizada correctamente');
  };

  const handleCancelarCaja = () => {
    setTempCaja(caja);
    setEditandoCaja(false);
  };

  const handleEditarBancos = () => {
    setTempBancos(bancos);
    setEditandoBancos(true);
  };

  const handleGuardarBancos = () => {
    const valor = Math.max(0, tempBancos);
    setBancos(valor);
    setEditandoBancos(false);
    toast.success('Bancos actualizado correctamente');
  };

  const handleCancelarBancos = () => {
    setTempBancos(bancos);
    setEditandoBancos(false);
  };

  const handleEditarCuentasPorCobrar = () => {
    setTempCuentasPorCobrar(cuentasPorCobrar);
    setEditandoCuentasPorCobrar(true);
  };

  const handleGuardarCuentasPorCobrar = () => {
    const valor = Math.max(0, tempCuentasPorCobrar);
    setCuentasPorCobrar(valor);
    setEditandoCuentasPorCobrar(false);
    toast.success('Cuentas por Cobrar actualizado correctamente');
  };

  const handleCancelarCuentasPorCobrar = () => {
    setTempCuentasPorCobrar(cuentasPorCobrar);
    setEditandoCuentasPorCobrar(false);
  };

  const handleEditarInventario = () => {
    setTempInventario(inventario);
    setEditandoInventario(true);
  };

  const handleGuardarInventario = () => {
    const valor = Math.max(0, tempInventario);
    setInventario(valor);
    setEditandoInventario(false);
    toast.success('Inventario actualizado correctamente');
  };

  const handleCancelarInventario = () => {
    setTempInventario(inventario);
    setEditandoInventario(false);
  };

  const handleEditarMaquinaria = () => {
    setTempMaquinaria(maquinaria);
    setEditandoMaquinaria(true);
  };

  const handleGuardarMaquinaria = () => {
    const valor = Math.max(0, tempMaquinaria);
    setMaquinaria(valor);
    setEditandoMaquinaria(false);
    toast.success('Maquinaria actualizada correctamente');
  };

  const handleCancelarMaquinaria = () => {
    setTempMaquinaria(maquinaria);
    setEditandoMaquinaria(false);
  };

  const handleEditarEquipos = () => {
    setTempEquipos(equipos);
    setEditandoEquipos(true);
  };

  const handleGuardarEquipos = () => {
    const valor = Math.max(0, tempEquipos);
    setEquipos(valor);
    setEditandoEquipos(false);
    toast.success('Equipos actualizado correctamente');
  };

  const handleCancelarEquipos = () => {
    setTempEquipos(equipos);
    setEditandoEquipos(false);
  };

  const handleEditarTerreno = () => {
    setTempTerreno(terreno);
    setEditandoTerreno(true);
  };

  const handleGuardarTerreno = () => {
    const valor = Math.max(0, tempTerreno);
    setTerreno(valor);
    setEditandoTerreno(false);
    toast.success('Terreno actualizado correctamente');
  };

  const handleCancelarTerreno = () => {
    setTempTerreno(terreno);
    setEditandoTerreno(false);
  };

  const handleEditarEdificios = () => {
    setTempEdificios(edificios);
    setEditandoEdificios(true);
  };

  const handleGuardarEdificios = () => {
    const valor = Math.max(0, tempEdificios);
    setEdificios(valor);
    setEditandoEdificios(false);
    toast.success('Edificios actualizado correctamente');
  };

  const handleCancelarEdificios = () => {
    setTempEdificios(edificios);
    setEditandoEdificios(false);
  };

  const handleEditarPasivoCortoplazo = () => {
    setTempPasivoCortoplazo(pasivoCortoplazo);
    setEditandoPasivoCortoplazo(true);
  };

  const handleGuardarPasivoCortoplazo = () => {
    const valor = Math.max(0, tempPasivoCortoplazo);
    setPasivoCortoplazo(valor);
    setEditandoPasivoCortoplazo(false);
    toast.success('Pasivo a Corto Plazo actualizado correctamente');
  };

  const handleCancelarPasivoCortoplazo = () => {
    setTempPasivoCortoplazo(pasivoCortoplazo);
    setEditandoPasivoCortoplazo(false);
  };

  const handleEditarPasivoLargoPlazo = () => {
    setTempPasivoLargoPlazo(pasivoLargoPlazo);
    setEditandoPasivoLargoPlazo(true);
  };

  const handleGuardarPasivoLargoPlazo = () => {
    const valor = Math.max(0, tempPasivoLargoPlazo);
    setPasivoLargoPlazo(valor);
    setEditandoPasivoLargoPlazo(false);
    toast.success('Pasivo a Largo Plazo actualizado correctamente');
  };

  const handleCancelarPasivoLargoPlazo = () => {
    setTempPasivoLargoPlazo(pasivoLargoPlazo);
    setEditandoPasivoLargoPlazo(false);
  };

  const handleEditarCapital = () => {
    setTempCapital(capital);
    setEditandoCapital(true);
  };

  const handleGuardarCapital = () => {
    const valor = Math.max(0, tempCapital);
    setCapital(valor);
    setEditandoCapital(false);
    toast.success('Capital actualizado correctamente');
  };

  const handleCancelarCapital = () => {
    setTempCapital(capital);
    setEditandoCapital(false);
  };

  const handleEditarUtilidadRetenida = () => {
    setTempUtilidadRetenida(utilidadRetenidaManual || 0);
    setEditandoUtilidadRetenida(true);
  };

  const handleGuardarUtilidadRetenida = () => {
    const valor = Math.max(0, tempUtilidadRetenida);
    setUtilidadRetenidaManual(valor);
    setEditandoUtilidadRetenida(false);
    toast.success('Utilidad Retenida actualizada correctamente');
  };

  const handleCancelarUtilidadRetenida = () => {
    setTempUtilidadRetenida(utilidadRetenidaManual || 0);
    setEditandoUtilidadRetenida(false);
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-[#333333] mb-2">Balance General</h1>
        <p className="text-[#333333] opacity-70">Estado de Situación Financiera - Noviembre 2025</p>
      </div>

      {/* Balance General */}
      <Card className="rounded-xl border-gray-200">
        <CardHeader className="bg-[#1A73E8] text-white">
          <CardTitle className="text-white">BALANCE GENERAL ACTUAL</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* ACTIVOS */}
            <div>
              {/* Activo Corriente */}
              <div className="mb-6">
                <div className="bg-[#C5D9F1] p-3 rounded-lg mb-3">
                  <h3 className="text-[#333333]">ACTIVO CORRIENTE</h3>
                </div>
                <div className="space-y-2">
                  {/* Caja */}
                  <div className="flex items-center justify-between px-2">
                    <span className="text-sm text-[#333333]">Caja</span>
                    <div className="flex items-center gap-2">
                      {editandoCaja ? (
                        <>
                          <Input
                            type="number"
                            value={tempCaja}
                            onChange={(e) => setTempCaja(parseFloat(e.target.value) || 0)}
                            className="h-8 w-32 rounded-lg text-right text-sm"
                            min="0"
                          />
                          <Button
                            onClick={handleGuardarCaja}
                            className="h-8 px-2 rounded-lg bg-green-600 hover:bg-green-700"
                            size="sm"
                          >
                            <Save className="h-3 w-3" />
                          </Button>
                          <Button
                            onClick={handleCancelarCaja}
                            className="h-8 px-2 rounded-lg bg-gray-600 hover:bg-gray-700"
                            size="sm"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <span className="text-sm text-[#333333] w-32 text-right">
                            $ {caja.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                          <Button
                            onClick={handleEditarCaja}
                            className="h-8 px-2 rounded-lg bg-[#1A73E8] hover:bg-blue-600"
                            size="sm"
                          >
                            <Edit2 className="h-3 w-3" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Bancos */}
                  <div className="flex items-center justify-between px-2">
                    <span className="text-sm text-[#333333]">Bancos</span>
                    <div className="flex items-center gap-2">
                      {editandoBancos ? (
                        <>
                          <Input
                            type="number"
                            value={tempBancos}
                            onChange={(e) => setTempBancos(parseFloat(e.target.value) || 0)}
                            className="h-8 w-32 rounded-lg text-right text-sm"
                            min="0"
                          />
                          <Button
                            onClick={handleGuardarBancos}
                            className="h-8 px-2 rounded-lg bg-green-600 hover:bg-green-700"
                            size="sm"
                          >
                            <Save className="h-3 w-3" />
                          </Button>
                          <Button
                            onClick={handleCancelarBancos}
                            className="h-8 px-2 rounded-lg bg-gray-600 hover:bg-gray-700"
                            size="sm"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <span className="text-sm text-[#333333] w-32 text-right">
                            $ {bancos.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                          <Button
                            onClick={handleEditarBancos}
                            className="h-8 px-2 rounded-lg bg-[#1A73E8] hover:bg-blue-600"
                            size="sm"
                          >
                            <Edit2 className="h-3 w-3" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Cuentas por Cobrar */}
                  <div className="flex items-center justify-between px-2">
                    <span className="text-sm text-[#333333]">Cuentas por cobrar</span>
                    <div className="flex items-center gap-2">
                      {editandoCuentasPorCobrar ? (
                        <>
                          <Input
                            type="number"
                            value={tempCuentasPorCobrar}
                            onChange={(e) => setTempCuentasPorCobrar(parseFloat(e.target.value) || 0)}
                            className="h-8 w-32 rounded-lg text-right text-sm"
                            min="0"
                          />
                          <Button
                            onClick={handleGuardarCuentasPorCobrar}
                            className="h-8 px-2 rounded-lg bg-green-600 hover:bg-green-700"
                            size="sm"
                          >
                            <Save className="h-3 w-3" />
                          </Button>
                          <Button
                            onClick={handleCancelarCuentasPorCobrar}
                            className="h-8 px-2 rounded-lg bg-gray-600 hover:bg-gray-700"
                            size="sm"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <span className="text-sm text-[#333333] w-32 text-right">
                            $ {cuentasPorCobrar.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                          <Button
                            onClick={handleEditarCuentasPorCobrar}
                            className="h-8 px-2 rounded-lg bg-[#1A73E8] hover:bg-blue-600"
                            size="sm"
                          >
                            <Edit2 className="h-3 w-3" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Inventario */}
                  <div className="flex items-center justify-between px-2">
                    <span className="text-sm text-[#333333]">Inventario</span>
                    <div className="flex items-center gap-2">
                      {editandoInventario ? (
                        <>
                          <Input
                            type="number"
                            value={tempInventario}
                            onChange={(e) => setTempInventario(parseFloat(e.target.value) || 0)}
                            className="h-8 w-32 rounded-lg text-right text-sm"
                            min="0"
                          />
                          <Button
                            onClick={handleGuardarInventario}
                            className="h-8 px-2 rounded-lg bg-green-600 hover:bg-green-700"
                            size="sm"
                          >
                            <Save className="h-3 w-3" />
                          </Button>
                          <Button
                            onClick={handleCancelarInventario}
                            className="h-8 px-2 rounded-lg bg-gray-600 hover:bg-gray-700"
                            size="sm"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <span className="text-sm text-[#333333] w-32 text-right">
                            $ {inventario.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                          <Button
                            onClick={handleEditarInventario}
                            className="h-8 px-2 rounded-lg bg-[#1A73E8] hover:bg-blue-600"
                            size="sm"
                          >
                            <Edit2 className="h-3 w-3" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 items-center px-2 pt-2 border-t-2 border-gray-300">
                    <span className="text-sm text-[#333333]"><em>TOTAL ACTIVO CORRIENTE</em></span>
                    <span className="text-right text-sm text-[#333333]">
                      <em>$ {totalActivoCorriente.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</em>
                    </span>
                  </div>
                </div>
              </div>

              {/* Activo Fijo */}
              <div className="mb-6">
                <div className="bg-[#C5D9F1] p-3 rounded-lg mb-3">
                  <h3 className="text-[#333333]">ACTIVO FIJO</h3>
                </div>
                <div className="space-y-2">
                  {/* Maquinaria */}
                  <div className="flex items-center justify-between px-2">
                    <span className="text-sm text-[#333333]">Maquinaria</span>
                    <div className="flex items-center gap-2">
                      {editandoMaquinaria ? (
                        <>
                          <Input
                            type="number"
                            value={tempMaquinaria}
                            onChange={(e) => setTempMaquinaria(parseFloat(e.target.value) || 0)}
                            className="h-8 w-32 rounded-lg text-right text-sm"
                            min="0"
                          />
                          <Button
                            onClick={handleGuardarMaquinaria}
                            className="h-8 px-2 rounded-lg bg-green-600 hover:bg-green-700"
                            size="sm"
                          >
                            <Save className="h-3 w-3" />
                          </Button>
                          <Button
                            onClick={handleCancelarMaquinaria}
                            className="h-8 px-2 rounded-lg bg-gray-600 hover:bg-gray-700"
                            size="sm"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <span className="text-sm text-[#333333] w-32 text-right">
                            $ {maquinaria.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                          <Button
                            onClick={handleEditarMaquinaria}
                            className="h-8 px-2 rounded-lg bg-[#1A73E8] hover:bg-blue-600"
                            size="sm"
                          >
                            <Edit2 className="h-3 w-3" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Equipos */}
                  <div className="flex items-center justify-between px-2">
                    <span className="text-sm text-[#333333]">Equipos</span>
                    <div className="flex items-center gap-2">
                      {editandoEquipos ? (
                        <>
                          <Input
                            type="number"
                            value={tempEquipos}
                            onChange={(e) => setTempEquipos(parseFloat(e.target.value) || 0)}
                            className="h-8 w-32 rounded-lg text-right text-sm"
                            min="0"
                          />
                          <Button
                            onClick={handleGuardarEquipos}
                            className="h-8 px-2 rounded-lg bg-green-600 hover:bg-green-700"
                            size="sm"
                          >
                            <Save className="h-3 w-3" />
                          </Button>
                          <Button
                            onClick={handleCancelarEquipos}
                            className="h-8 px-2 rounded-lg bg-gray-600 hover:bg-gray-700"
                            size="sm"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <span className="text-sm text-[#333333] w-32 text-right">
                            $ {equipos.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                          <Button
                            onClick={handleEditarEquipos}
                            className="h-8 px-2 rounded-lg bg-[#1A73E8] hover:bg-blue-600"
                            size="sm"
                          >
                            <Edit2 className="h-3 w-3" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Terreno */}
                  <div className="flex items-center justify-between px-2">
                    <span className="text-sm text-[#333333]">Terreno</span>
                    <div className="flex items-center gap-2">
                      {editandoTerreno ? (
                        <>
                          <Input
                            type="number"
                            value={tempTerreno}
                            onChange={(e) => setTempTerreno(parseFloat(e.target.value) || 0)}
                            className="h-8 w-32 rounded-lg text-right text-sm"
                            min="0"
                          />
                          <Button
                            onClick={handleGuardarTerreno}
                            className="h-8 px-2 rounded-lg bg-green-600 hover:bg-green-700"
                            size="sm"
                          >
                            <Save className="h-3 w-3" />
                          </Button>
                          <Button
                            onClick={handleCancelarTerreno}
                            className="h-8 px-2 rounded-lg bg-gray-600 hover:bg-gray-700"
                            size="sm"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <span className="text-sm text-[#333333] w-32 text-right">
                            $ {terreno.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                          <Button
                            onClick={handleEditarTerreno}
                            className="h-8 px-2 rounded-lg bg-[#1A73E8] hover:bg-blue-600"
                            size="sm"
                          >
                            <Edit2 className="h-3 w-3" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Edificios */}
                  <div className="flex items-center justify-between px-2">
                    <span className="text-sm text-[#333333]">Edificios</span>
                    <div className="flex items-center gap-2">
                      {editandoEdificios ? (
                        <>
                          <Input
                            type="number"
                            value={tempEdificios}
                            onChange={(e) => setTempEdificios(parseFloat(e.target.value) || 0)}
                            className="h-8 w-32 rounded-lg text-right text-sm"
                            min="0"
                          />
                          <Button
                            onClick={handleGuardarEdificios}
                            className="h-8 px-2 rounded-lg bg-green-600 hover:bg-green-700"
                            size="sm"
                          >
                            <Save className="h-3 w-3" />
                          </Button>
                          <Button
                            onClick={handleCancelarEdificios}
                            className="h-8 px-2 rounded-lg bg-gray-600 hover:bg-gray-700"
                            size="sm"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <span className="text-sm text-[#333333] w-32 text-right">
                            $ {edificios.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                          <Button
                            onClick={handleEditarEdificios}
                            className="h-8 px-2 rounded-lg bg-[#1A73E8] hover:bg-blue-600"
                            size="sm"
                          >
                            <Edit2 className="h-3 w-3" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 items-center px-2 pt-2 border-t-2 border-gray-300">
                    <span className="text-sm text-[#333333]"><em>TOTAL ACTIVO FIJO</em></span>
                    <span className="text-right text-sm text-[#333333]">
                      <em>$ {totalActivoFijo.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</em>
                    </span>
                  </div>
                </div>
              </div>

              {/* Total Activos */}
              <div className="bg-[#1A73E8] p-4 rounded-lg">
                <div className="grid grid-cols-2 gap-2 items-center">
                  <span className="text-white"><strong>TOTAL ACTIVOS:</strong></span>
                  <span className="text-right text-white">
                    <strong>$ {totalActivos.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
                  </span>
                </div>
              </div>
            </div>

            {/* PASIVOS Y PATRIMONIO */}
            <div>
              {/* Pasivos C-L */}
              <div className="mb-6">
                <div className="bg-[#F2DCDB] p-3 rounded-lg mb-3">
                  <h3 className="text-[#333333]">PASIVOS C-L</h3>
                </div>
                <div className="space-y-2">
                  {/* Pasivo a Corto Plazo */}
                  <div className="flex items-center justify-between px-2">
                    <span className="text-sm text-[#333333]">Pasivo a corto plazo</span>
                    <div className="flex items-center gap-2">
                      {editandoPasivoCortoplazo ? (
                        <>
                          <Input
                            type="number"
                            value={tempPasivoCortoplazo}
                            onChange={(e) => setTempPasivoCortoplazo(parseFloat(e.target.value) || 0)}
                            className="h-8 w-32 rounded-lg text-right text-sm"
                            min="0"
                          />
                          <Button
                            onClick={handleGuardarPasivoCortoplazo}
                            className="h-8 px-2 rounded-lg bg-green-600 hover:bg-green-700"
                            size="sm"
                          >
                            <Save className="h-3 w-3" />
                          </Button>
                          <Button
                            onClick={handleCancelarPasivoCortoplazo}
                            className="h-8 px-2 rounded-lg bg-gray-600 hover:bg-gray-700"
                            size="sm"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <span className="text-sm text-[#333333] w-32 text-right">
                            $ {pasivoCortoplazo.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                          <Button
                            onClick={handleEditarPasivoCortoplazo}
                            className="h-8 px-2 rounded-lg bg-[#1A73E8] hover:bg-blue-600"
                            size="sm"
                          >
                            <Edit2 className="h-3 w-3" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Pasivo a Largo Plazo */}
                  <div className="flex items-center justify-between px-2">
                    <span className="text-sm text-[#333333]">Pasivo a largo plazo</span>
                    <div className="flex items-center gap-2">
                      {editandoPasivoLargoPlazo ? (
                        <>
                          <Input
                            type="number"
                            value={tempPasivoLargoPlazo}
                            onChange={(e) => setTempPasivoLargoPlazo(parseFloat(e.target.value) || 0)}
                            className="h-8 w-32 rounded-lg text-right text-sm"
                            min="0"
                          />
                          <Button
                            onClick={handleGuardarPasivoLargoPlazo}
                            className="h-8 px-2 rounded-lg bg-green-600 hover:bg-green-700"
                            size="sm"
                          >
                            <Save className="h-3 w-3" />
                          </Button>
                          <Button
                            onClick={handleCancelarPasivoLargoPlazo}
                            className="h-8 px-2 rounded-lg bg-gray-600 hover:bg-gray-700"
                            size="sm"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <span className="text-sm text-[#333333] w-32 text-right">
                            $ {pasivoLargoPlazo.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                          <Button
                            onClick={handleEditarPasivoLargoPlazo}
                            className="h-8 px-2 rounded-lg bg-[#1A73E8] hover:bg-blue-600"
                            size="sm"
                          >
                            <Edit2 className="h-3 w-3" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 items-center px-2 pt-2 border-t-2 border-gray-300">
                    <span className="text-sm text-[#333333]"><em>TOTAL P C-L</em></span>
                    <span className="text-right text-sm text-[#333333]">
                      <em>$ {totalPasivoCL.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</em>
                    </span>
                  </div>
                </div>
              </div>

              {/* Patrimonio */}
              <div className="mb-6">
                <div className="bg-[#F2DCDB] p-3 rounded-lg mb-3">
                  <h3 className="text-[#333333]">PATRIMONIO</h3>
                </div>
                <div className="space-y-2">
                  {/* Capital */}
                  <div className="flex items-center justify-between px-2">
                    <span className="text-sm text-[#333333]">Capital</span>
                    <div className="flex items-center gap-2">
                      {editandoCapital ? (
                        <>
                          <Input
                            type="number"
                            value={tempCapital}
                            onChange={(e) => setTempCapital(parseFloat(e.target.value) || 0)}
                            className="h-8 w-32 rounded-lg text-right text-sm"
                            min="0"
                          />
                          <Button
                            onClick={handleGuardarCapital}
                            className="h-8 px-2 rounded-lg bg-green-600 hover:bg-green-700"
                            size="sm"
                          >
                            <Save className="h-3 w-3" />
                          </Button>
                          <Button
                            onClick={handleCancelarCapital}
                            className="h-8 px-2 rounded-lg bg-gray-600 hover:bg-gray-700"
                            size="sm"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <span className="text-sm text-[#333333] w-32 text-right">
                            $ {capital.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                          <Button
                            onClick={handleEditarCapital}
                            className="h-8 px-2 rounded-lg bg-[#1A73E8] hover:bg-blue-600"
                            size="sm"
                          >
                            <Edit2 className="h-3 w-3" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Utilidad Retenida */}
                  <div className="flex items-center justify-between px-2">
                    <div className="flex items-center gap-1">
                      <span className="text-sm text-[#333333]">Utilidad retenida</span>
                      {utilidadRetenidaManual === null && (
                        <span className="text-xs text-blue-600 italic">(del EGP)</span>
                      )}
                      {utilidadRetenidaManual !== null && (
                        <span className="text-xs text-orange-600 italic">(manual)</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {editandoUtilidadRetenida ? (
                        <>
                          <Input
                            type="number"
                            value={tempUtilidadRetenida}
                            onChange={(e) => setTempUtilidadRetenida(parseFloat(e.target.value) || 0)}
                            className="h-8 w-32 rounded-lg text-right text-sm"
                            min="0"
                          />
                          <Button
                            onClick={handleGuardarUtilidadRetenida}
                            className="h-8 px-2 rounded-lg bg-green-600 hover:bg-green-700"
                            size="sm"
                          >
                            <Save className="h-3 w-3" />
                          </Button>
                          <Button
                            onClick={handleCancelarUtilidadRetenida}
                            className="h-8 px-2 rounded-lg bg-gray-600 hover:bg-gray-700"
                            size="sm"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <span className="text-sm text-[#333333] w-32 text-right">
                            $ {(utilidadRetenidaManual !== null ? utilidadRetenidaManual : utilidadRetenidaEGP).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                          <Button
                            onClick={handleEditarUtilidadRetenida}
                            className="h-8 px-2 rounded-lg bg-[#1A73E8] hover:bg-blue-600"
                            size="sm"
                          >
                            <Edit2 className="h-3 w-3" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 items-center px-2 pt-2 border-t-2 border-gray-300">
                    <span className="text-sm text-[#333333]"><em>TOTAL PATRIMONIO</em></span>
                    <span className="text-right text-sm text-[#333333]">
                      <em>$ {totalPatrimonio.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</em>
                    </span>
                  </div>
                </div>
              </div>

              {/* Total Pasivos */}
              <div className="bg-[#FFC000] p-4 rounded-lg">
                <div className="grid grid-cols-2 gap-2 items-center">
                  <span className="text-[#333333]"><strong>TOTAL PASIVOS:</strong></span>
                  <span className="text-right text-[#333333]">
                    <strong>$ {totalPasivos.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Verificación de Balance */}
          <div className={`mt-6 p-4 rounded-lg ${estaBalanceado ? 'bg-green-100' : 'bg-red-100'}`}>
            <div className="flex items-center justify-center gap-2">
              {estaBalanceado ? (
                <>
                  <CheckCircle className="h-5 w-5 text-green-700" />
                  <p className="text-green-700">
                    ✓ Balance cuadrado: Activos = Pasivos + Patrimonio
                  </p>
                </>
              ) : (
                <>
                  <AlertTriangle className="h-5 w-5 text-red-700" />
                  <p className="text-red-700">
                    ⚠ Advertencia: El balance no cuadra. Desbalance: $ {Math.abs(desbalance).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    {desbalance > 0 ? ' (Activos en exceso)' : ' (Pasivos en exceso)'}
                  </p>
                </>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}