import { Injectable } from "@nestjs/common";
import { DiagnosticEvent } from "./models/diagnostic-event.model";
import { parseLogLine } from "./parser/log-parser";
import { QueryEventsDto } from "./dto/query-events.dto";
import { InjectRepository } from "@nestjs/typeorm";
import { DiagnosticEventEntity } from "./entities/diagnostic-event.entity";
import { Repository } from "typeorm";

@Injectable()
export class EventsService {
	private events: DiagnosticEvent[] = [];

	constructor(
		@InjectRepository(DiagnosticEventEntity)
		private readonly repo: Repository<DiagnosticEventEntity>,
	) {

		this.seed();

	}

	async seed() {
		const count = await this.repo.count();
		if (count > 0) return;

		const logs = [
			"[2025-07-24 14:21:08] [VEHICLE_ID:1234] [ERROR] [CODE:U0420] [Steering angle sensor malfunction]",
			"[2025-07-24 14:21:10] [VEHICLE_ID:5678] [WARN] [CODE:P0300] [Random misfire detected]",
		];

		for (const line of logs) {
			const parsed = parseLogLine(line);
			if (parsed) {
				await this.repo.save(parsed);
			}
		}
	}

	getAll(): DiagnosticEvent[] {
		return this.events;
	}

	add(event: DiagnosticEvent) {
		this.events.push(event);
	}
	async query(filters: QueryEventsDto) {
		const qb = this.repo.createQueryBuilder('event');

		if (filters.vehicle) {
			qb.andWhere('event.vehicleId = :vehicle', {
				vehicle: filters.vehicle,
			});
		}

		if (filters.code) {
			qb.andWhere('event.code = :code', {
				code: filters.code,
			});
		}

		if (filters.level) {
			qb.andWhere('event.level = :level', {
				level: filters.level,
			});
		}

		if (filters.from) {
			qb.andWhere('event.timestamp >= :from', {
				from: filters.from,
			});
		}

		if (filters.to) {
			qb.andWhere('event.timestamp <= :to', {
				to: filters.to,
			});
		}

		const page = filters.page ?? 1;
		const limit = filters.limit ?? 20;

		qb.skip((page - 1) * limit).take(limit);

		const [data, total] = await qb.getManyAndCount();

		return {
			data,
			total,
			page,
			limit,
		};
	}



async aggregateErrorsPerVehicle(from?: string, to?: string) {
  const qb = this.repo
    .createQueryBuilder('event')
    .select('event.vehicleId', 'vehicleId')
    .addSelect('COUNT(*)', 'errorCount')
    .where('event.level = :level', { level: 'ERROR' })
    .groupBy('event.vehicleId');

  if (from) qb.andWhere('event.timestamp >= :from', { from });
  if (to) qb.andWhere('event.timestamp <= :to', { to });

  return qb.getRawMany();
}


async aggregateTopCodes(limit = 5) {
  return this.repo
    .createQueryBuilder('event')
    .select('event.code', 'code')
    .addSelect('COUNT(*)', 'count')
    .where('event.level = :level', { level: 'ERROR' })
    .groupBy('event.code')
    .orderBy('count', 'DESC')
    .limit(limit)
    .getRawMany();
}


	getCriticalVehicles() {
		const now = new Date();
		const fifteenMinutesAgo = new Date(now.getTime() - 15 * 60 * 1000);

		const recentErrors = this.events.filter(e =>
			e.level === 'ERROR' && e.timestamp >= fifteenMinutesAgo
		);

		const map = new Map<string, number>();

		recentErrors.forEach(e => {
			map.set(e.vehicleId, (map.get(e.vehicleId) || 0) + 1);
		});

		return Array.from(map.entries())
			.filter(([_, count]) => count >= 3)
			.map(([vehicleId, count]) => ({
				vehicleId,
				errorCount: count,
				status: 'CRITICAL',
			}));
	}

}
