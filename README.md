# Sistema de Costos de Producción – Print3D

Aplicación web para calcular el costo de producción de una empresa manufacturera ficticia (Print3D, fabricante de impresoras 3D). Recorre el ciclo completo de costeo por órdenes de producción, desde los elementos del costo hasta los estados financieros.

**Demo:** _(agregar enlace de Vercel)_
**Acceso demo:** `demo@print3d.com.pe` / `demo123`

## Módulos

- **Dashboard** con indicadores generales
- **Productos** y su estructura de componentes
- **Órdenes de producción** por periodo
- **Materia prima, mano de obra y gastos indirectos de fabricación (CIF)** asignados por orden
- **Gastos operativos**
- **Estructura de costos** y costo unitario por orden
- **Estado de ganancias y pérdidas** y **balance general**
- **Reportes**

## Tecnologías

React 18 · TypeScript · Vite · Tailwind CSS · shadcn/ui · Recharts

## Notas

- Es una aplicación solo frontend: los datos se guardan en el navegador (`localStorage`). Con el botón **Restablecer datos demo** se vuelve a los datos de ejemplo.
- El diseño inicial se hizo en Figma Make y el desarrollo continuó con Claude Code.

## Ejecutar en local

Requiere Node.js 22.

```bash
npx pnpm@10.34.3 install
npx pnpm@10.34.3 dev
```

Para generar la versión de producción: `npx pnpm@10.34.3 build` (sale en `dist/`).
