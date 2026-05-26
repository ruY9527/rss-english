import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class HistoryService {
  constructor(private prisma: PrismaService) {}

  async addHistory(userId: number, articleId: number) {
    return this.prisma.readingHistory.upsert({
      where: {
        userId_articleId: { userId, articleId },
      },
      update: { readAt: new Date() },
      create: { userId, articleId },
    });
  }

  async getHistory(userId: number, limit: number = 50) {
    return this.prisma.readingHistory.findMany({
      where: { userId },
      include: {
        article: {
          include: {
            source: {
              select: { title: true, category: true },
            },
          },
        },
      },
      orderBy: { readAt: 'desc' },
      take: limit,
    });
  }

  async clearHistory(userId: number) {
    return this.prisma.readingHistory.deleteMany({
      where: { userId },
    });
  }
}
