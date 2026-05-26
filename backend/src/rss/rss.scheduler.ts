import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { RssService } from './rss.service';

@Injectable()
export class RssScheduler {
  private readonly logger = new Logger(RssScheduler.name);

  constructor(private readonly rssService: RssService) {}

  @Cron('0 */30 * * * *')
  async handleRssFetch() {
    this.logger.log('Starting scheduled RSS fetch...');
    try {
      await this.rssService.fetchAndSaveArticles();
      this.logger.log('Scheduled RSS fetch completed');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Scheduled RSS fetch failed: ${message}`);
    }
  }
}
