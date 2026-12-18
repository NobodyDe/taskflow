import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { DrizzleService } from '@/db/drizzle.provider';
import { user } from '@/db/schema';

export type UserRecord = typeof user.$inferSelect;
export type NewUserRecord = typeof user.$inferInsert;
export type PublicUserRecord = Omit<UserRecord, 'password_hash'>;

/**
 * Acesso puro à tabela `users`: só queries, sem regra de negócio
 * e sem exceptions HTTP (isso é papel do service).
 */
@Injectable()
export class UsersRepository {
  constructor(private readonly drizzle: DrizzleService) {}

  findById(id: string): Promise<PublicUserRecord | undefined> {
    return this.drizzle.db.query.user.findFirst({
      where: eq(user.id, id),
      columns: { password_hash: false },
    });
  }

  /** Retorna a linha completa (com password_hash) — uso interno da autenticação. */
  findByEmail(email: string): Promise<UserRecord | undefined> {
    return this.drizzle.db.query.user.findFirst({
      where: eq(user.email, email),
    });
  }

  async existsByEmail(email: string): Promise<boolean> {
    const found = await this.drizzle.db.query.user.findFirst({
      where: eq(user.email, email),
      columns: { id: true },
    });
    return !!found;
  }

  async create(data: NewUserRecord): Promise<{ id: string; email: string }> {
    const [created] = await this.drizzle.db
      .insert(user)
      .values(data)
      .returning({ id: user.id, email: user.email });
    return created;
  }
}
