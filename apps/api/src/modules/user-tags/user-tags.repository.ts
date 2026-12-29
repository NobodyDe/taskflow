import { Injectable } from '@nestjs/common';
import type { CreateTagInput, UserTag } from '@taskflow/contracts';
import { and, asc, count, eq, inArray } from 'drizzle-orm';
import { DrizzleService } from '@/db/drizzle.provider';
import { userTags } from '@/db/schema';

const publicColumns = {
  id: userTags.id,
  name: userTags.name,
  color_hex: userTags.color_hex,
};

@Injectable()
export class UserTagsRepository {
  constructor(private readonly drizzle: DrizzleService) {}

  findAll(userId: string): Promise<UserTag[]> {
    return this.drizzle.db
      .select(publicColumns)
      .from(userTags)
      .where(eq(userTags.user_id, userId))
      .orderBy(asc(userTags.name));
  }

  async create(
    userId: string,
    input: CreateTagInput,
  ): Promise<UserTag | undefined> {
    const [tag] = await this.drizzle.db
      .insert(userTags)
      .values({ user_id: userId, ...input })
      .onConflictDoNothing()
      .returning(publicColumns);
    return tag;
  }

  async countOwned(userId: string, ids: string[]): Promise<number> {
    const [{ total }] = await this.drizzle.db
      .select({ total: count() })
      .from(userTags)
      .where(and(eq(userTags.user_id, userId), inArray(userTags.id, ids)));
    return total;
  }
}
