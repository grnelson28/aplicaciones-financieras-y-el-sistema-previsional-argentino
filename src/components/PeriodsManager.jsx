import React, { useState } from 'react';
import { Plus, Trash2, Edit3, Check, X, AlertCircle, Briefcase } from 'lucide-react';
import {
  PERIOD_TYPES,
  PERIOD_TYPE_LABELS,
  formatARS,
} from '../utils/pensionCalculator.js';

const EMPTY_FORM = {
  label: '',
  type: PERIOD_TYPES.RELACION_DEPENDENCIA,
  startDate: '',
  endDate: '',
  isCurrent: false,
  monthlyAmount: '',
  category: '',
};

const TYPE_BADGES = {
  [PERIOD_TYPES.RELACION_DEPENDENCIA]:
    'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300',
  [PERIOD_TYPES.MONOTRIBUTO]:
    'bg-purple-100 text-purple-800 dark:bg-purple-950/70 dark:text-purple-300',
  [PERIOD_TYPES.AUTONOMO]:
    'bg-teal-100 text-teal-800 dark:bg-teal-950/70 dark:text-teal-300',
  [PERIOD_TYPES.BACHE]:
    'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300',
};

export default function PeriodsManager({ periods, onChange, todayStats }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.startDate || (!form.isCurrent && !form.endDate)) return;

    const payload = {
      id: editingId || `p-${Date.now()}`,
      label: form.label.trim() || PERIOD_TYPE_LABELS[form.type],
      type: form.type,
      startDate: form.startDate,
      endDate: form.isCurrent ? '' : form.endDate,
      isCurrent: Boolean(form.isCurrent),
      monthlyAmount: Number(form.monthlyAmount) || 0,
      category: form.category.trim(),
    };

    if (editingId) {
      onChange(periods.map((p) => (p.id === editingId ? payload : p)));
    } else {
      onChange([...periods, payload]);
    }

    setForm(EMPTY_FORM);
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (period) => {
    setForm({
      label: period.label,
      type: period.type,
      startDate: period.startDate,
      endDate: period.endDate || '',
      isCurrent: Boolean(period.isCurrent),
      monthlyAmount: period.monthlyAmount || '',
      category: period.category || '',
    });
    setEditingId(period.id);
    setShowForm(true);
  };

  const handleDelete = (id) => {
    onChange(periods.filter((p) => p.id !== id));
  };

  const openNewForm = (presetType = PERIOD_TYPES.RELACION_DEPENDENCIA) => {
    setForm({ ...EMPTY_FORM, type: presetType });
    setEditingId(null);
    setShowForm(true);
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
            <Briefcase className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            Gestor de Períodos Laborales
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Cargá tus períodos de aportes o baches. Los meses superpuestos se depuran automáticamente.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 no-print">
          <button
            type="button"
            onClick={() => openNewForm(PERIOD_TYPES.BACHE)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-950/70"
          >
            <Plus className="h-4 w-4" />
            Agregar bache
          </button>
          <button
            type="button"
            onClick={() => openNewForm(PERIOD_TYPES.RELACION_DEPENDENCIA)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Nuevo período
          </button>
        </div>
      </div>

      {/* Alertas de superposición o baches */}
      {(todayStats.overlappedMonths > 0 || todayStats.totalGapMonths > 0) && (
        <div className="mt-4 flex flex-wrap gap-3 text-xs">
          {todayStats.overlappedMonths > 0 && (
            <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>
                Se detectaron <strong>{todayStats.overlappedMonths} meses simultáneos</strong> (ej.
                Monotributo + Relación de Dependencia). Cada mes cuenta <strong>1 sola vez</strong>{' '}
                para antigüedad y se prioriza Relación de Dependencia en el prorrateo.
              </span>
            </div>
          )}
          {todayStats.totalGapMonths > 0 && (
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-700 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>
                Baches / meses sin aportes detectados:{' '}
                <strong>{todayStats.totalGapMonths} meses</strong> ({todayStats.explicitGapMonths}{' '}
                cargados manualmente, {todayStats.implicitGapMonths} implícitos entre períodos).
              </span>
            </div>
          )}
        </div>
      )}

      {/* Formulario inline de alta/edición */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mt-5 rounded-xl border border-blue-200 bg-blue-50/50 p-4 dark:border-blue-900/50 dark:bg-blue-950/20 no-print"
        >
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              {editingId ? 'Editar período' : 'Agregar período laboral o bache'}
            </h3>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
              }}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-600 dark:hover:bg-slate-800"
              aria-label="Cerrar formulario"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Descripción / Empleador
              </label>
              <input
                type="text"
                value={form.label}
                onChange={(e) => setForm({ ...form, label: e.target.value })}
                placeholder="Ej: Accenture, Monotributo, Sin aportes..."
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Tipo de aporte
              </label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                {Object.entries(PERIOD_TYPE_LABELS).map(([val, lbl]) => (
                  <option key={val} value={val}>
                    {lbl}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Fecha de inicio
              </label>
              <input
                type="date"
                required
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Fecha de fin
              </label>
              <input
                type="date"
                disabled={form.isCurrent}
                required={!form.isCurrent}
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 disabled:opacity-50 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <label className="mt-1.5 inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={form.isCurrent}
                  onChange={(e) => setForm({ ...form, isCurrent: e.target.checked })}
                  className="rounded border-slate-300 text-blue-600"
                />
                Hasta la actualidad (se proyecta a futuro)
              </label>
            </div>

            {form.type === PERIOD_TYPES.RELACION_DEPENDENCIA && (
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Remuneración bruta mensual promedio (ARS)
                </label>
                <input
                  type="number"
                  min="0"
                  step="10000"
                  value={form.monthlyAmount}
                  onChange={(e) => setForm({ ...form, monthlyAmount: e.target.value })}
                  placeholder="Ej: 3200000"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
            )}

            {(form.type === PERIOD_TYPES.MONOTRIBUTO || form.type === PERIOD_TYPES.AUTONOMO) && (
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Categoría
                </label>
                <input
                  type="text"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  placeholder="Ej: Categoría C / Cat. II"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
            )}
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
              }}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Check className="h-4 w-4" />
              {editingId ? 'Guardar cambios' : 'Agregar'}
            </button>
          </div>
        </form>
      )}

      {/* Tabla de períodos */}
      <div className="mt-5 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <th className="py-2.5 pr-4">Período / Empleador</th>
              <th className="py-2.5 px-3">Tipo</th>
              <th className="py-2.5 px-3">Desde</th>
              <th className="py-2.5 px-3">Hasta</th>
              <th className="py-2.5 px-3">Remuneración / Cat.</th>
              <th className="py-2.5 pl-3 text-right no-print">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {periods.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                <td className="py-3 pr-4 font-medium text-slate-900 dark:text-slate-100">
                  {p.label}
                </td>
                <td className="py-3 px-3">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      TYPE_BADGES[p.type] || ''
                    }`}
                  >
                    {PERIOD_TYPE_LABELS[p.type]}
                  </span>
                </td>
                <td className="py-3 px-3 font-mono text-xs text-slate-600 dark:text-slate-300">
                  {p.startDate}
                </td>
                <td className="py-3 px-3 font-mono text-xs text-slate-600 dark:text-slate-300">
                  {p.isCurrent ? (
                    <span className="font-sans font-semibold text-emerald-600 dark:text-emerald-400">
                      Actualidad
                    </span>
                  ) : (
                    p.endDate
                  )}
                </td>
                <td className="py-3 px-3 text-xs text-slate-600 dark:text-slate-300">
                  {p.type === PERIOD_TYPES.BACHE
                    ? 'Sin aportes'
                    : p.monthlyAmount > 0
                      ? formatARS(p.monthlyAmount)
                      : p.category || '—'}
                </td>
                <td className="py-3 pl-3 text-right no-print">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleEdit(p)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 hover:text-blue-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-blue-400"
                      title="Editar período"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-100 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                      title="Eliminar período"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {periods.length === 0 && (
              <tr>
                <td colSpan={6} className="py-6 text-center text-sm text-slate-500">
                  No hay períodos cargados. Agregá tu primer período laboral para comenzar.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
