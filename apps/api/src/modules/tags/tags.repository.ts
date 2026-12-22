import { Injectable } from '@nestjs/common';
import type { CreateTagInput } from '@taskflow/contracts';
import { asc, eq } from 'drizzle-orm';
import { DrizzleService } from '@/db/drizzle.provider';
import { tags } from '@/db/schema';

@Injectable()
export class TagsRepository {
  constructor(private readonly drizzle: DrizzleService) {}

  async create(projectId: string, input: CreateTagInput) {
    const [tag] = await this.drizzle.db
      .insert(tags)
      .values({ project_id: projectId, ...input })
      .onConflictDoNothing()
      .returning();
    return tag;
  }

  findAll(projectId: string) {
    return this.drizzle.db
      .select()
      .from(tags)
      .where(eq(tags.project_id, projectId))
      .orderBy(asc(tags.name));
  }
}
