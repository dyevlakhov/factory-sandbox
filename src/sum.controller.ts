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

function decimalPlaces(value: string): number {
  const dot = value.indexOf('.');
  return dot === -1 ? 0 : value.length - dot - 1;
}

@Controller('sum')
export class SumController {
  @Get()
  sum(@Query('a') a?: string, @Query('b') b?: string): { result: number } {
    const x = parseNumber('a', a);
    const y = parseNumber('b', b);
    let result = x + y;
    if (!Number.isFinite(result)) {
      throw new BadRequestException('Sum is out of range');
    }
    // Round away binary floating point noise (0.1 + 0.2): an exact decimal sum
    // never has more decimal places than the more precise operand.
    const places = Math.min(100, Math.max(decimalPlaces(a as string), decimalPlaces(b as string)));
    if (places > 0) {
      result = Number(result.toFixed(places));
    }
    return { result };
  }
}
