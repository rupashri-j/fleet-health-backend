import { Entity, Column, PrimaryGeneratedColumn, Index } from 'typeorm';

export type Severity = 'INFO' | 'WARN' | 'ERROR';

@Entity('diagnostic_events')
export class DiagnosticEventEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column()
  vehicleId: string;

  @Index()
  @Column()
  code: string;

  @Index()
  @Column()
  level: Severity;

  @Index()
  @Column()
  timestamp: Date;

  @Column()
  message: string;
}
