import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import Parser from 'rss-parser';

@Injectable()
export class RssService {
  private readonly logger = new Logger(RssService.name);
  private parser: Parser;

  constructor(private prisma: PrismaService) {
    this.parser = new Parser({
      timeout: 15000,
      headers: {
        'User-Agent': 'RSS-English-Reader/1.0',
      },
      requestOptions: {
        rejectUnauthorized: false,
      },
    });
  }

  async getAllSources() {
    return this.prisma.rssSource.findMany({
      include: {
        _count: {
          select: { articles: true },
        },
        creator: {
          select: { id: true, name: true },
        },
        updater: {
          select: { id: true, name: true },
        },
      },
    });
  }

  async addSource(data: { title: string; url: string; category: string }, userId?: number) {
    return this.prisma.rssSource.create({
      data: {
        ...data,
        createdBy: userId,
        updatedBy: userId,
      },
    });
  }

  async updateSource(id: number, data: { title?: string; url?: string; category?: string }, userId?: number) {
    return this.prisma.rssSource.update({
      where: { id },
      data: {
        ...data,
        updatedBy: userId,
      },
    });
  }

  async deleteSource(id: number) {
    return this.prisma.rssSource.delete({ where: { id } });
  }

  async fetchAndSaveArticles() {
    const sources = await this.prisma.rssSource.findMany();
    this.logger.log(`Starting RSS fetch for ${sources.length} sources`);

    for (const source of sources) {
      try {
        await this.fetchSourceArticles(source);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        this.logger.error(`Failed to fetch from ${source.title}: ${message}`);
      }
    }
  }

  private async fetchSourceArticles(source: { id: number; url: string; title: string }) {
    const feed = await this.parser.parseURL(source.url);
    this.logger.log(`Fetched ${feed.items.length} items from ${source.title}`);

    for (const item of feed.items) {
      const title = item.title || 'Untitled';

      const existing = await this.prisma.article.findFirst({
        where: {
          sourceId: source.id,
          title,
        },
      });

      if (!existing) {
        const coverImage = this.extractCoverImage(item);
        const content = item.contentSnippet || item.content || item.summary || '';
        const url = item.link || null;

        await this.prisma.article.create({
          data: {
            sourceId: source.id,
            title,
            url,
            content: content.substring(0, 10000),
            coverImage,
            author: item.creator || item.author || null,
            publishedAt: item.pubDate ? new Date(item.pubDate) : new Date(),
          },
        });
      }
    }
  }

  private extractCoverImage(item: any): string | null {
    if (item.enclosure?.url) {
      return item.enclosure.url;
    }

    if (item['media:content']?.$?.url) {
      return item['media:content'].$.url;
    }

    const content = item.content || item['content:encoded'] || '';
    const imgMatch = content.match(/<img[^>]+src="([^"]+)"/);
    if (imgMatch) {
      return imgMatch[1];
    }

    return null;
  }
}
