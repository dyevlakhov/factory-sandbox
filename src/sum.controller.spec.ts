import { BadRequestException } from '@nestjs/common';
import { SumController } from './sum.controller.js';

describe('SumController', () => {
  const controller = new SumController();

  it('returns the sum of two integers', () => {
    expect(controller.sum('1', '2')).toEqual({ result: 3 });
  });

  it('returns 0 for a=0 and b=0', () => {
    expect(controller.sum('0', '0')).toEqual({ result: 0 });
  });

  it('supports decimals and negatives', () => {
    expect(controller.sum('-1.5', '0.5')).toEqual({ result: -1 });
  });

  it('returns exact decimal sums (regression: 0.1 + 0.2)', () => {
    expect(controller.sum('0.1', '0.2')).toEqual({ result: 0.3 });
    expect(controller.sum('0.7', '0.1')).toEqual({ result: 0.8 });
    expect(controller.sum('1.1', '2.2')).toEqual({ result: 3.3 });
    expect(controller.sum('-0.1', '-0.2')).toEqual({ result: -0.3 });
  });

  it('throws 400 when the sum overflows', () => {
    const big = '1' + '0'.repeat(308);
    expect(() => controller.sum(big, big)).toThrow(BadRequestException);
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
    ['0x10', '1'],
    ['1e3', '1'],
    [' 1 ', '1'],
  ])('throws 400 for a=%s b=%s', (a, b) => {
    expect(() => controller.sum(a, b)).toThrow(BadRequestException);
  });
});
