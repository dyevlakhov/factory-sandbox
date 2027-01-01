import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { type Note, NotesService } from './notes.service.js';

function parseId(raw: string): number {
  if (!/^[1-9]\d*$/.test(raw)) throw new NotFoundException('Note not found');
  return Number(raw);
}

@Controller('notes')
export class NotesController {
  constructor(private readonly notes: NotesService) {}

  @Post()
  create(@Body() body?: { text?: unknown }): Note {
    return this.notes.create(body?.text);
  }

  @Get(':id')
  get(@Param('id') id: string): Note {
    return this.notes.get(parseId(id));
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() body?: { text?: unknown; version?: unknown },
  ): Note {
    return this.notes.update(parseId(id), body?.text, body?.version);
  }
}
