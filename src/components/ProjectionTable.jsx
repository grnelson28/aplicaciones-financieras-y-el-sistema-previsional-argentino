import React from 'react';
import { Download, Printer, Table2 } from 'lucide-react';
import { exportProjectionToCSV, formatARS } from '../utils/pensionCalculator.js';

export default function ProjectionTable({ projection, targetYear }) {
  const handleDownloadCSV = () => {
    const csv = exportProjectionToCSV(projection);
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `proyeccion-jubilacion-ley-20475-${targetYear}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
            <Table2 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            Tabla Resumen de Proyección Anual
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Detalle año por año con requisitos de Ley 20.475, Ley 24.241 y desglose SIPA.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 no-print">
          <button
            type="button"
            onClick={handleDownloadCSV}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Download className="h-4 w-4" />
            Descargar CSV
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
          >
            <Printer className="h-4 w-4" />
            Imprimir / PDF
          </button>
        </div>
      </div>

      <div className="mt-4 max-h-96 overflow-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800/90">
            <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 dark:border-slate-700 dark:text-slate-400">
              <th className="py-2.5 px-3">Año</th>
              <th className="py-2.5 px-3">Edad</th>
              <th className="py-2.5 px-3">Aportes</th>
              <th className="py-2.5 px-3">Edad Prorr.</th>
              <th className="py-2.5 px-3">Ley 20.475</th>
              <th className="py-2.5 px-3">Ordinaria</th>
              <th className="py-2.5 px-3 text-right">Haber Est.</th>
              <th className="py-2.5 px-3 text-right">% Sueldo</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {projection.map((row) => {
              const isSelected = row.year === targetYear;
              return (
                <tr
                  key={row.year}
                  className={
                    isSelected
                      ? 'bg-indigo-50/80 font-semibold dark:bg-indigo-950/40'
                      : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40'
                  }
                >
                  <td className="py-2.5 px-3 font-mono">{row.year}</td>
                  <td className="py-2.5 px-3">{row.ageYears} a</td>
                  <td className="py-2.5 px-3">{row.totalYears} a</td>
                  <td className="py-2.5 px-3">{row.proratedAgeYears} a</td>
                  <td className="py-2.5 px-3">
                    {row.meetsDiscapacidad ? (
                      <span className="inline-flex rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                        Cumple
                      </span>
                    ) : (
                      <span className="text-slate-400">Pendiente</span>
                    )}
                  </td>
                  <td className="py-2.5 px-3">
                    {row.meetsOrdinaria ? (
                      <span className="inline-flex rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:bg-blue-950/70 dark:text-blue-300">
                        Cumple
                      </span>
                    ) : (
                      <span className="text-slate-400">Pendiente</span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono">
                    {formatARS(row.estimatedPension)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-semibold text-indigo-600 dark:text-indigo-400">
                    {row.replacementPct}%
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
