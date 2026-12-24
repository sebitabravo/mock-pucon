import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useDashboard } from '../../contexts/useDashboard';
import { useOptimizedData, useOptimizedChartData, useOptimizedLatestData, useOptimizedMetrics, useOptimizedSparklineData, useOptimizedTemperatureData } from '../../hooks/useOptimizedData';
import DashboardGrid from '../dashboard/DashboardGrid';
import { LazyReportsPanel, LazyRioClaroStationsMap, LazyFullscreenChartModal } from './LazyComponents';
import { TEXTOS_INTERFACE } from '../../config/constants';
import { getMetricIcon } from '../../utils/metricUtils';

const MainContent: React.FC = () => {
  const { state, dispatch } = useDashboard();
  const { showReportsPanel, selectedMetric, timeRange, isFullscreen } = state;

  const panelRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const panel = panelRef.current;
    if (showReportsPanel) panel?.showModal();
    else panel?.close();
  }, [showReportsPanel]);

  // Hooks optimizados para datos
  const { fullData, isLoading } = useOptimizedData();
  const chartData = useOptimizedChartData(fullData, timeRange, isLoading, selectedMetric);
  const latestData = useOptimizedLatestData(fullData, isLoading);
  const metrics = useOptimizedMetrics(latestData);
  const sparklineData = useOptimizedSparklineData(fullData, selectedMetric, isLoading);
  const temperatureData = useOptimizedTemperatureData(fullData, isLoading);

  const metricConfig = {
    [selectedMetric]: {
      unit: TEXTOS_INTERFACE.metricas[selectedMetric].unidad,
      icon: getMetricIcon(selectedMetric),
      tooltip: TEXTOS_INTERFACE.metricas[selectedMetric].descripcion,
    }
  };

  return (
    <>
      {/* Panel de Reportes */}
      <dialog
        ref={panelRef}
        aria-label="Reportes"
        onCancel={() => dispatch({ type: 'TOGGLE_REPORTS' })}
        onClick={event => {
          if (event.target === event.currentTarget) dispatch({ type: 'TOGGLE_REPORTS' });
        }}
        className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-dvh w-96 max-w-full overflow-y-auto bg-white dark:bg-slate-900 shadow-xl backdrop:bg-black/50"
      >
        <div className="sticky top-0 z-10 flex justify-end bg-white dark:bg-slate-900">
          <button
            aria-label="Cerrar reportes"
            className="px-4 py-2 text-gray-600 dark:text-slate-300"
            onClick={() => dispatch({ type: 'TOGGLE_REPORTS' })}
          >
            ✕
          </button>
        </div>
        {showReportsPanel && <LazyReportsPanel />}
      </dialog>

      <DashboardGrid
        isLoading={isLoading}
        chartData={chartData}
        metrics={metrics}
        sparklineData={sparklineData}
        temperatureData={temperatureData}
        selectedMetric={selectedMetric}
        metricConfig={metricConfig[selectedMetric]}
      />

      {/* Mapa Climático */}
      <motion.div
        className="mt-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
      >
        <LazyRioClaroStationsMap />
      </motion.div>

      {/* Modal de Pantalla Completa */}
      <LazyFullscreenChartModal
        isOpen={isFullscreen}
        data={chartData}
        metric={selectedMetric}
        unit={metricConfig[selectedMetric].unit}
      />
    </>
  );
};

export default MainContent;