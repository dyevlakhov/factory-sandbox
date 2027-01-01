import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { NotesController } from './notes.controller.js';
import { NotesService } from './notes.service.js';

describe('notes (HTTP)', () => {
  let app: INestApplication<App>;
  const http = () => request(app.getHttpServer());

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [NotesController],
      providers: [NotesService],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('creates a note with version 1', async () => {
    const res = await http().post('/notes').send({ text: 'hi' }).expect(201);
    expect(res.body).toEqual({ id: 1, text: 'hi', version: 1 });
  });

  it('PATCH returns 200 with version incremented', async () => {
    await http().post('/notes').send({ text: 'a' });
    const res = await http()
      .patch('/notes/1')
      .send({ text: 'b', version: 1 })
      .expect(200);
    expect(res.body).toEqual({ id: 1, text: 'b', version: 2 });
    const got = await http().get('/notes/1').expect(200);
    expect(got.body).toEqual({ id: 1, text: 'b', version: 2 });
  });

  it('second update with the same version gets 409 and changes nothing', async () => {
    await http().post('/notes').send({ text: 'a' });
    await http().patch('/notes/1').send({ text: 'b', version: 1 }).expect(200);
    await http().patch('/notes/1').send({ text: 'c', version: 1 }).expect(409);
    const got = await http().get('/notes/1').expect(200);
    expect(got.body).toEqual({ id: 1, text: 'b', version: 2 });
  });

  it('concurrent updates with the same version: one 200, one 409', async () => {
    await http().post('/notes').send({ text: 'a' });
    const [r1, r2] = await Promise.all([
      http().patch('/notes/1').send({ text: 'x', version: 1 }),
      http().patch('/notes/1').send({ text: 'y', version: 1 }),
    ]);
    expect([r1.status, r2.status].sort((a, b) => a - b)).toEqual([200, 409]);
    const got = await http().get('/notes/1').expect(200);
    expect(got.body.version).toBe(2);
  });

  it.each([
    ['missing version', { text: 'b' }],
    ['string version', { text: 'b', version: '1' }],
    ['float version', { text: 'b', version: 1.5 }],
    ['null version', { text: 'b', version: null }],
    ['missing text', { version: 1 }],
    ['empty text', { text: '   ', version: 1 }],
    ['non-string text', { text: 5, version: 1 }],
    ['too long text', { text: 'a'.repeat(1001), version: 1 }],
  ])('returns 400 for %s and changes nothing', async (_name, body) => {
    await http().post('/notes').send({ text: 'a' });
    await http().patch('/notes/1').send(body).expect(400);
    const got = await http().get('/notes/1').expect(200);
    expect(got.body).toEqual({ id: 1, text: 'a', version: 1 });
  });

  it('returns 400 when body is absent', async () => {
    await http().post('/notes').send({ text: 'a' });
    await http().patch('/notes/1').expect(400);
  });

  it('returns 404 for a missing note', async () => {
    await http().patch('/notes/99').send({ text: 'b', version: 1 }).expect(404);
    await http()
      .patch('/notes/abc')
      .send({ text: 'b', version: 1 })
      .expect(404);
  });

  it('rejects invalid text on create', async () => {
    await http().post('/notes').send({ text: '' }).expect(400);
  });
});
