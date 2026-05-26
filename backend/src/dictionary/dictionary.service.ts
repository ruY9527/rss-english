import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface CacheEntry {
  word: string;
  phonetic: string | null;
  definition: string | null;
  translation: string | null;
  exchange: string | null;
  tag: string | null;
  bnc: number | null;
  frq: number | null;
}

@Injectable()
export class DictionaryService {
  private readonly logger = new Logger(DictionaryService.name);
  private cache: Map<string, CacheEntry> = new Map();
  private readonly MAX_CACHE_SIZE = 10000;
  private readonly accessOrder: string[] = [];

  constructor(private prisma: PrismaService) {}

  async lookup(word: string): Promise<CacheEntry | null> {
    const normalized = word.toLowerCase().trim();

    const cached = this.getFromCache(normalized);
    if (cached) {
      return cached;
    }

    const entry = await this.prisma.dictionary.findUnique({
      where: { word: normalized },
    });

    if (!entry) {
      return null;
    }

    const result: CacheEntry = {
      word: entry.word,
      phonetic: entry.phonetic,
      definition: entry.definition,
      translation: entry.translation,
      exchange: entry.exchange,
      tag: entry.tag,
      bnc: entry.bnc,
      frq: entry.frq,
    };
    this.putToCache(normalized, result);

    return result;
  }

  async searchByPrefix(prefix: string, limit: number = 10): Promise<CacheEntry[]> {
    const normalized = prefix.toLowerCase().trim();
    if (normalized.length === 0) return [];

    const entries = await this.prisma.dictionary.findMany({
      where: {
        word: { startsWith: normalized },
      },
      orderBy: { frq: 'asc' },
      take: limit,
    });

    return entries.map(e => ({
      word: e.word,
      phonetic: e.phonetic,
      definition: e.definition,
      translation: e.translation,
      exchange: e.exchange,
      tag: e.tag,
      bnc: e.bnc,
      frq: e.frq,
    }));
  }

  private getFromCache(word: string): CacheEntry | null {
    const entry = this.cache.get(word);
    if (!entry) return null;

    const idx = this.accessOrder.indexOf(word);
    if (idx !== -1) {
      this.accessOrder.splice(idx, 1);
    }
    this.accessOrder.push(word);

    return entry;
  }

  private putToCache(word: string, entry: CacheEntry): void {
    if (this.cache.size >= this.MAX_CACHE_SIZE) {
      const lru = this.accessOrder.shift();
      if (lru) {
        this.cache.delete(lru);
      }
    }

    this.cache.set(word, entry);
    this.accessOrder.push(word);
  }

  getCacheStats(): { size: number; maxSize: number } {
    return {
      size: this.cache.size,
      maxSize: this.MAX_CACHE_SIZE,
    };
  }

  clearCache(): void {
    this.cache.clear();
    this.accessOrder.length = 0;
  }
}
