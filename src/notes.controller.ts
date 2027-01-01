import { BadRequestException, Controller, Get, Query } from '@nestjs/common';
import { type NotesPage, NotesService } from './notes.service.js';

const DEFAULT_LIMIT = 20;
const MIN_LIMIT = 1;
const MAX_LIMIT = 100;

function parseInteger(
  name: string,
  value: unknown,
  fallback: number,
  min: number,
  max: number,
): number {
  if (value === undefined) {
    return fallback;
  }
  if (typeof value !== 'string' || !/^\d+$/.test(value)) {
    throw new BadRequestException(
      `Query parameter "${name}" must be an integer`,
    );
  }
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < min || parsed > max) {
    throw new BadRequestException(
      `Query parameter "${name}" must be between ${min} and ${max}`,
    );
  }
  return parsed;
}

@Controller('notes')
export class NotesController {
  constructor(private readonly notes: NotesService) {}

  @Get()
  list(
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ): NotesPage {
    return this.notes.list(
      parseInteger('limit', limit, DEFAULT_LIMIT, MIN_LIMIT, MAX_LIMIT),
      parseInteger('offset', offset, 0, 0, Number.MAX_SAFE_INTEGER),
    );
  }
}
