import { BadRequestException } from '@nestjs/common';

const DECIMAL = /^-?\d+(\.\d+)?$/;

export function parseNumber(name: string, value: unknown): number {
  if (typeof value !== 'string' || !DECIMAL.test(value)) {
    throw new BadRequestException(`Query parameter "${name}" must be a number`);
  }
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    throw new BadRequestException(`Query parameter "${name}" must be a number`);
  }
  return parsed;
}
