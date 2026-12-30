import React, { useEffect, useMemo, useState } from 'react';
import { Moon, Sun, RotateCcw, ShieldCheck } from 'lucide-react';
import {
  DEFAULT_CONFIG,
  DEFAULT_PERIODS,
  calculateEligibilityDates,
  buildAnnualProjection,
} from './utils/pensionCalculator.js';
import SummaryCards from './components/SummaryCards.jsx';
import SimulatorControls from './components/SimulatorControls.jsx';
import PeriodsManager from './components/PeriodsManager.jsx';
import ProjectionChart from './components/ProjectionChart.jsx';
import ProjectionTable from './components/ProjectionTable.jsx';

const STORAGE_KEY_CONFIG = 'anses_calc_config_v1';
const STORAGE_KEY_PERIODS = 'anses_calc_periods_v1';
const STORAGE_KEY_THEME = 'anses_calc_theme_v1';

export default function App() {
  const [config, setConfig] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CONFIG);
      return saved ? { ...DEFAULT_CONFIG, ...JSON.parse(saved) } : DEFAULT_CONFIG;
    } catch {
      return DEFAULT_CONFIG;
    }
  });

  const [periods, setPeriods] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PERIODS);
      return saved ? JSON.parse(saved) : DEFAULT_PERIODS;
    } catch {
      return DEFAULT_PERIODS;
    }
  });

  const [isDark, setIsDark] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_THEME);
      if (saved) return saved === 'dark';
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(STORAGE_KEY_THEME, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(config));
    } catch {
      // ignore
    }
  }, [config]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PERIODS, JSON.stringify(periods));
    } catch {
      // ignore
    }
  }, [periods]);

  const eligibility = useMemo(
    () => calculateEligibilityDates(periods, config, new Date()),
    [periods, config]
  );

  const projection = useMemo(
    () => buildAnnualProjection(periods, config, 2027, 2049),
    [periods, config]
  );

  const selectedProjection = useMemo(
    () => projection.find((r) => r.year === config.targetRetirementYear) || projection[0],
    [projection, config.targetRetirementYear]
  );

  const earlyProjection = useMemo(
    () => projection.find((r) => r.meetsDiscapacidad) || projection[0],
    [projection]
  );

  const lateProjection = useMemo(
    () => projection.find((r) => r.year === 2041) || projection[projection.length - 1],
    [projection]
  );

  const handleReset = () => {
    setConfig(DEFAULT_CONFIG);
    setPeriods(DEFAULT_PERIODS);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/85 backdrop-blur dark:border-slate-800 dark:bg-slate-950/85">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight text-slate-900 dark:text-white sm:text-lg">
                Calculadora de Aportes y Jubilación por Discapacidad
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sistema Previsional Argentino (ANSES) · Ley 20.475 vs. Ley 24.241
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 no-print">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              title="Restablecer valores por defecto"
            >
              <RotateCcw className="h-4 w-4" />
              <span className="hidden sm:inline">Restablecer</span>
            </button>
            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-700 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              aria-label="Cambiar tema claro/oscuro"
            >
              {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <SummaryCards
          eligibility={eligibility}
          selectedProjection={selectedProjection}
          config={config}
        />

        <SimulatorControls
          config={config}
          onChange={setConfig}
          selectedProjection={selectedProjection}
          earlyProjection={earlyProjection}
          lateProjection={lateProjection}
        />

        <ProjectionChart
          projection={projection}
          targetYear={config.targetRetirementYear}
          isDark={isDark}
        />

        <PeriodsManager
          periods={periods}
          onChange={setPeriods}
          todayStats={eligibility.todayStats}
        />

        <ProjectionTable projection={projection} targetYear={config.targetRetirementYear} />

        <footer className="pb-6 text-center text-xs text-slate-500 dark:text-slate-400">
          Simulador orientativo basado en Ley 20.475 y Ley 24.241 (SIPA). Los valores reales dependen
          de la actualización de remuneraciones (RIPTE/ANSES), topes vigentes y dictamen de junta
          médica.
        </footer>
      </main>
    </div>
  );
}
