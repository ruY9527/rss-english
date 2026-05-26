import { Module } from '@nestjs/common';
import { RssService } from './rss.service';
import { RssController } from './rss.controller';
import { RssScheduler } from './rss.scheduler';

@Module({
  controllers: [RssController],
  providers: [RssService, RssScheduler],
  exports: [RssService],
})
export class RssModule {}
