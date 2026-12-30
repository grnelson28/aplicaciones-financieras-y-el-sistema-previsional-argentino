import React from 'react';
import { CalendarCheck2, Clock, Wallet, Scale, AlertTriangle } from 'lucide-react';
import {
  REGIMES,
  formatARS,
  formatDateAR,
  formatYearsMonths,
} from '../utils/pensionCalculator.js';

export default function SummaryCards({ eligibility, selectedProjection, config }) {
  const { todayStats, discapacidad, ordinaria, invalidez } = eligibility;
  const isDisc = config.targetRegime === REGIMES.DISCAPACIDAD;
  const isOrd = config.targetRegime === REGIMES.ORDINARIA;
  const isInv = config.targetRegime === REGIMES.INVALIDEZ;

  const activeEligibilityDate = isDisc
    ? formatDateAR(discapacidad.eligibilityDate)
    : isOrd
      ? formatDateAR(ordinaria.eligibilityDate)
      : invalidez.status === 'sin_derecho'
        ? 'Sin derecho actual'
        : 'Disponible hoy (con junta médica ≥ 66%)';

  const activePension = isInv
    ? selectedProjection?.invalidezPension || 0
    : selectedProjection?.estimatedPension || 0;

  const activePct = isInv
    ? selectedProjection?.invalidezPct || 0
    : selectedProjection?.replacementPct || 0;

  return (
    <section
      aria-label="Resumen de indicadores previsionales"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {/* Tarjeta 1: Total de aportes */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 print-break-inside-avoid">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Aportes computados hoy
          </span>
          <div className="rounded-xl bg-blue-50 p-2 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
            <Clock className="h-5 w-5" />
          </div>
        </div>
        <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
          {formatYearsMonths(todayStats.totalContributiveMonths)}
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Proyectado a {config.targetRetirementYear}:{' '}
          <strong className="text-slate-700 dark:text-slate-200">
            {formatYearsMonths(selectedProjection?.totalMonths || 0)}
          </strong>
        </p>
        {todayStats.overlappedMonths > 0 && (
          <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
            <AlertTriangle className="h-3.5 w-3.5" />
            {todayStats.overlappedMonths} meses superpuestos depurados
          </div>
        )}
      </div>

      {/* Tarjeta 2: Fecha exacta de requisitos */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 print-break-inside-avoid">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Fecha de cumplimiento
          </span>
          <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
            <CalendarCheck2 className="h-5 w-5" />
          </div>
        </div>
        <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
          {activeEligibilityDate}
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {isDisc && (
            <>
              Faltan{' '}
              <strong className="text-slate-700 dark:text-slate-200">
                {formatYearsMonths(discapacidad.missingAgeMonths)}
              </strong>{' '}
              de edad y{' '}
              <strong className="text-slate-700 dark:text-slate-200">
                {formatYearsMonths(discapacidad.missingContributionMonths)}
              </strong>{' '}
              de aportes.
            </>
          )}
          {isOrd && (
            <>
              Faltan{' '}
              <strong className="text-slate-700 dark:text-slate-200">
                {formatYearsMonths(ordinaria.missingAgeMonths)}
              </strong>{' '}
              de edad y{' '}
              <strong className="text-slate-700 dark:text-slate-200">
                {formatYearsMonths(ordinaria.missingContributionMonths)}
              </strong>{' '}
              de aportes.
            </>
          )}
          {isInv && (
            <>
              Condición:{' '}
              <strong className="text-slate-700 dark:text-slate-200">
                {invalidez.status === 'aportante_regular'
                  ? 'Aportante Regular (70%)'
                  : invalidez.status === 'aportante_irregular_con_derecho'
                    ? 'Irregular con Derecho (50%)'
                    : 'Sin derecho (insuficientes aportes recientes)'}
              </strong>
            </>
          )}
        </p>
      </div>

      {/* Tarjeta 3: Haber mensual estimado */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 print-break-inside-avoid">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Haber estimado ({config.targetRetirementYear})
          </span>
          <div className="rounded-xl bg-indigo-50 p-2 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
            <Wallet className="h-5 w-5" />
          </div>
        </div>
        <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
          {formatARS(activePension)}
        </p>
        <div className="mt-1 flex items-center gap-2 text-xs">
          <span className="inline-flex items-center rounded-full bg-indigo-100 px-2 py-0.5 font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
            {activePct}% del sueldo bruto
          </span>
          {selectedProjection?.isCapped && (
            <span className="text-amber-600 dark:text-amber-400 font-medium">
              (Tope ANSES aplicado)
            </span>
          )}
        </div>
      </div>

      {/* Tarjeta 4: Edad prorrateada Ley 20.475 */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 print-break-inside-avoid">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Edad prorrateada (Ley 20.475)
          </span>
          <div className="rounded-xl bg-purple-50 p-2 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400">
            <Scale className="h-5 w-5" />
          </div>
        </div>
        <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
          {formatYearsMonths(discapacidad.proratedAgeMonths)}
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          RD ({Math.round(discapacidad.rdRatio * 100)}% → 45a) · Indep. (
          {Math.round(discapacidad.independentRatio * 100)}% → 50a)
        </p>
      </div>
    </section>
  );
}
