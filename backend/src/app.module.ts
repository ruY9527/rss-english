import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { RssModule } from './rss/rss.module';
import { ArticleModule } from './article/article.module';
import { BookmarkModule } from './bookmark/bookmark.module';
import { HistoryModule } from './history/history.module';
import { DictionaryModule } from './dictionary/dictionary.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    PrismaModule,
    AuthModule,
    RssModule,
    ArticleModule,
    BookmarkModule,
    HistoryModule,
    DictionaryModule,
  ],
})
export class AppModule {}
