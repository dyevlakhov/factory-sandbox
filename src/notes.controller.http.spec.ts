import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { NotesController } from './notes.controller.js';
import { NotesService } from './notes.service.js';

describe('GET /notes (HTTP)', () => {
  let app: INestApplication<App>;
  let service: NotesService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [NotesController],
      providers: [NotesService],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
    service = moduleRef.get(NotesService);
  });

  afterEach(async () => {
    await app.close();
  });

  const seed = (n: number) => {
    for (let i = 1; i <= n; i++) {
      service.add(`note ${i}`, new Date(2024, 0, i));
    }
  };

  it('returns an empty page when there are no notes', async () => {
    const res = await request(app.getHttpServer()).get('/notes').expect(200);
    expect(res.body).toEqual({ items: [], total: 0 });
  });

  it('defaults to limit 20 and offset 0, newest first', async () => {
    seed(25);
    const res = await request(app.getHttpServer()).get('/notes').expect(200);
    expect(res.body.total).toBe(25);
    expect(res.body.items).toHaveLength(20);
    expect(res.body.items[0].text).toBe('note 25');
    expect(res.body.items[19].text).toBe('note 6');
  });

  it('honours limit and offset', async () => {
    seed(10);
    const res = await request(app.getHttpServer())
      .get('/notes?limit=3&offset=2')
      .expect(200);
    expect(res.body.items.map((n: { text: string }) => n.text)).toEqual([
      'note 8',
      'note 7',
      'note 6',
    ]);
    expect(res.body.total).toBe(10);
  });

  it('accepts the boundary limits 1 and 100', async () => {
    seed(3);
    const one = await request(app.getHttpServer())
      .get('/notes?limit=1')
      .expect(200);
    expect(one.body.items).toHaveLength(1);
    await request(app.getHttpServer()).get('/notes?limit=100').expect(200);
  });

  it('returns empty items with the real total when offset is beyond the end', async () => {
    seed(5);
    const res = await request(app.getHttpServer())
      .get('/notes?offset=50')
      .expect(200);
    expect(res.body).toEqual({ items: [], total: 5 });
  });

  it('orders notes with equal createdAt stably (newest insert first)', async () => {
    const same = new Date('2024-01-01T00:00:00Z');
    service.add('a', same);
    service.add('b', same);
    service.add('c', same);
    const texts = async (qs: string) =>
      (
        await request(app.getHttpServer()).get(`/notes?${qs}`).expect(200)
      ).body.items.map((n: { text: string }) => n.text);
    expect(await texts('')).toEqual(['c', 'b', 'a']);
    expect(await texts('')).toEqual(['c', 'b', 'a']);
    expect([
      ...(await texts('limit=1&offset=0')),
      ...(await texts('limit=1&offset=1')),
      ...(await texts('limit=1&offset=2')),
    ]).toEqual(['c', 'b', 'a']);
  });

  it.each([
    ['limit=0'],
    ['limit=101'],
    ['limit=-1'],
    ['limit=1.5'],
    ['limit=abc'],
    ['limit='],
    ['limit=1e1'],
    ['offset=-1'],
    ['offset=1.5'],
    ['offset=abc'],
    ['offset='],
    ['limit=10&offset=x'],
  ])('returns 400 for %s', async (qs) => {
    await request(app.getHttpServer()).get(`/notes?${qs}`).expect(400);
  });
});
