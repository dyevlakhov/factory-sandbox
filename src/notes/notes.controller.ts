import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
} from '@nestjs/common';
import { type Note, NotesService } from './notes.service.js';

const MAX_TEXT_LENGTH = 500;

function parseText(body: unknown): string {
  const text = (body as { text?: unknown } | null | undefined)?.text;
  if (typeof text !== 'string') {
    throw new BadRequestException('"text" must be a string');
  }
  const trimmed = text.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_TEXT_LENGTH) {
    throw new BadRequestException(
      `"text" must be between 1 and ${MAX_TEXT_LENGTH} characters after trim`,
    );
  }
  return trimmed;
}

@Controller('notes')
export class NotesController {
  constructor(@Inject(NotesService) private readonly notes: NotesService) {}

  @Post()
  create(@Body() body: unknown): Note {
    return this.notes.create(parseText(body));
  }

  @Get(':id')
  get(@Param('id') id: string): Note {
    return this.notes.get(id);
  }
}
