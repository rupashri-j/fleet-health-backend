import { Type } from 'class-transformer';
import { IsOptional, IsString, IsDateString, IsEnum, IsInt, Min } from 'class-validator';

export class QueryEventsDto {
  @IsOptional()
  @IsString()
  vehicle?: string;

  @IsOptional()
  @IsString()
  code?: string;

  @IsOptional()
  @IsEnum(['INFO', 'WARN', 'ERROR'])
  level?: 'INFO' | 'WARN' | 'ERROR';

  @IsOptional()
  @IsDateString()
  from?: string;

  @IsOptional()
  @IsDateString()
  to?: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit: number = 20;
}
