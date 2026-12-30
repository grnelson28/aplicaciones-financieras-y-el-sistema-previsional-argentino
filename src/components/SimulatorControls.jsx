import React from 'react';
import { Sliders, Calculator, Info, Target } from 'lucide-react';
import { REGIMES, formatARS } from '../utils/pensionCalculator.js';

export default function SimulatorControls({
  config,
  onChange,
  selectedProjection,
  earlyProjection,
  lateProjection,
}) {
  const update = (patch) => onChange({ ...config, ...patch });

  const pct =
    config.targetRegime === REGIMES.INVALIDEZ
      ? selectedProjection?.invalidezPct || 0
      : selectedProjection?.replacementPct || 0;

  const clampedPct = Math.min(100, Math.max(0, pct));

  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Panel izquierdo: Parámetros editables */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
          <Sliders className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
          Parámetros del Simulador SIPA (ANSES)
        </h2>

        {/* Slider de año de jubilación */}
        <div className="mt-5 rounded-xl border border-indigo-100 bg-indigo-50/50 p-4 dark:border-indigo-900/50 dark:bg-indigo-950/20">
          <div className="flex items-center justify-between">
            <label
              htmlFor="retirement-year-slider"
              className="text-sm font-semibold text-slate-800 dark:text-slate-100"
            >
              Año proyectado de jubilación
            </label>
            <span className="rounded-lg bg-indigo-600 px-3 py-1 text-sm font-bold text-white">
              {config.targetRetirementYear} ({selectedProjection?.ageYears || '—'} años)
            </span>
          </div>
          <input
            id="retirement-year-slider"
            type="range"
            min={2027}
            max={2049}
            step={1}
            value={config.targetRetirementYear}
            onChange={(e) => update({ targetRetirementYear: Number(e.target.value) })}
            className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-lg bg-indigo-200 accent-indigo-600 dark:bg-indigo-900"
          />
          <div className="mt-1 flex justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>2027</span>
            <span>2030 (~45 años)</span>
            <span>2038 (~53 años)</span>
            <span>2049 (~65 años)</span>
          </div>
        </div>

        {/* Grid de inputs */}
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Fecha de nacimiento
            </label>
            <input
              type="date"
              value={config.birthDate}
              onChange={(e) => update({ birthDate: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Régimen objetivo / comparación
            </label>
            <select
              value={config.targetRegime}
              onChange={(e) => update({ targetRegime: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value={REGIMES.DISCAPACIDAD}>
                Jubilación por Discapacidad (Ley 20.475)
              </option>
              <option value={REGIMES.ORDINARIA}>
                Jubilación Ordinaria (Ley 24.241)
              </option>
              <option value={REGIMES.INVALIDEZ}>
                Retiro por Invalidez (Ley 24.241)
              </option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Sueldo bruto mensual actual (ARS)
            </label>
            <input
              type="number"
              min="0"
              step="50000"
              value={config.currentGrossSalary}
              onChange={(e) => update({ currentGrossSalary: Number(e.target.value) || 0 })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              PBU — Prestación Básica Universal (ARS)
            </label>
            <input
              type="number"
              min="0"
              step="5000"
              value={config.pbu}
              onChange={(e) => update({ pbu: Number(e.target.value) || 0 })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
              <input
                type="checkbox"
                checked={config.useCustomAvg120}
                onChange={(e) => update({ useCustomAvg120: e.target.checked })}
                className="rounded border-slate-300 text-indigo-600"
              />
              Usar promedio personalizado últimos 120 haberes
            </label>
            <input
              type="number"
              min="0"
              step="50000"
              disabled={!config.useCustomAvg120}
              value={config.customAvg120}
              onChange={(e) => update({ customAvg120: Number(e.target.value) || 0 })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 disabled:opacity-50 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Años previos a Jul/1994 (PC) — opcional
            </label>
            <input
              type="number"
              min="0"
              max="35"
              step="0.5"
              placeholder="Automático (0 para nac. 1984)"
              value={config.pre1994YearsOverride ?? ''}
              onChange={(e) =>
                update({
                  pre1994YearsOverride: e.target.value === '' ? null : Number(e.target.value),
                })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        {/* Opciones de topes y sexo (para Ordinaria) */}
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-100 pt-4 text-xs dark:border-slate-800">
          <label className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={config.applyMaxYearsCap}
              onChange={(e) => update({ applyMaxYearsCap: e.target.checked })}
              className="rounded border-slate-300 text-indigo-600"
            />
            Aplicar tope legal de 35 años en PC+PAP (Art. 24/30)
          </label>

          <label className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={config.applyMaxPensionCap}
              onChange={(e) => update({ applyMaxPensionCap: e.target.checked })}
              className="rounded border-slate-300 text-indigo-600"
            />
            Aplicar tope máximo ANSES:
            <input
              type="number"
              min="0"
              step="100000"
              disabled={!config.applyMaxPensionCap}
              value={config.maxPensionCap}
              onChange={(e) => update({ maxPensionCap: Number(e.target.value) || 0 })}
              className="w-28 rounded border border-slate-300 bg-white px-2 py-1 text-xs disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950"
            />
          </label>

          <div className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-300">
            <span>Edad ordinaria:</span>
            <select
              value={config.sex}
              onChange={(e) => update({ sex: e.target.value })}
              className="rounded border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="M">65 años (Varón)</option>
              <option value="F">60 años (Mujer)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Panel derecho: Desglose de fórmula y Objetivo 82%/100% */}
      <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
            <Target className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            % de Reemplazo Salarial y Objetivo
          </h2>

          {/* Barra visual de % de reemplazo */}
          <div className="mt-4">
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
                {pct}%
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                del sueldo bruto ({formatARS(config.currentGrossSalary)})
              </span>
            </div>

            <div className="relative mt-3 h-4 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-blue-500 to-emerald-500 transition-all duration-300"
                style={{ width: `${clampedPct}%` }}
              />
              {/* Marca visual del 82% */}
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-amber-500"
                style={{ left: '82%' }}
                title="Referencia 82%"
              />
            </div>
            <div className="mt-1 flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>0%</span>
              <span>50%</span>
              <span className="font-semibold text-amber-600 dark:text-amber-400">82% ref.</span>
              <span>100%</span>
            </div>
          </div>

          {/* Desglose PBU + PC + PAP */}
          <div className="mt-5 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Calculator className="h-3.5 w-3.5" />
              Desglose del haber ({config.targetRetirementYear})
            </div>
            <dl className="mt-3 space-y-2 text-sm">
              {config.targetRegime === REGIMES.INVALIDEZ ? (
                <div className="flex justify-between">
                  <dt className="text-slate-600 dark:text-slate-300">
                    Retiro por Invalidez (70% / 50% Ingreso Base)
                  </dt>
                  <dd className="font-semibold text-slate-900 dark:text-white">
                    {formatARS(selectedProjection?.invalidezPension || 0)}
                  </dd>
                </div>
              ) : (
                <>
                  <div className="flex justify-between">
                    <dt className="text-slate-600 dark:text-slate-300">PBU (Básica Universal)</dt>
                    <dd className="font-semibold text-slate-900 dark:text-white">
                      {formatARS(selectedProjection?.pbu || 0)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-600 dark:text-slate-300">
                      PC (1,5% × años pre-07/1994)
                    </dt>
                    <dd className="font-semibold text-slate-900 dark:text-white">
                      {formatARS(selectedProjection?.pc || 0)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-600 dark:text-slate-300">
                      PAP (1,5% × años post-07/1994)
                    </dt>
                    <dd className="font-semibold text-slate-900 dark:text-white">
                      {formatARS(selectedProjection?.pap || 0)}
                    </dd>
                  </div>
                </>
              )}
              <div className="flex justify-between border-t border-slate-200 pt-2 font-bold dark:border-slate-700">
                <dt className="text-slate-900 dark:text-white">Haber mensual estimado</dt>
                <dd className="text-indigo-600 dark:text-indigo-400">
                  {formatARS(
                    config.targetRegime === REGIMES.INVALIDEZ
                      ? selectedProjection?.invalidezPension || 0
                      : selectedProjection?.estimatedPension || 0
                  )}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Comparativa 45 años vs esperar más años */}
        <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50/60 p-4 text-xs text-slate-700 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-slate-300">
          <div className="flex items-start gap-2">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
            <div className="space-y-1.5">
              <p className="font-semibold text-slate-900 dark:text-white">
                ¿Jubilarse apenas cumplís requisitos vs. esperar más años?
              </p>
              {earlyProjection && lateProjection && (
                <p>
                  En <strong>{earlyProjection.year}</strong> ({earlyProjection.ageYears} años,{' '}
                  {earlyProjection.totalYears} años de aportes) cobrarías aprox.{' '}
                  <strong>
                    {formatARS(earlyProjection.estimatedPension)} ({earlyProjection.replacementPct}%)
                  </strong>
                  . Esperando hasta <strong>{lateProjection.year}</strong> ({lateProjection.ageYears}{' '}
                  años, {lateProjection.totalYears} años de aportes) subiría a{' '}
                  <strong>
                    {formatARS(lateProjection.estimatedPension)} ({lateProjection.replacementPct}%)
                  </strong>
                  .
                </p>
              )}
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Nota: En la fórmula general SIPA, PC + PAP acumulan 1,5% por año hasta un tope de 35
                años (52,5% del promedio + PBU), por lo que en sueldos altos la fórmula suele quedar
                debajo del 82%/100% y está sujeta al tope máximo de haber de ANSES.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
