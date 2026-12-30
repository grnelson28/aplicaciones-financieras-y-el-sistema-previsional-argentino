import React from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import { TrendingUp } from 'lucide-react';
import { formatARS } from '../utils/pensionCalculator.js';

export default function ProjectionChart({ projection, targetYear, isDark }) {
  const gridColor = isDark ? '#1e293b' : '#e2e8f0';
  const textColor = isDark ? '#94a3b8' : '#64748b';
  const tooltipBg = isDark ? '#0f172a' : '#ffffff';
  const tooltipBorder = isDark ? '#334155' : '#e2e8f0';

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 print-break-inside-avoid">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
            <TrendingUp className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            Evolución del Haber Mensual y % de Reemplazo (2027 – 2049)
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Compará cómo crece tu jubilación estimada (barras) y el porcentaje respecto a tu sueldo
            actual (línea) según el año en que decidas jubilarte.
          </p>
        </div>
      </div>

      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={projection} margin={{ top: 10, right: 16, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis dataKey="year" stroke={textColor} tick={{ fontSize: 12 }} />
            <YAxis
              yAxisId="left"
              stroke={textColor}
              tick={{ fontSize: 11 }}
              tickFormatter={(v) => `$${(v / 1000000).toFixed(1)}M`}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              stroke={textColor}
              tick={{ fontSize: 11 }}
              domain={[0, 105]}
              tickFormatter={(v) => `${v}%`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: tooltipBg,
                borderColor: tooltipBorder,
                borderRadius: '0.75rem',
                fontSize: '12px',
              }}
              formatter={(value, name) => {
                if (name === 'Haber estimado (ARS)') return [formatARS(value), name];
                if (name === '% del sueldo bruto') return [`${value}%`, name];
                return [value, name];
              }}
              labelFormatter={(label, payload) => {
                const row = payload?.[0]?.payload;
                if (!row) return `Año ${label}`;
                return `Año ${label} · Edad: ${row.ageYears} años · Aportes: ${row.totalYears} años`;
              }}
            />
            <Legend wrapperStyle={{ fontSize: '12px' }} />

            <ReferenceLine
              yAxisId="right"
              y={82}
              stroke="#f59e0b"
              strokeDasharray="4 4"
              label={{ value: '82%', position: 'insideTopRight', fill: '#f59e0b', fontSize: 11 }}
            />
            <ReferenceLine
              yAxisId="left"
              x={targetYear}
              stroke="#6366f1"
              strokeWidth={2}
              label={{
                value: `Elegido (${targetYear})`,
                position: 'top',
                fill: '#6366f1',
                fontSize: 11,
              }}
            />

            <Bar
              yAxisId="left"
              dataKey="estimatedPension"
              name="Haber estimado (ARS)"
              fill="#6366f1"
              radius={[6, 6, 0, 0]}
              opacity={0.85}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="replacementPct"
              name="% del sueldo bruto"
              stroke="#10b981"
              strokeWidth={3}
              dot={{ r: 3 }}
              activeDot={{ r: 6 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
