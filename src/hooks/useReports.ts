import { useState, useCallback } from 'react';
import { ReportConfig, ReportJob, ReportVariable } from '../types/reports';
import { createReport } from '../utils/reportGenerator';

// Variables disponibles para reportes
export const defaultReportVariables: ReportVariable[] = [
  { id: 'flujo', name: 'Flujo', unit: 'm³/s', selected: true, icon: '🌊' },
  { id: 'nivel', name: 'Nivel', unit: 'm', selected: true, icon: '📊' },
  { id: 'caudal', name: 'Caudal', unit: 'L/s', selected: false, icon: '💧' },
  { id: 'velocidad', name: 'Velocidad', unit: 'm/s', selected: false, icon: '💨' },
  { id: 'temperatura', name: 'Temperatura', unit: '°C', selected: false, icon: '🌡️' }
];

export const useReports = () => {
  const [reportJobs, setReportJobs] = useState<ReportJob[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  // Generar reporte
  const generateReport = useCallback(async (config: ReportConfig): Promise<string> => {
    const jobId = `report_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const newJob: ReportJob = {
      id: jobId,
      config,
      status: 'generating',
      createdAt: new Date()
    };

    setReportJobs(prev => [newJob, ...prev].slice(0, 5));
    setIsGenerating(true);

    try {
      const file = await createReport(config);
      setReportJobs(prev => prev.map(job =>
        job.id === jobId
          ? { ...job, status: 'completed' as const, completedAt: new Date(), file }
          : job
      ));

      return jobId;
    } catch (error) {
      setReportJobs(prev => prev.map(job => 
        job.id === jobId 
          ? { ...job, status: 'error', error: error instanceof Error ? error.message : 'Error desconocido' }
          : job
      ));
      throw error;
    } finally {
      setIsGenerating(false);
    }
  }, []);

  // Descargar reporte
  const downloadReport = useCallback((jobId: string) => {
    const job = reportJobs.find(j => j.id === jobId);
    if (job?.file) {
      const url = URL.createObjectURL(job.file);
      const extension = job.config.format === 'excel' ? 'xlsx' : job.config.format;
      const link = document.createElement('a');
      link.href = url;
      link.download = `simulacion_rio_claro_${job.createdAt.toISOString().split('T')[0]}.${extension}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
    }
  }, [reportJobs]);

  // Eliminar reporte
  const deleteReport = useCallback((jobId: string) => {
    setReportJobs(prev => prev.filter(job => job.id !== jobId));
  }, []);

  // Limpiar reportes completados
  const clearCompletedReports = useCallback(() => {
    setReportJobs(prev => prev.filter(job => job.status !== 'completed'));
  }, []);

  return {
    reportJobs,
    isGenerating,
    generateReport,
    downloadReport,
    deleteReport,
    clearCompletedReports,
    defaultReportVariables
  };
};
