import { v4 as uuid } from 'uuid';
import { DiagnosticEvent } from '../models/diagnostic-event.model';

export function parseLogLine(line: string): DiagnosticEvent | null {
  const regex =
    /\[(.*?)\] \[VEHICLE_ID:(.*?)\] \[(.*?)\] \[CODE:(.*?)\] \[(.*?)\]/;

  const match = line.match(regex);

  if (!match) return null;

  return {
    id: uuid(),
    timestamp: new Date(match[1]),
    vehicleId: match[2],
    level: match[3] as any,
    code: match[4],
    message: match[5],
  };
}
