import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { SumController } from './sum.controller.js';

describe('GET /sum (HTTP)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [SumController],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('returns 0.3 for 0.1 + 0.2', async () => {
    const res = await request(app.getHttpServer()).get('/sum?a=0.1&b=0.2').expect(200);
    expect(res.text).toBe('{"result":0.3}');
  });

  it('returns 200 with the sum', async () => {
    const res = await request(app.getHttpServer()).get('/sum?a=1&b=2').expect(200);
    expect(res.body).toEqual({ result: 3 });
  });

  it.each([
    ['a=0x10&b=1'],
    ['a=1&b=0b11'],
    ['a=1e3&b=1'],
    ['a=%201&b=1'],
    ['a=abc&b=1'],
    ['a=1'],
    ['a=&b=1'],
    ['a=Infinity&b=1'],
    ['a=1e308&b=1e308'],
    ['a=' + '9'.repeat(309) + '&b=1'],
  ])('returns 400 for %s', async (qs) => {
    await request(app.getHttpServer()).get(`/sum?${qs}`).expect(400);
  });

  it('returns 400 when the sum overflows to Infinity', async () => {
    const big = '1' + '0'.repeat(308);
    await request(app.getHttpServer())
      .get(`/sum?a=${big}&b=${big}`)
      .expect(400);
  });
});
