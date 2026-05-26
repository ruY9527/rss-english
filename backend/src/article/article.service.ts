import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ArticleService {
  constructor(private prisma: PrismaService) {}

  async findAll(params: {
    page?: number;
    limit?: number;
    sourceId?: number;
    category?: string;
  }) {
    const { page = 1, limit = 20, sourceId, category } = params;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (sourceId) {
      where.sourceId = sourceId;
    }
    if (category) {
      where.source = { category };
    }

    const [articles, total] = await Promise.all([
      this.prisma.article.findMany({
        where,
        include: {
          source: {
            select: {
              title: true,
              category: true,
            },
          },
        },
        orderBy: { publishedAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.article.count({ where }),
    ]);

    return {
      articles,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number) {
    const article = await this.prisma.article.findUnique({
      where: { id },
      include: {
        source: {
          select: {
            title: true,
            category: true,
          },
        },
      },
    });

    if (!article) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }

    return article;
  }

  async findRecent(limit: number = 10) {
    return this.prisma.article.findMany({
      include: {
        source: {
          select: {
            title: true,
            category: true,
          },
        },
      },
      orderBy: { publishedAt: 'desc' },
      take: limit,
    });
  }

  async findByCategory(category: string) {
    return this.prisma.article.findMany({
      where: {
        source: { category },
      },
      include: {
        source: {
          select: {
            title: true,
            category: true,
          },
        },
      },
      orderBy: { publishedAt: 'desc' },
      take: 20,
    });
  }

  async getCategories() {
    const sources = await this.prisma.rssSource.findMany({
      select: { category: true },
      distinct: ['category'],
    });
    return sources.map(s => s.category);
  }
}
