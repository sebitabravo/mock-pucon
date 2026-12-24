import { Waves, Droplets } from 'lucide-react';

// Tooltip Personalizado para Gráficos
export default function CustomChartTooltip({ active, payload, label, unit }: {
  active?: boolean;
  label?: number | string;
  unit: string;
  payload?: ReadonlyArray<{ color?: string; dataKey?: string; value: number }>;
}) {
  if (active && label !== undefined && payload && payload.length) {
    return (
      <div className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-md border border-gray-200 dark:border-slate-700 rounded-lg p-3 shadow-xl max-w-xs">
        <p className="text-gray-600 dark:text-slate-400 text-xs font-medium mb-2 text-center">
          {new Date(label).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })}
        </p>
        <div className="flex items-center justify-between gap-4">
          {payload.map((entry, index) => (
            <div key={index} className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: entry.color }}
              >
                {entry.dataKey === 'station1' ? (
                  <Waves className="w-2 h-2 text-white" />
                ) : (
                  <Droplets className="w-2 h-2 text-white" />
                )}
              </div>
              <div className="text-center">
                <p className="text-xs text-gray-500 dark:text-slate-400">
                  {entry.dataKey === 'station1' ? 'E1' : 'E2'}
                </p>
                <p className="text-sm font-bold text-gray-900 dark:text-white">
                  {entry.value.toFixed(1)} <span className="text-xs font-normal text-gray-500 dark:text-slate-400">{unit || ''}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
}
