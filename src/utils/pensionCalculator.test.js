import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_CONFIG,
  DEFAULT_PERIODS,
  PERIOD_TYPES,
  REGIMES,
  analyzeContributionPeriods,
  calculateProratedAgeLey20475,
  calculateEligibilityDates,
  calculatePensionBenefit,
  buildAnnualProjection,
  exportProjectionToCSV,
} from './pensionCalculator.js';

test('deduplicates overlapping Monotributo and Relación de Dependencia months', () => {
  const periods = [
    {
      id: '1',
      label: 'Monotributo',
      type: PERIOD_TYPES.MONOTRIBUTO,
      startDate: '2020-01-01',
      endDate: '2020-12-31',
      isCurrent: false,
    },
    {
      id: '2',
      label: 'Relación de Dependencia',
      type: PERIOD_TYPES.RELACION_DEPENDENCIA,
      startDate: '2020-07-01',
      endDate: '2021-06-30',
      isCurrent: false,
    },
  ];

  // 2020-01 a 2021-06 = 18 meses únicos (6 meses superpuestos: Jul-Dic 2020)
  const stats = analyzeContributionPeriods(periods, new Date(2022, 0, 1));
  assert.equal(stats.totalContributiveMonths, 18);
  assert.equal(stats.overlappedMonths, 6);
  // Los 6 superpuestos se asignan a RD (12 RD + 6 Mono)
  assert.equal(stats.rdMonths, 12);
  assert.equal(stats.independentMonths, 6);
});

test('calculates Ley 20.475 prorated age accurately', () => {
  // 100% RD -> 45 años
  assert.equal(calculateProratedAgeLey20475(240, 0).proratedAgeYears, 45);
  // 100% Monotributo -> 50 años
  assert.equal(calculateProratedAgeLey20475(0, 240).proratedAgeYears, 50);
  // 50% RD, 50% Monotributo -> 47.5 años
  assert.equal(calculateProratedAgeLey20475(120, 120).proratedAgeYears, 47.5);
});

test('calculates SIPA pension formula PBU + PC + PAP with 35-year cap', () => {
  const config = {
    ...DEFAULT_CONFIG,
    currentGrossSalary: 2000000,
    useCustomAvg120: false,
    pbu: 150000,
    applyMaxYearsCap: true,
    applyMaxPensionCap: false,
  };

  // 20 años post-1994 -> PAP = 1.5% * 20 * 2.000.000 = 600.000; Total = 750.000 (37.5%)
  const res20 = calculatePensionBenefit({
    totalContributiveMonths: 240,
    pre1994Months: 0,
    post1994Months: 240,
    config,
    regime: REGIMES.DISCAPACIDAD,
  });
  assert.equal(res20.pbu, 150000);
  assert.equal(res20.pc, 0);
  assert.equal(res20.pap, 600000);
  assert.equal(res20.finalTotal, 750000);
  assert.equal(res20.replacementPct, 37.5);

  // 40 años post-1994 con tope de 35 años -> PAP = 1.5% * 35 * 2.000.000 = 1.050.000
  const res40 = calculatePensionBenefit({
    totalContributiveMonths: 480,
    pre1994Months: 0,
    post1994Months: 480,
    config,
    regime: REGIMES.DISCAPACIDAD,
  });
  assert.equal(res40.computablePost1994Years, 35);
  assert.equal(res40.pap, 1050000);
});

test('builds annual projection 2027-2049 and exports CSV', () => {
  const projection = buildAnnualProjection(DEFAULT_PERIODS, DEFAULT_CONFIG, 2027, 2049);
  assert.equal(projection.length, 23);
  assert.equal(projection[0].year, 2027);
  assert.equal(projection[projection.length - 1].year, 2049);

  const csv = exportProjectionToCSV(projection);
  assert.ok(csv.startsWith('Año,Edad (años),'));
  assert.equal(csv.split('\n').length, 24);
});

test('computes eligibility dates for default user (born 28/09/1984)', () => {
  const elig = calculateEligibilityDates(DEFAULT_PERIODS, DEFAULT_CONFIG, new Date(2026, 11, 30));
  assert.ok(elig.todayStats.totalContributiveMonths >= 240);
  assert.ok(elig.discapacidad.proratedAgeYears > 45 && elig.discapacidad.proratedAgeYears < 46);
  assert.equal(elig.discapacidad.missingContributionMonths, 0);
  assert.ok(elig.discapacidad.missingAgeMonths > 0);
});
