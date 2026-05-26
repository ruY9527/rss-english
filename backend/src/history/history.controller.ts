import { Controller, Get, Post, Delete, Param, Query, UseGuards, Request } from '@nestjs/common';
import { HistoryService } from './history.service';
import { AuthGuard } from '../auth/auth.guard';

@Controller('history')
@UseGuards(AuthGuard)
export class HistoryController {
  constructor(private readonly historyService: HistoryService) {}

  @Post(':articleId')
  addHistory(@Request() req, @Param('articleId') articleId: string) {
    return this.historyService.addHistory(req.user.id, parseInt(articleId));
  }

  @Get()
  getHistory(@Request() req, @Query('limit') limit?: string) {
    return this.historyService.getHistory(req.user.id, limit ? parseInt(limit) : 50);
  }

  @Delete()
  clearHistory(@Request() req) {
    return this.historyService.clearHistory(req.user.id);
  }
}
