import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Download, 
  FileText, 
  Table, 
  BarChart3, 
  CheckCircle,
  Clock,
  AlertCircle,
  Trash2
} from 'lucide-react';
import { ReportConfig, ReportFormat, ReportVariable } from '../../types/reports';
import { useReports, defaultReportVariables } from '../../hooks/useReports';

interface ReportsPanelProps {
  className?: string;
}

const ReportsPanel: React.FC<ReportsPanelProps> = ({ className = "" }) => {
  const { 
    reportJobs, 
    isGenerating, 
    generateReport, 
    downloadReport, 
    deleteReport,
    clearCompletedReports 
  } = useReports();

  const [variables, setVariables] = useState<ReportVariable[]>(defaultReportVariables);
  const [selectedFormat, setSelectedFormat] = useState<ReportFormat>('pdf');
  const [start, setStart] = useState(() => new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10));
  const [end, setEnd] = useState(() => new Date().toISOString().slice(0, 10));
  const [includeAnalysis, setIncludeAnalysis] = useState(true);
  const startDate = new Date(start);
  const endDate = new Date(end);
  const days = (endDate.getTime() - startDate.getTime()) / 86400000 + 1;
  const validRange = days >= 1 && days <= 366;

  // Formatos disponibles
  const formats: { value: ReportFormat; label: string; icon: React.ReactNode; description: string }[] = [
    { 
      value: 'pdf', 
      label: 'PDF', 
      icon: <FileText className="w-4 h-4" />, 
      description: 'Documento con tablas'
    },
    { 
      value: 'excel', 
      label: 'Excel', 
      icon: <Table className="w-4 h-4" />, 
      description: 'Hoja de cálculo para análisis' 
    },
    { 
      value: 'csv', 
      label: 'CSV', 
      icon: <BarChart3 className="w-4 h-4" />, 
      description: 'Datos tabulares simples' 
    }
  ];

  // Toggle variable selection
  const toggleVariable = useCallback((variableId: string) => {
    setVariables(prev => prev.map(v => 
      v.id === variableId ? { ...v, selected: !v.selected } : v
    ));
  }, []);

  // Generar reporte
  const handleGenerateReport = async () => {
    const selectedVariables = variables.filter(v => v.selected);
    if (selectedVariables.length === 0) {
      alert('Selecciona al menos una variable para el reporte');
      return;
    }

    const config: ReportConfig = {
      variables,
      format: selectedFormat,
      dateRange: { startDate, endDate },
      includeAnalysis
    };

    try {
      await generateReport(config);
    } catch (error) {
      console.error('Error generando reporte:', error);
      alert('Error al generar el reporte. Inténtalo de nuevo.');
    }
  };

  // Obtener icono de estado
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'generating':
        return <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const selectedCount = variables.filter(v => v.selected).length;

  return (
    <div className={`bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 ${className}`}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-slate-700">
        <div className="flex items-center gap-2 mb-2">
          <Download className="w-5 h-5 text-cyan-500" />
          <h3 className="font-semibold text-gray-800 dark:text-white">
            Sistema de Reportes
          </h3>
        </div>
        <p className="text-sm text-gray-600 dark:text-slate-400">
          Exporta datos simulados de las dos estaciones.
        </p>
      </div>

      <div className="p-4 space-y-6">
        {/* Selección de Variables */}
        <div>
          <h4 className="font-medium text-gray-800 dark:text-white mb-3 text-sm">
            Variables a Incluir ({selectedCount}/5)
          </h4>
          <div className="space-y-2">
            {variables.map(variable => (
              <label
                key={variable.id}
                className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700/50 cursor-pointer transition-colors"
              >
                <input
                  type="checkbox"
                  checked={variable.selected}
                  onChange={() => toggleVariable(variable.id)}
                  className="w-4 h-4 text-cyan-600 bg-gray-100 border-gray-300 rounded focus:ring-cyan-500 dark:focus:ring-cyan-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                />
                <span className="text-lg">{variable.icon}</span>
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-800 dark:text-white">
                    {variable.name}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-slate-400">
                    {variable.unit}
                  </div>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Línea separadora */}
        <div className="border-t border-gray-200 dark:border-slate-700"></div>

        {/* Formato de Reporte */}
        <div>
          <h4 className="font-medium text-gray-800 dark:text-white mb-3 text-sm">
            Formato de Salida
          </h4>
          <div className="grid grid-cols-3 gap-2">
            {formats.map(format => (
              <button
                key={format.value}
                onClick={() => setSelectedFormat(format.value)}
                className={`p-3 rounded-lg border text-center transition-all duration-200 ${
                  selectedFormat === format.value
                    ? 'border-cyan-500 bg-cyan-50 dark:bg-cyan-900/20 text-cyan-700 dark:text-cyan-300'
                    : 'border-gray-200 dark:border-slate-600 hover:border-gray-300 dark:hover:border-slate-500 text-gray-700 dark:text-slate-300'
                }`}
                title={format.description}
              >
                <div className="flex justify-center mb-1">
                  {format.icon}
                </div>
                <div className="text-xs font-medium">
                  {format.label}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Rango de Fechas */}
        <div>
          <h4 className="font-medium text-gray-800 dark:text-white mb-3 text-sm">
            Período de Datos
          </h4>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs text-gray-700 dark:text-slate-300">
              Fecha inicio
              <input type="date" value={start} onChange={event => setStart(event.target.value)}
                className="w-full mt-1 px-1 py-1.5 border dark:bg-slate-700 rounded-lg" />
            </label>
            <label className="text-xs text-gray-700 dark:text-slate-300">
              Fecha fin
              <input type="date" value={end} onChange={event => setEnd(event.target.value)}
                className="w-full mt-1 px-1 py-1.5 border dark:bg-slate-700 rounded-lg" />
            </label>
          </div>
          {!validRange && <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            Elige un período de entre 1 y 366 días.
          </p>}
        </div>
        <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-700 dark:text-slate-300">
          <input type="checkbox" checked={includeAnalysis} onChange={e => setIncludeAnalysis(e.target.checked)}
            className="w-4 h-4 text-cyan-600 rounded border-gray-300" />
          Incluir mínimo, promedio y máximo
        </label>

        {/* Botón Generar */}
        <button
          onClick={handleGenerateReport}
          disabled={isGenerating || !validRange || selectedCount === 0}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 disabled:from-gray-400 disabled:to-gray-500 text-white rounded-lg transition-all duration-200 font-medium shadow-lg hover:shadow-xl disabled:cursor-not-allowed"
        >
          {isGenerating ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Generando...</span>
            </>
          ) : (
            <>
              <FileText className="w-4 h-4" />
              <span>Generar reporte</span>
            </>
          )}
        </button>

        {/* Lista de Reportes */}
        {reportJobs.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-medium text-gray-800 dark:text-white text-sm">
                Reportes Recientes
              </h4>
              <button
                onClick={clearCompletedReports}
                className="text-xs text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-300"
              >
                Limpiar completados
              </button>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              <AnimatePresence>
                {reportJobs.map(job => (
                  <motion.div
                    key={job.id}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-slate-700/50 rounded-lg"
                  >
                    {getStatusIcon(job.status)}
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium text-gray-700 dark:text-slate-300 truncate">
                        {job.config.format.toUpperCase()} • {job.config.variables.filter(v => v.selected).length} variables
                      </div>
                      <div className="text-xs text-gray-500 dark:text-slate-400">
                        {job.createdAt.toLocaleTimeString('es-CL')}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      {job.status === 'completed' && (
                        <button
                          onClick={() => downloadReport(job.id)}
                          className="p-1 hover:bg-gray-200 dark:hover:bg-slate-600 rounded text-cyan-600 dark:text-cyan-400"
                          title="Descargar"
                        >
                          <Download className="w-3 h-3" />
                        </button>
                      )}
                      <button
                        onClick={() => deleteReport(job.id)}
                        className="p-1 hover:bg-gray-200 dark:hover:bg-slate-600 rounded text-red-500"
                        title="Eliminar"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportsPanel;
