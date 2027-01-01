import { Injectable } from '@nestjs/common';

export interface Note {
  id: number;
  text: string;
  createdAt: Date;
}

export interface NotesPage {
  items: Note[];
  total: number;
}

@Injectable()
export class NotesService {
  private readonly notes: Note[] = [];
  private nextId = 1;

  add(text: string, createdAt: Date = new Date()): Note {
    const note: Note = { id: this.nextId++, text, createdAt };
    this.notes.push(note);
    return note;
  }

  /** Newest first; ties on createdAt are broken by id (descending) so order is stable. */
  list(limit: number, offset: number): NotesPage {
    const sorted = [...this.notes].sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id,
    );
    return {
      items: sorted.slice(offset, offset + limit),
      total: sorted.length,
    };
  }
}
