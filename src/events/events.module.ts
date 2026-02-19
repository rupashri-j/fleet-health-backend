import { Module } from '@nestjs/common';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';
import { DiagnosticEventEntity } from './entities/diagnostic-event.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([DiagnosticEventEntity])],
  controllers: [EventsController],
  providers: [EventsService]
})
export class EventsModule {}
