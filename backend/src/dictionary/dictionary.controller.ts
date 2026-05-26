import { Controller, Get, Param, Query, NotFoundException } from '@nestjs/common';
import { DictionaryService } from './dictionary.service';

@Controller('dictionary')
export class DictionaryController {
  constructor(private readonly dictionaryService: DictionaryService) {}

  @Get(':word')
  async lookup(@Param('word') word: string) {
    const result = await this.dictionaryService.lookup(word);
    if (!result) {
      throw new NotFoundException(`Word "${word}" not found in dictionary`);
    }
    return result;
  }

  @Get()
  async search(@Query('prefix') prefix: string, @Query('limit') limit?: string) {
    if (!prefix) {
      return [];
    }
    return this.dictionaryService.searchByPrefix(
      prefix,
      limit ? Math.min(parseInt(limit), 50) : 10,
    );
  }
}
