import { BadRequestException } from '@nestjs/common';
import { SumController } from './sum.controller.js';

describe('SumController', () => {
  const controller = new SumController();

  it('returns the sum of two integers', () => {
    expect(controller.sum('1', '2')).toEqual({ result: 3 });
  });

  it('supports decimals and negatives', () => {
    expect(controller.sum('-1.5', '0.5')).toEqual({ result: -1 });
  });

  it.each([
    [undefined, '2'],
    ['1', undefined],
    [undefined, undefined],
    ['abc', '2'],
    ['1', 'x'],
    ['', '2'],
    ['1', '  '],
    ['Infinity', '1'],
    ['NaN', '1'],
  ])('throws 400 for a=%s b=%s', (a, b) => {
    expect(() => controller.sum(a, b)).toThrow(BadRequestException);
  });
});
