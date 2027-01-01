import { BadRequestException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { parseNumber } from './parse-number.js';

describe('parseNumber', () => {
  it('parses integers, negatives and decimals', () => {
    expect(parseNumber('a', '42')).toBe(42);
    expect(parseNumber('a', '-7')).toBe(-7);
    expect(parseNumber('a', '1.5')).toBe(1.5);
  });

  it.each([undefined, null, 5, '', 'abc', '1e3', ' 1', '1.', '.5', '0x10'])(
    'rejects %j',
    (value) => {
      expect(() => parseNumber('a', value)).toThrow(BadRequestException);
    },
  );

  it('rejects values that overflow to Infinity', () => {
    expect(() => parseNumber('a', '9'.repeat(400))).toThrow(
      BadRequestException,
    );
  });

  it('includes the parameter name in the message', () => {
    expect(() => parseNumber('foo', 'x')).toThrow(
      'Query parameter "foo" must be a number',
    );
  });
});
