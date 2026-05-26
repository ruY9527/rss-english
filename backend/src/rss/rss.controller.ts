import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { RssService } from './rss.service';
import { AdminGuard } from '../auth/admin.guard';

@Controller('rss')
export class RssController {
  constructor(private readonly rssService: RssService) {}

  // Public: anyone can view RSS sources
  @Get('sources')
  getAllSources() {
    return this.rssService.getAllSources();
  }

  // Admin only: manage RSS sources
  @Post('sources')
  @UseGuards(AdminGuard)
  addSource(@Request() req, @Body() body: { title: string; url: string; category: string }) {
    return this.rssService.addSource(body, req.user?.id);
  }

  @Put('sources/:id')
  @UseGuards(AdminGuard)
  updateSource(@Request() req, @Param('id') id: string, @Body() body: { title?: string; url?: string; category?: string }) {
    return this.rssService.updateSource(parseInt(id), body, req.user?.id);
  }

  @Delete('sources/:id')
  @UseGuards(AdminGuard)
  deleteSource(@Param('id') id: string) {
    return this.rssService.deleteSource(parseInt(id));
  }

  @Post('fetch')
  @UseGuards(AdminGuard)
  async fetchArticles() {
    await this.rssService.fetchAndSaveArticles();
    return { message: 'RSS fetch completed' };
  }
}
