import React, { createContext, useReducer, ReactNode } from 'react';
import { MetricDataPoint, MetricType, TimeRange } from '../types';

// Estado del dashboard
interface DashboardState {
  selectedMetric: MetricType;
  timeRange: TimeRange;
  isAsideCollapsed: boolean;
  isFullscreen: boolean;
  showReportsPanel: boolean;
  data: MetricDataPoint[];
  isLoading: boolean;
}

// Acciones del dashboard
type DashboardAction =
  | { type: 'SET_METRIC'; payload: MetricType }
  | { type: 'SET_TIME_RANGE'; payload: TimeRange }
  | { type: 'TOGGLE_ASIDE' }
  | { type: 'TOGGLE_FULLSCREEN' }
  | { type: 'TOGGLE_REPORTS' }
  | { type: 'SET_DATA'; payload: MetricDataPoint[] }
  | { type: 'SET_LOADING'; payload: boolean };

// Estado inicial
const initialState: DashboardState = {
  selectedMetric: 'flujo',
  timeRange: '30m',
  isAsideCollapsed: false,
  isFullscreen: false,
  showReportsPanel: false,
  data: [],
  isLoading: true,
};

// Reducer
function dashboardReducer(state: DashboardState, action: DashboardAction): DashboardState {
  switch (action.type) {
    case 'SET_METRIC':
      return { ...state, selectedMetric: action.payload };
    case 'SET_TIME_RANGE':
      return { ...state, timeRange: action.payload };
    case 'TOGGLE_ASIDE':
      return { ...state, isAsideCollapsed: !state.isAsideCollapsed };
    case 'TOGGLE_FULLSCREEN':
      return { ...state, isFullscreen: !state.isFullscreen };
    case 'TOGGLE_REPORTS':
      return { ...state, showReportsPanel: !state.showReportsPanel };
    case 'SET_DATA':
      return { ...state, data: action.payload };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    default:
      return state;
  }
}

// Contexto
export const DashboardContext = createContext<{
  state: DashboardState;
  dispatch: React.Dispatch<DashboardAction>;
} | null>(null);

// Provider
export const DashboardProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(dashboardReducer, initialState);

  // Función para calcular métricas basadas en los datos
  return (
    <DashboardContext.Provider value={{ state, dispatch }}>
      {children}
    </DashboardContext.Provider>
  );
};
