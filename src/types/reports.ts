// Tipos para el sistema de reportes
export interface ReportVariable {
  id: string;
  name: string;
  unit: string;
  selected: boolean;
  icon: string;
}

export type ReportFormat = 'pdf' | 'excel' | 'csv';

export interface DateRange {
  startDate: Date;
  endDate: Date;
}

export interface ReportConfig {
  variables: ReportVariable[];
  format: ReportFormat;
  dateRange: DateRange;
  includeAnalysis: boolean;
}

export interface ReportJob {
  id: string;
  config: ReportConfig;
  status: 'pending' | 'generating' | 'completed' | 'error';
  createdAt: Date;
  completedAt?: Date;
  file?: Blob;
  error?: string;
}
