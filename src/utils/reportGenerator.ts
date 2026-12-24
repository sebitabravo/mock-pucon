import type { ReportConfig } from '../types/reports';

const DAY = 86_400_000;
const baseline: Record<string, (day: number) => number> = {
  flujo: day => 100 + 15 * Math.sin(day / 10),
  nivel: day => 2.5 + 0.5 * Math.cos(day / 8),
  caudal: day => 1500 + 200 * Math.sin(day / 12),
  velocidad: day => 1.8 + 0.3 * Math.cos(day / 6),
  temperatura: day => 12.5 + 3 * Math.sin(day / 15)
};

const round = (n: number) => Math.round(n * 100) / 100;

// Usamos fechas de calendario UTC para que un cambio de hora en Chile no repita días.
// La misma fecha produce los mismos datos de demostración en los tres formatos.
export function reportRows(config: ReportConfig) {
  const { startDate, endDate } = config.dateRange;
  const start = Math.floor(startDate.getTime() / DAY);
  const days = Math.floor(endDate.getTime() / DAY) - start + 1;
  const selected = config.variables.filter(variable => variable.selected);
  if (!selected.length) throw new Error('Selecciona al menos una variable.');
  if (!Number.isFinite(days) || days < 1 || days > 366) {
    throw new Error('Elige un período de entre 1 y 366 días.');
  }

  const headers = ['Origen', 'Fecha', 'Variable', 'Unidad', 'Estación 1', 'Estación 2'];
  const details: (string | number)[][] = [];
  const summary: (string | number)[][] = [];
  for (const variable of selected) {
    const series = Array.from({ length: days }, (_, index) => {
      const day = start + index;
      const date = new Date(day * DAY).toISOString().slice(0, 10);
      const value = baseline[variable.id](day);
      const pair = [round(value), round(value * 1.05)];
      details.push(['Simulación', date, variable.name, variable.unit, ...pair]);
      return pair;
    });
    if (config.includeAnalysis) {
      for (const stat of ['Mínimo', 'Promedio', 'Máximo']) {
        const values = [0, 1].map(station => {
          const points = series.map(row => row[station]);
          if (stat === 'Mínimo') return Math.min(...points);
          if (stat === 'Máximo') return Math.max(...points);
          return round(points.reduce((sum, value) => sum + value, 0) / days);
        });
        summary.push(['Simulación', stat, variable.name, variable.unit, ...values]);
      }
    }
  }
  return { headers, details, summary };
}

export async function createReport(config: ReportConfig): Promise<Blob> {
  const { headers, details, summary } = reportRows(config);
  const summaryHeaders = ['Origen', 'Estadística', ...headers.slice(2)];
  if (config.format === 'pdf') {
    const [{ jsPDF }, { autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')]);
    const pdf = new jsPDF();
    pdf.setFontSize(16);
    pdf.text('Río Claro - Pucón | Datos simulados', 14, 17);
    pdf.setFontSize(10);
    pdf.text([config.dateRange.startDate, config.dateRange.endDate]
      .map(d => d.toISOString().slice(0, 10)).join(' al '), 14, 24);
    const styles = { fontSize: 9 };
    const headStyles = { fillColor: '#0e7490' };
    if (summary.length) {
      autoTable(pdf, { head: [summaryHeaders], body: summary, startY: 30, styles, headStyles });
    }
    autoTable(pdf, { head: [headers], body: details, startY: summary.length ? undefined : 30, styles, headStyles });
    return pdf.output('blob');
  }
  if (config.format === 'excel') {
    const { default: write } = await import('write-excel-file/browser');
    const sheets = [{ sheet: 'Simulación', data: [headers, ...details] }];
    if (summary.length) sheets.push({ sheet: 'Resumen', data: [summaryHeaders, ...summary] });
    return write(sheets).toBlob();
  }
  const { default: Papa } = await import('papaparse');
  const rows = [['Origen', 'Fecha o estadística', ...headers.slice(2)], ...details, ...summary];
  return new Blob(['\uFEFF', Papa.unparse(rows, { escapeFormulae: true })], { type: 'text/csv;charset=utf-8' });
}
