import { Module } from '@nestjs/common';
import { DrizzleModule } from './db/drizzle.module';
import { RedisModule } from './redis/redis.module';
import { UsersModule } from './modules/users/users.module';
import { ConfigModule } from '@nestjs/config';
import { ProjectsModule } from './modules/projects/projects.module';
import { AuthModule } from './modules/auth/auth.module';
import { TasksModule } from './modules/tasks/tasks.module';

@Module({
  imports: [
    DrizzleModule,
    RedisModule,
    UsersModule,
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ProjectsModule,
    AuthModule,
    TasksModule,
  ],
})
export class AppModule {}
