import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';

export interface Note {
  id: string;
  text: string;
  createdAt: string;
}

@Injectable()
export class NotesService {
  private readonly notes = new Map<string, Note>();

  create(text: string): Note {
    const note: Note = {
      id: randomUUID(),
      text,
      createdAt: new Date().toISOString(),
    };
    this.notes.set(note.id, note);
    return note;
  }

  get(id: string): Note {
    const note = this.notes.get(id);
    if (!note) {
      throw new NotFoundException(`Note "${id}" not found`);
    }
    return note;
  }
}
