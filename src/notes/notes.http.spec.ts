import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { NotesModule } from './notes.module.js';

describe('notes (HTTP)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [NotesModule],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /notes returns 201 and GET /notes/:id returns 200', async () => {
    const created = await request(app.getHttpServer())
      .post('/notes')
      .send({ text: '  hello  ' })
      .expect(201);
    expect(created.body).toEqual({
      id: expect.any(String),
      text: 'hello',
      createdAt: expect.any(String),
    });
    expect(Number.isNaN(Date.parse(created.body.createdAt))).toBe(false);

    const fetched = await request(app.getHttpServer())
      .get(`/notes/${created.body.id}`)
      .expect(200);
    expect(fetched.body).toEqual(created.body);
  });

  it('accepts text of exactly 500 characters after trim', async () => {
    await request(app.getHttpServer())
      .post('/notes')
      .send({ text: ` ${'a'.repeat(500)} ` })
      .expect(201);
  });

  it.each([
    ['missing text', {}],
    ['non-string text', { text: 42 }],
    ['empty text', { text: '' }],
    ['whitespace-only text', { text: '   ' }],
    ['text over 500 characters', { text: 'a'.repeat(501) }],
  ])('POST /notes returns 400 for %s', async (_name, body) => {
    await request(app.getHttpServer()).post('/notes').send(body).expect(400);
  });

  it('POST /notes returns 400 without a body', async () => {
    await request(app.getHttpServer()).post('/notes').expect(400);
  });

  it('GET /notes/:id returns 404 for an unknown id', async () => {
    await request(app.getHttpServer()).get('/notes/unknown').expect(404);
  });
});
