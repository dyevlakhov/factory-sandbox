import { BadRequestException, Controller, Get, Query } from '@nestjs/common';

function parseNumber(name: string, value: unknown): number {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new BadRequestException(`Query parameter "${name}" must be a number`);
  }
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    throw new BadRequestException(`Query parameter "${name}" must be a number`);
  }
  return parsed;
}

@Controller('sum')
export class SumController {
  @Get()
  sum(@Query('a') a?: string, @Query('b') b?: string): { result: number } {
    return { result: parseNumber('a', a) + parseNumber('b', b) };
  }
}
