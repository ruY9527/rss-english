import { Controller, Get, Param, Query, ParseIntPipe, BadRequestException } from '@nestjs/common';
import { ArticleService } from './article.service';

@Controller('articles')
export class ArticleController {
  constructor(private readonly articleService: ArticleService) {}

  @Get()
  findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('sourceId') sourceId?: string,
    @Query('category') category?: string,
  ) {
    return this.articleService.findAll({
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 20,
      sourceId: sourceId ? parseInt(sourceId) : undefined,
      category,
    });
  }

  @Get('recent')
  findRecent(@Query('limit') limit?: string) {
    return this.articleService.findRecent(limit ? parseInt(limit) : 10);
  }

  @Get('categories')
  getCategories() {
    return this.articleService.getCategories();
  }

  @Get('category/:category')
  findByCategory(@Param('category') category: string) {
    return this.articleService.findByCategory(category);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    const parsedId = parseInt(id);
    if (isNaN(parsedId)) {
      throw new BadRequestException('Invalid article ID');
    }
    return this.articleService.findOne(parsedId);
  }
}
