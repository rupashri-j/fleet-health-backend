export type Severity = 'INFO' | 'WARN' | 'ERROR';

export interface DiagnosticEvent {
  id: string;
  timestamp: Date;
  vehicleId: string;
  level: Severity;
  code: string;
  message: string;
}
