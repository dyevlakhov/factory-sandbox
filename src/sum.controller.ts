import { BadRequestException, Controller, Get, Query } from '@nestjs/common';

const DECIMAL = /^-?\d+(\.\d+)?$/;

function parseNumber(name: string, value: unknown): number {
  if (typeof value !== 'string' || !DECIMAL.test(value)) {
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
    const result = parseNumber('a', a) + parseNumber('b', b);
    if (!Number.isFinite(result)) {
      throw new BadRequestException('Sum is out of range');
    }
    return { result };
  }
}
