import { BadRequestException, Controller, Get, Query } from '@nestjs/common';
import { parseNumber } from './common/parse-number.js';

@Controller('sum')
export class SumController {
  @Get()
  sum(@Query('a') a?: string, @Query('b') b?: string): { result: number } {
    const result = parseNumber('a', a) + parseNumber('b', b);
    if (!Number.isFinite(result)) {
      throw new BadRequestException('Sum is out of range');
    }
    return { result };
  }
}
