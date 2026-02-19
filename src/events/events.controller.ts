import { Controller, Get, Query } from '@nestjs/common';
import { QueryEventsDto } from './dto/query-events.dto';
import { EventsService } from './events.service';

@Controller('events')
export class EventsController {
    constructor(private eventsService: EventsService) { }


    @Get()
    getEvents(@Query() query: QueryEventsDto) {
        return this.eventsService.query(query);
    }



    @Get('aggregate/errors-per-vehicle')
    getErrorsPerVehicle(
        @Query('from') from?: string,
        @Query('to') to?: string,
    ) {
        return this.eventsService.aggregateErrorsPerVehicle(from, to);
    }


    @Get('aggregate/top-codes')
    getTopCodes(@Query('limit') limit?: number) {
        return this.eventsService.aggregateTopCodes(limit);
    }

    @Get('aggregate/critical')
    getCritical() {
        return this.eventsService.getCriticalVehicles();
    }

}
