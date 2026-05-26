import { Controller, Get, Post, Delete, Param, BadRequestException, UseGuards, Request } from '@nestjs/common';
import { BookmarkService } from './bookmark.service';
import { AuthGuard } from '../auth/auth.guard';

@Controller('bookmarks')
@UseGuards(AuthGuard)
export class BookmarkController {
  constructor(private readonly bookmarkService: BookmarkService) {}

  @Get()
  findAll(@Request() req) {
    return this.bookmarkService.findAll(req.user?.id);
  }

  @Get('check/:articleId')
  isBookmarked(@Request() req, @Param('articleId') articleId: string) {
    const parsedId = parseInt(articleId);
    if (isNaN(parsedId)) {
      throw new BadRequestException('Invalid article ID');
    }
    return this.bookmarkService.isBookmarked(parsedId, req.user?.id);
  }

  @Post(':articleId')
  create(@Request() req, @Param('articleId') articleId: string) {
    const parsedId = parseInt(articleId);
    if (isNaN(parsedId)) {
      throw new BadRequestException('Invalid article ID');
    }
    return this.bookmarkService.create(parsedId, req.user?.id);
  }

  @Delete(':articleId')
  delete(@Request() req, @Param('articleId') articleId: string) {
    const parsedId = parseInt(articleId);
    if (isNaN(parsedId)) {
      throw new BadRequestException('Invalid article ID');
    }
    return this.bookmarkService.delete(parsedId, req.user?.id);
  }
}
