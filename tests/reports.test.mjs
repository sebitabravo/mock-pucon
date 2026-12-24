import test from 'node:test';
import assert from 'node:assert/strict';
import { reportRows, createReport } from '../src/utils/reportGenerator.ts';

function config(from = '2026-09-05', to = '2026-09-07') {
  return {
    dateRange: { startDate: new Date(from), endDate: new Date(to) },
    format: 'csv',
    variables: [
      { id: 'flujo', name: 'Flujo', unit: 'm³/s', selected: true },
      { id: 'nivel', name: 'Nivel', unit: 'm', selected: false }
    ],
    includeAnalysis: true
  };
}

test('un día de calendario por fila incluso en un cambio de hora', () => {
  const { details } = reportRows(config());
  assert.deepEqual(details.map(row => row[1]), ['2026-09-05', '2026-09-06', '2026-09-07']);
  assert(details.every(row => row[0] === 'Simulación' && row[2] === 'Flujo'));
  assert.deepEqual(details, reportRows({ ...config(), format: 'excel' }).details);
});

test('las estadísticas se calculan con los mismos datos que se exportan', () => {
  const { details, summary } = reportRows(config());
  for (const i of [4, 5]) {
    const values = details.map(row => row[i]);
    assert.equal(summary[0][i], Math.min(...values));
    assert.equal(summary[1][i], Math.round(values.reduce((a, b) => a + b) / values.length * 100) / 100);
    assert.equal(summary[2][i], Math.max(...values));
  }
});

test('respeta un rango de un día y el resumen opcional', async () => {
  const file = await createReport({ ...config('2026-12-14', '2026-12-14'), includeAnalysis: false });
  const text = await file.text();
  assert.equal(text.split(/\r?\n/).length, 2);
  assert(text.includes('Simulación,2026-12-14,Flujo'));
  assert(!text.includes('Promedio'));
});

test('evita exportaciones vacías o sin un intervalo válido', () => {
  assert.throws(() => reportRows({ ...config(), variables: [] }));
  for (const value of ['', '2026-09-12', '2000-01-01']) assert.throws(() => reportRows(config(value)));
});
