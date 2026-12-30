import { Module } from '@nestjs/common';
import { DrizzleModule } from './db/drizzle.module';
import { RedisModule } from './redis/redis.module';
import { StorageModule } from './storage/storage.module';
import { UsersModule } from './modules/users/users.module';
import { ConfigModule } from '@nestjs/config';
import { ProjectsModule } from './modules/projects/projects.module';
import { AuthModule } from './modules/auth/auth.module';
import { TasksModule } from './modules/tasks/tasks.module';
import { TagsModule } from './modules/tags/tags.module';
import { UserTagsModule } from './modules/user-tags/user-tags.module';
import { CommentsModule } from './modules/comments/comments.module';
import { FilesModule } from './modules/files/files.module';

@Module({
  imports: [
    DrizzleModule,
    RedisModule,
    StorageModule,
    UsersModule,
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ProjectsModule,
    AuthModule,
    TasksModule,
    TagsModule,
    UserTagsModule,
    CommentsModule,
    FilesModule,
  ],
})
export class AppModule {}
