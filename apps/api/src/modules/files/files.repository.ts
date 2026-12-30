import { Injectable } from '@nestjs/common';
import { and, eq, lt } from 'drizzle-orm';
import { DrizzleService } from '@/db/drizzle.provider';
import { storedFiles } from '@/db/schema';

export type StoredFileRecord = typeof storedFiles.$inferSelect;
export type NewStoredFile = typeof storedFiles.$inferInsert;
export type PublishedFile = Pick<
  StoredFileRecord,
  'object_key' | 'mime_type' | 'size_bytes'
>;

/** Acesso puro à tabela `stored_files`. */
@Injectable()
export class FilesRepository {
  constructor(private readonly drizzle: DrizzleService) {}

  async create(data: NewStoredFile): Promise<string> {
    const [{ id }] = await this.drizzle.db
      .insert(storedFiles)
      .values(data)
      .returning({ id: storedFiles.id });
    return id;
  }

  findPending(
    ownerId: string,
    id: string,
  ): Promise<StoredFileRecord | undefined> {
    return this.drizzle.db.query.storedFiles.findFirst({
      where: and(
        eq(storedFiles.id, id),
        eq(storedFiles.owner_id, ownerId),
        eq(storedFiles.status, 'PENDING'),
      ),
    });
  }

  /** false quando outra confirmação do mesmo envio chegou antes. */
  async activate(id: string, published: PublishedFile): Promise<boolean> {
    const activated = await this.drizzle.db
      .update(storedFiles)
      .set({ ...published, status: 'ACTIVE' })
      .where(and(eq(storedFiles.id, id), eq(storedFiles.status, 'PENDING')))
      .returning({ id: storedFiles.id });
    return activated.length > 0;
  }

  async findKey(id: string): Promise<string | undefined> {
    const file = await this.drizzle.db.query.storedFiles.findFirst({
      where: eq(storedFiles.id, id),
      columns: { object_key: true },
    });
    return file?.object_key;
  }

  async delete(id: string): Promise<void> {
    await this.drizzle.db.delete(storedFiles).where(eq(storedFiles.id, id));
  }

  async deletePending(id: string): Promise<void> {
    await this.drizzle.db
      .delete(storedFiles)
      .where(and(eq(storedFiles.id, id), eq(storedFiles.status, 'PENDING')));
  }

  async deletePendingBefore(limit: Date): Promise<void> {
    await this.drizzle.db
      .delete(storedFiles)
      .where(
        and(
          eq(storedFiles.status, 'PENDING'),
          lt(storedFiles.created_at, limit.toISOString()),
        ),
      );
  }
}
