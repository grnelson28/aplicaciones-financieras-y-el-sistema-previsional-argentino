/**
 * Módulo de cálculo previsional argentino (ANSES)
 * - Ley 20.475: Jubilación por Discapacidad (20 años de aportes, 45 años RD / 50 años Monotributo-Autónomo con prorrateo)
 * - Ley 24.241: Jubilación Ordinaria (30 años de aportes, 60 mujeres / 65 varones) y Retiro por Invalidez
 * - Fórmula SIPA: PBU + PC + PAP
 *
 * Toda la lógica de negocio está desacoplada de React para facilitar pruebas unitarias y reutilización.
 */

export const REGIMES = {
  DISCAPACIDAD: 'discapacidad',
  ORDINARIA: 'ordinaria',
  INVALIDEZ: 'invalidez',
};

export const PERIOD_TYPES = {
  RELACION_DEPENDENCIA: 'relacion_dependencia',
  MONOTRIBUTO: 'monotributo',
  AUTONOMO: 'autonomo',
  BACHE: 'bache',
};

export const PERIOD_TYPE_LABELS = {
  [PERIOD_TYPES.RELACION_DEPENDENCIA]: 'Relación de Dependencia',
  [PERIOD_TYPES.MONOTRIBUTO]: 'Monotributo',
  [PERIOD_TYPES.AUTONOMO]: 'Autónomo',
  [PERIOD_TYPES.BACHE]: 'Bache / Sin aportes',
};

export const DEFAULT_CONFIG = {
  birthDate: '1984-09-28',
  sex: 'M', // 'M' (65 años ordinaria) | 'F' (60 años ordinaria)
  targetRegime: REGIMES.DISCAPACIDAD,
  targetRetirementYear: 2030,
  currentGrossSalary: 3200000, // ARS brutos mensuales
  useCustomAvg120: false,
  customAvg120: 2950000, // Promedio actualizado de últimos 120 haberes
  pbu: 165000, // Prestación Básica Universal (editable por el usuario)
  pre1994YearsOverride: null, // null = calcular automáticamente desde períodos; número = override manual
  applyMaxYearsCap: true, // Tope legal de 35 años computables para PC + PAP (Art. 24/30 Ley 24.241)
  maxPensionCap: 2500000, // Tope máximo del haber ANSES (editable)
  applyMaxPensionCap: false, // Mostrar con/sin tope ANSES
};

export const DEFAULT_PERIODS = [
  {
    id: 'p-mono-2006',
    label: 'Monotributo inicial',
    type: PERIOD_TYPES.MONOTRIBUTO,
    startDate: '2006-02-01',
    endDate: '2007-08-31',
    isCurrent: false,
    monthlyAmount: 0,
    category: 'Categoría C',
  },
  {
    id: 'p-rd-accenture',
    label: 'Accenture (Relación de dependencia)',
    type: PERIOD_TYPES.RELACION_DEPENDENCIA,
    startDate: '2007-09-01',
    endDate: '2016-12-31',
    isCurrent: false,
    monthlyAmount: 2600000,
    category: '',
  },
  {
    id: 'p-rd-actual',
    label: 'Empleo actual (Relación de dependencia)',
    type: PERIOD_TYPES.RELACION_DEPENDENCIA,
    startDate: '2017-01-01',
    endDate: '',
    isCurrent: true,
    monthlyAmount: 3200000,
    category: '',
  },
];

// ============================================================================
// Utilidades de fechas (trabajando en año/mes para evitar errores de zona horaria)
// ============================================================================

/**
 * Parsea una fecha YYYY-MM-DD a { year, month, day } (month 1-12).
 */
export function parseISODate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const [year, month, day] = parts;
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { year, month, day };
}

/**
 * Convierte { year, month } (month 1-12) a un índice entero de mes.
 */
export function toMonthIndex(year, month) {
  return year * 12 + (month - 1);
}

/**
 * Convierte un índice entero de mes a { year, month } (month 1-12).
 */
export function fromMonthIndex(index) {
  const year = Math.floor(index / 12);
  const month = (index % 12) + 1;
  return { year, month };
}

/**
 * Formatea un índice de mes como "YYYY-MM".
 */
export function formatMonthKey(index) {
  const { year, month } = fromMonthIndex(index);
  return `${year}-${String(month).padStart(2, '0')}`;
}

/**
 * Formatea años y meses a texto legible en español.
 */
export function formatYearsMonths(totalMonths) {
  const safeMonths = Math.max(0, Math.round(totalMonths));
  const years = Math.floor(safeMonths / 12);
  const months = safeMonths % 12;
  if (years === 0) return `${months} ${months === 1 ? 'mes' : 'meses'}`;
  if (months === 0) return `${years} ${years === 1 ? 'año' : 'años'}`;
  return `${years} ${years === 1 ? 'año' : 'años'} y ${months} ${months === 1 ? 'mes' : 'meses'}`;
}

/**
 * Formatea una fecha { year, month, day } como DD/MM/YYYY.
 */
export function formatDateAR(dateObj) {
  if (!dateObj) return '—';
  const dd = String(dateObj.day || 1).padStart(2, '0');
  const mm = String(dateObj.month).padStart(2, '0');
  return `${dd}/${mm}/${dateObj.year}`;
}

/**
 * Suma una cantidad de meses decimales (ej. edad prorrateada en años * 12) a una fecha de nacimiento.
 */
export function addMonthsToDate(birthDateStr, monthsToAdd) {
  const parsed = parseISODate(birthDateStr);
  if (!parsed) return null;
  const wholeMonths = Math.floor(monthsToAdd);
  const fractionalDays = Math.round((monthsToAdd - wholeMonths) * 30.4375);

  const base = new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day));
  base.setUTCMonth(base.getUTCMonth() + wholeMonths);
  base.setUTCDate(base.getUTCDate() + fractionalDays);

  return {
    year: base.getUTCFullYear(),
    month: base.getUTCMonth() + 1,
    day: base.getUTCDate(),
    iso: `${base.getUTCFullYear()}-${String(base.getUTCMonth() + 1).padStart(2, '0')}-${String(base.getUTCDate()).padStart(2, '0')}`,
  };
}

/**
 * Calcula la edad exacta en meses (con decimales) a una fecha de corte dada.
 */
export function calculateAgeInMonths(birthDateStr, asOfDate = new Date()) {
  const birth = parseISODate(birthDateStr);
  if (!birth) return 0;
  const asOfYear = asOfDate.getFullYear();
  const asOfMonth = asOfDate.getMonth() + 1;
  const asOfDay = asOfDate.getDate();

  let months = (asOfYear - birth.year) * 12 + (asOfMonth - birth.month);
  months += (asOfDay - birth.day) / 30.4375;
  return Math.max(0, months);
}

// ============================================================================
// Motor de contabilización de aportes sin doble conteo
// ============================================================================

/**
 * Analiza todos los períodos laborales hasta una fecha de corte (`asOfDate`).
 * - Evita doble contabilización: si en un mismo mes hay Relación de Dependencia y Monotributo/Autónomo,
 *   cuenta como 1 solo mes de antigüedad total y se asigna a Relación de Dependencia para el prorrateo.
 * - Detecta y cuantifica meses superpuestos y meses de bache (sin aportes).
 * - Separa meses anteriores a julio de 1994 (para PC) y posteriores a julio de 1994 (para PAP).
 *
 * @param {Array} periods - Lista de períodos laborales
 * @param {Date} asOfDate - Fecha límite de cómputo (por defecto hoy)
 * @param {boolean} projectCurrent - Si true, los períodos marcados como `isCurrent` se extienden hasta `asOfDate`
 */
export function analyzeContributionPeriods(periods, asOfDate = new Date(), projectCurrent = true) {
  const cutoffIndex = toMonthIndex(asOfDate.getFullYear(), asOfDate.getMonth() + 1);
  const july1994Index = toMonthIndex(1994, 7);

  // Mapa: monthIndex -> { hasRD, hasMono, hasAuto, hasBache, countContributive }
  const monthMap = new Map();

  for (const period of periods) {
    const start = parseISODate(period.startDate);
    if (!start) continue;

    let endIndex;
    if (period.isCurrent) {
      if (!projectCurrent) {
        const today = new Date();
        endIndex = Math.min(cutoffIndex, toMonthIndex(today.getFullYear(), today.getMonth() + 1));
      } else {
        endIndex = cutoffIndex;
      }
    } else {
      const end = parseISODate(period.endDate);
      if (!end) continue;
      endIndex = Math.min(cutoffIndex, toMonthIndex(end.year, end.month));
    }

    const startIndex = toMonthIndex(start.year, start.month);
    if (startIndex > endIndex) continue;

    for (let m = startIndex; m <= endIndex; m++) {
      if (!monthMap.has(m)) {
        monthMap.set(m, {
          hasRD: false,
          hasMono: false,
          hasAuto: false,
          hasBache: false,
          contributiveEntries: 0,
        });
      }
      const entry = monthMap.get(m);
      if (period.type === PERIOD_TYPES.RELACION_DEPENDENCIA) {
        entry.hasRD = true;
        entry.contributiveEntries += 1;
      } else if (period.type === PERIOD_TYPES.MONOTRIBUTO) {
        entry.hasMono = true;
        entry.contributiveEntries += 1;
      } else if (period.type === PERIOD_TYPES.AUTONOMO) {
        entry.hasAuto = true;
        entry.contributiveEntries += 1;
      } else if (period.type === PERIOD_TYPES.BACHE) {
        entry.hasBache = true;
      }
    }
  }

  let totalContributiveMonths = 0;
  let rdMonths = 0;
  let independentMonths = 0; // Monotributo + Autónomo (no superpuestos con RD)
  let monoOnlyMonths = 0;
  let autoOnlyMonths = 0;
  let overlappedMonths = 0;
  let explicitGapMonths = 0;
  let pre1994Months = 0;
  let post1994Months = 0;

  let firstContributiveIndex = null;
  let lastContributiveIndex = null;

  for (const [mIndex, info] of monthMap.entries()) {
    const hasContribution = info.hasRD || info.hasMono || info.hasAuto;

    if (hasContribution) {
      totalContributiveMonths += 1;
      if (firstContributiveIndex === null || mIndex < firstContributiveIndex) {
        firstContributiveIndex = mIndex;
      }
      if (lastContributiveIndex === null || mIndex > lastContributiveIndex) {
        lastContributiveIndex = mIndex;
      }

      if (info.contributiveEntries > 1) {
        overlappedMonths += 1;
      }

      // Prioridad para prorrateo: si aportó en RD en ese mes, cuenta como RD (edad base 45)
      if (info.hasRD) {
        rdMonths += 1;
      } else {
        independentMonths += 1;
        if (info.hasMono) monoOnlyMonths += 1;
        else if (info.hasAuto) autoOnlyMonths += 1;
      }

      if (mIndex < july1994Index) {
        pre1994Months += 1;
      } else {
        post1994Months += 1;
      }
    } else if (info.hasBache) {
      explicitGapMonths += 1;
    }
  }

  // Calcular meses sin aportes implícitos entre el primer aporte y el corte
  let implicitGapMonths = 0;
  if (firstContributiveIndex !== null) {
    const span = cutoffIndex - firstContributiveIndex + 1;
    implicitGapMonths = Math.max(0, span - totalContributiveMonths - explicitGapMonths);
  }

  // Verificar condición de aportante regular (últimos 36 meses) para Retiro por Invalidez
  let contributedLast36 = 0;
  let contributedLast60 = 0;
  for (let m = cutoffIndex - 35; m <= cutoffIndex; m++) {
    const info = monthMap.get(m);
    if (info && (info.hasRD || info.hasMono || info.hasAuto)) {
      contributedLast36 += 1;
    }
  }
  for (let m = cutoffIndex - 59; m <= cutoffIndex; m++) {
    const info = monthMap.get(m);
    if (info && (info.hasRD || info.hasMono || info.hasAuto)) {
      contributedLast60 += 1;
    }
  }

  return {
    totalContributiveMonths,
    totalContributiveYears: totalContributiveMonths / 12,
    rdMonths,
    independentMonths,
    monoOnlyMonths,
    autoOnlyMonths,
    overlappedMonths,
    explicitGapMonths,
    implicitGapMonths,
    totalGapMonths: explicitGapMonths + implicitGapMonths,
    pre1994Months,
    post1994Months,
    contributedLast36,
    contributedLast60,
    firstContributiveIndex,
    lastContributiveIndex,
  };
}

// ============================================================================
// Prorrateo de edad (Ley 20.475) y cálculo de requisitos
// ============================================================================

/**
 * Calcula la edad mínima prorrateada bajo Ley 20.475:
 * - Relación de dependencia: 45 años
 * - Monotributo / Autónomo: 50 años
 * Fórmula: 45 * (rdMonths / total) + 50 * (indepMonths / total)
 */
export function calculateProratedAgeLey20475(rdMonths, independentMonths) {
  const total = rdMonths + independentMonths;
  if (total === 0) {
    return {
      proratedAgeYears: 45,
      proratedAgeMonths: 45 * 12,
      rdRatio: 1,
      independentRatio: 0,
    };
  }

  const rdRatio = rdMonths / total;
  const independentRatio = independentMonths / total;
  const proratedAgeYears = 45 * rdRatio + 50 * independentRatio;
  const proratedAgeMonths = proratedAgeYears * 12;

  return {
    proratedAgeYears,
    proratedAgeMonths,
    rdRatio,
    independentRatio,
  };
}

/**
 * Determina la fecha exacta en que la persona cumple ambos requisitos (edad + aportes)
 * bajo Ley 20.475 o Ley 24.241 Ordinaria.
 */
export function calculateEligibilityDates(periods, config, today = new Date()) {
  const todayStats = analyzeContributionPeriods(periods, today, true);
  const currentAgeMonths = calculateAgeInMonths(config.birthDate, today);

  // --- 1. Ley 20.475 (Jubilación por Discapacidad) ---
  const requiredMonthsDisc = 20 * 12; // 240 meses
  const prorated = calculateProratedAgeLey20475(
    todayStats.rdMonths,
    todayStats.independentMonths
  );

  const missingContributionMonthsDisc = Math.max(
    0,
    requiredMonthsDisc - todayStats.totalContributiveMonths
  );
  const missingAgeMonthsDisc = Math.max(0, prorated.proratedAgeMonths - currentAgeMonths);

  const ageRequirementDateDisc = addMonthsToDate(config.birthDate, prorated.proratedAgeMonths);

  // Fecha en que cumple 20 años de aportes (asumiendo continuidad de aportes desde hoy)
  const todayISO = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const contribRequirementDateDisc =
    missingContributionMonthsDisc === 0
      ? { year: today.getFullYear(), month: today.getMonth() + 1, day: today.getDate(), iso: todayISO }
      : addMonthsToDate(todayISO, missingContributionMonthsDisc);

  // La fecha exacta de jubilación es la mayor entre fecha de edad y fecha de aportes
  const eligibilityDateDisc =
    missingAgeMonthsDisc >= missingContributionMonthsDisc
      ? ageRequirementDateDisc
      : contribRequirementDateDisc;

  // --- 2. Ley 24.241 (Jubilación Ordinaria) ---
  const requiredMonthsOrd = 30 * 12; // 360 meses
  const requiredAgeYearsOrd = config.sex === 'F' ? 60 : 65;
  const requiredAgeMonthsOrd = requiredAgeYearsOrd * 12;

  const missingContributionMonthsOrd = Math.max(
    0,
    requiredMonthsOrd - todayStats.totalContributiveMonths
  );
  const missingAgeMonthsOrd = Math.max(0, requiredAgeMonthsOrd - currentAgeMonths);

  const ageRequirementDateOrd = addMonthsToDate(config.birthDate, requiredAgeMonthsOrd);
  const contribRequirementDateOrd =
    missingContributionMonthsOrd === 0
      ? { year: today.getFullYear(), month: today.getMonth() + 1, day: today.getDate(), iso: todayISO }
      : addMonthsToDate(todayISO, missingContributionMonthsOrd);

  const eligibilityDateOrd =
    missingAgeMonthsOrd >= missingContributionMonthsOrd
      ? ageRequirementDateOrd
      : contribRequirementDateOrd;

  // --- 3. Retiro por Invalidez (Ley 24.241 Art. 48/95/97) ---
  // Regular: 30 meses en los últimos 36 (o 30 años totales)
  // Irregular con derecho: 18 meses en los últimos 36, o 12 en los últimos 60 + 50% del mínimo (15 años = 180 meses)
  let invalidezStatus = 'sin_derecho';
  let invalidezRate = 0;
  if (todayStats.contributedLast36 >= 30 || todayStats.totalContributiveMonths >= 360) {
    invalidezStatus = 'aportante_regular';
    invalidezRate = 0.7; // 70% del ingreso base
  } else if (
    todayStats.contributedLast36 >= 18 ||
    (todayStats.contributedLast60 >= 12 && todayStats.totalContributiveMonths >= 180)
  ) {
    invalidezStatus = 'aportante_irregular_con_derecho';
    invalidezRate = 0.5; // 50% del ingreso base
  }

  return {
    todayStats,
    currentAgeMonths,
    currentAgeYears: currentAgeMonths / 12,
    discapacidad: {
      requiredMonths: requiredMonthsDisc,
      proratedAgeYears: prorated.proratedAgeYears,
      proratedAgeMonths: prorated.proratedAgeMonths,
      rdRatio: prorated.rdRatio,
      independentRatio: prorated.independentRatio,
      missingContributionMonths: missingContributionMonthsDisc,
      missingAgeMonths: missingAgeMonthsDisc,
      ageRequirementDate: ageRequirementDateDisc,
      contribRequirementDate: contribRequirementDateDisc,
      eligibilityDate: eligibilityDateDisc,
      meetsRequirementsToday: missingContributionMonthsDisc === 0 && missingAgeMonthsDisc === 0,
    },
    ordinaria: {
      requiredMonths: requiredMonthsOrd,
      requiredAgeYears: requiredAgeYearsOrd,
      missingContributionMonths: missingContributionMonthsOrd,
      missingAgeMonths: missingAgeMonthsOrd,
      ageRequirementDate: ageRequirementDateOrd,
      contribRequirementDate: contribRequirementDateOrd,
      eligibilityDate: eligibilityDateOrd,
      meetsRequirementsToday: missingContributionMonthsOrd === 0 && missingAgeMonthsOrd === 0,
    },
    invalidez: {
      status: invalidezStatus,
      replacementRate: invalidezRate,
      contributedLast36: todayStats.contributedLast36,
      contributedLast60: todayStats.contributedLast60,
    },
  };
}

// ============================================================================
// Simulador de Haber Jubilatorio (PBU + PC + PAP) y Proyección Anual
// ============================================================================

/**
 * Calcula el haber jubilatorio estimado bajo la fórmula SIPA (PBU + PC + PAP)
 * o Retiro por Invalidez (70% / 50% del ingreso base).
 */
export function calculatePensionBenefit({
  totalContributiveMonths,
  pre1994Months,
  post1994Months,
  config,
  regime = REGIMES.DISCAPACIDAD,
  invalidezRate = 0.7,
}) {
  const avg120 = config.useCustomAvg120
    ? Number(config.customAvg120) || 0
    : Number(config.currentGrossSalary) || 0;
  const currentSalary = Number(config.currentGrossSalary) || 0;
  const pbu = Number(config.pbu) || 0;

  if (regime === REGIMES.INVALIDEZ) {
    const rawTotal = avg120 * invalidezRate;
    const cappedTotal =
      config.applyMaxPensionCap && config.maxPensionCap > 0
        ? Math.min(rawTotal, config.maxPensionCap)
        : rawTotal;
    const replacementPct = currentSalary > 0 ? (cappedTotal / currentSalary) * 100 : 0;

    return {
      pbu: 0,
      pc: 0,
      pap: 0,
      invalidezBenefit: rawTotal,
      rawTotal,
      finalTotal: cappedTotal,
      isCapped: config.applyMaxPensionCap && rawTotal > config.maxPensionCap,
      replacementPct,
      computablePre1994Years: 0,
      computablePost1994Years: 0,
      totalComputableYears: totalContributiveMonths / 12,
    };
  }

  // Años anteriores a julio 1994 (PC)
  const rawPre1994Years =
    config.pre1994YearsOverride !== null && config.pre1994YearsOverride !== ''
      ? Math.max(0, Number(config.pre1994YearsOverride) || 0)
      : pre1994Months / 12;

  // Años posteriores a julio 1994 (PAP)
  const rawPost1994Years = post1994Months / 12;

  // Tope legal de 35 años computables para PC + PAP (Art. 24 y 30 Ley 24.241)
  let computablePre1994Years = rawPre1994Years;
  let computablePost1994Years = rawPost1994Years;

  if (config.applyMaxYearsCap) {
    computablePre1994Years = Math.min(35, rawPre1994Years);
    const remainingCap = Math.max(0, 35 - computablePre1994Years);
    computablePost1994Years = Math.min(remainingCap, rawPost1994Years);
  }

  const pc = 0.015 * computablePre1994Years * avg120;
  const pap = 0.015 * computablePost1994Years * avg120;
  const rawTotal = pbu + pc + pap;

  const finalTotal =
    config.applyMaxPensionCap && config.maxPensionCap > 0
      ? Math.min(rawTotal, config.maxPensionCap)
      : rawTotal;

  const replacementPct = currentSalary > 0 ? (finalTotal / currentSalary) * 100 : 0;

  return {
    pbu,
    pc,
    pap,
    invalidezBenefit: 0,
    rawTotal,
    finalTotal,
    isCapped: config.applyMaxPensionCap && rawTotal > config.maxPensionCap,
    replacementPct,
    computablePre1994Years,
    computablePost1994Years,
    totalComputableYears: computablePre1994Years + computablePost1994Years,
  };
}

/**
 * Genera la proyección año a año desde `startYear` (2027) hasta `endYear` (2049),
 * evaluando antigüedad proyectada, edad al 31 de diciembre de cada año,
 * prorrateo actualizado y haber mensual estimado.
 */
export function buildAnnualProjection(periods, config, startYear = 2027, endYear = 2049) {
  const rows = [];

  for (let year = startYear; year <= endYear; year++) {
    // Evaluamos al 30 de septiembre (mes de cumpleaños por defecto) o fin de año (31/12)
    const evalDate = new Date(year, 11, 31);
    const stats = analyzeContributionPeriods(periods, evalDate, true);
    const ageMonths = calculateAgeInMonths(config.birthDate, evalDate);
    const ageYears = ageMonths / 12;

    const prorated = calculateProratedAgeLey20475(stats.rdMonths, stats.independentMonths);
    const meetsDiscapacidad =
      stats.totalContributiveMonths >= 240 && ageMonths >= prorated.proratedAgeMonths;
    const requiredAgeOrd = config.sex === 'F' ? 60 : 65;
    const meetsOrdinaria =
      stats.totalContributiveMonths >= 360 && ageYears >= requiredAgeOrd;

    const benefitSIPA = calculatePensionBenefit({
      totalContributiveMonths: stats.totalContributiveMonths,
      pre1994Months: stats.pre1994Months,
      post1994Months: stats.post1994Months,
      config,
      regime: REGIMES.DISCAPACIDAD,
    });

    const benefitInvalidez = calculatePensionBenefit({
      totalContributiveMonths: stats.totalContributiveMonths,
      pre1994Months: stats.pre1994Months,
      post1994Months: stats.post1994Months,
      config,
      regime: REGIMES.INVALIDEZ,
      invalidezRate: stats.contributedLast36 >= 30 || stats.totalContributiveMonths >= 360 ? 0.7 : 0.5,
    });

    rows.push({
      year,
      ageYears: Number(ageYears.toFixed(1)),
      totalMonths: stats.totalContributiveMonths,
      totalYears: Number((stats.totalContributiveMonths / 12).toFixed(1)),
      rdMonths: stats.rdMonths,
      independentMonths: stats.independentMonths,
      proratedAgeYears: Number(prorated.proratedAgeYears.toFixed(2)),
      meetsDiscapacidad,
      meetsOrdinaria,
      pbu: Math.round(benefitSIPA.pbu),
      pc: Math.round(benefitSIPA.pc),
      pap: Math.round(benefitSIPA.pap),
      estimatedPension: Math.round(benefitSIPA.finalTotal),
      replacementPct: Number(benefitSIPA.replacementPct.toFixed(1)),
      invalidezPension: Math.round(benefitInvalidez.finalTotal),
      invalidezPct: Number(benefitInvalidez.replacementPct.toFixed(1)),
      isCapped: benefitSIPA.isCapped,
    });
  }

  return rows;
}

/**
 * Genera el contenido CSV de la tabla de proyección anual listo para descargar.
 */
export function exportProjectionToCSV(projectionRows) {
  const headers = [
    'Año',
    'Edad (años)',
    'Aportes Totales (años)',
    'Aportes Totales (meses)',
    'Edad Prorrateada Ley 20.475',
    'Cumple Ley 20.475',
    'Cumple Ordinaria',
    'PBU (ARS)',
    'PC (ARS)',
    'PAP (ARS)',
    'Haber Mensual Estimado (ARS)',
    '% Reemplazo Salarial',
  ];

  const lines = [headers.join(',')];
  for (const r of projectionRows) {
    lines.push(
      [
        r.year,
        r.ageYears,
        r.totalYears,
        r.totalMonths,
        r.proratedAgeYears,
        r.meetsDiscapacidad ? 'Sí' : 'No',
        r.meetsOrdinaria ? 'Sí' : 'No',
        r.pbu,
        r.pc,
        r.pap,
        r.estimatedPension,
        `${r.replacementPct}%`,
      ].join(',')
    );
  }

  return lines.join('\n');
}

/**
 * Formatea un número como moneda argentina (ARS).
 */
export function formatARS(amount) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}
