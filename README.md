# Calculadora de Aportes y Jubilación por Discapacidad (Ley 20.475 — ANSES)

Aplicación web interactiva construida con **React + Vite + Tailwind CSS + Recharts** para simular aportes, prorrateo de edad mínima (Ley 20.475) y haber mensual estimado bajo la fórmula del Sistema Integrado Previsional Argentino (SIPA: `PBU + PC + PAP`), con comparación frente a la **Jubilación Ordinaria (Ley 24.241)** y el **Retiro por Invalidez**.

## Estructura del proyecto

```text
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx
    ├── index.css
    ├── App.jsx
    ├── utils/
    │   ├── pensionCalculator.js       # Lógica de cálculo desacoplada
    │   └── pensionCalculator.test.js  # Pruebas unitarias (node --test)
    └── components/
        ├── SummaryCards.jsx           # Tarjetas KPI de resumen
        ├── SimulatorControls.jsx      # Controles SIPA, slider 2027-2049 y % reemplazo
        ├── ProjectionChart.jsx        # Gráfico comparativo (Recharts)
        ├── PeriodsManager.jsx         # Gestor CRUD de períodos laborales y baches
        └── ProjectionTable.jsx        # Tabla anual exportable a CSV e imprimible
```

## Ejecución local

```bash
npm install
npm run dev
```

## Pruebas unitarias y build de producción

```bash
npm test
npm run build
```