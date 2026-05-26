import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class BookmarkService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId?: number) {
    const where = userId ? { userId } : { userId: null };
    return this.prisma.bookmark.findMany({
      where,
      include: {
        article: {
          include: {
            source: {
              select: {
                title: true,
                category: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(articleId: number, userId?: number) {
    const article = await this.prisma.article.findUnique({
      where: { id: articleId },
    });

    if (!article) {
      throw new NotFoundException(`Article with ID ${articleId} not found`);
    }

    try {
      return await this.prisma.bookmark.create({
        data: { articleId, userId },
        include: {
          article: true,
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('Article already bookmarked');
      }
      throw error;
    }
  }

  async delete(articleId: number, userId?: number) {
    const bookmark = await this.prisma.bookmark.findFirst({
      where: { articleId, userId: userId ?? null },
    });

    if (!bookmark) {
      throw new NotFoundException(`Bookmark for article ${articleId} not found`);
    }

    return this.prisma.bookmark.delete({
      where: { id: bookmark.id },
    });
  }

  async isBookmarked(articleId: number, userId?: number) {
    const bookmark = await this.prisma.bookmark.findFirst({
      where: { articleId, userId: userId ?? null },
    });
    return !!bookmark;
  }
}
