import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

export interface Note {
  id: number;
  text: string;
  version: number;
}

export const MAX_TEXT_LENGTH = 1000;

export function validateText(value: unknown): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new BadRequestException('"text" must be a non-empty string');
  }
  if (value.length > MAX_TEXT_LENGTH) {
    throw new BadRequestException(
      `"text" must be at most ${MAX_TEXT_LENGTH} characters`,
    );
  }
  return value;
}

@Injectable()
export class NotesService {
  private readonly notes = new Map<number, Note>();
  private nextId = 1;

  create(text: unknown): Note {
    const note: Note = {
      id: this.nextId++,
      text: validateText(text),
      version: 1,
    };
    this.notes.set(note.id, note);
    return { ...note };
  }

  get(id: number): Note {
    const note = this.notes.get(id);
    if (!note) throw new NotFoundException(`Note ${id} not found`);
    return { ...note };
  }

  update(id: number, text: unknown, version: unknown): Note {
    if (typeof version !== 'number' || !Number.isInteger(version)) {
      throw new BadRequestException('"version" must be an integer');
    }
    const validText = validateText(text);
    const note = this.notes.get(id);
    if (!note) throw new NotFoundException(`Note ${id} not found`);
    if (note.version !== version) {
      throw new ConflictException('Note has been modified; version is stale');
    }
    // Synchronous check-and-set: no await between compare and write.
    note.text = validText;
    note.version += 1;
    return { ...note };
  }
}
