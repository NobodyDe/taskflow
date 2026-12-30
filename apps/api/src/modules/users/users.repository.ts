import { Injectable } from '@nestjs/common';
import type { ProjectMember, User } from '@taskflow/contracts';
import { asc, count, eq, inArray } from 'drizzle-orm';
import { DrizzleService } from '@/db/drizzle.provider';
import { user } from '@/db/schema';
import { publicFileUrl } from '@/storage/public-file-url';
import {
  memberShape,
  toProjectMember,
} from '@/modules/projects/project-member';

export type UserRecord = typeof user.$inferSelect;
export type NewUserRecord = typeof user.$inferInsert;
export type PublicUserRecord = Omit<
  UserRecord,
  'password_hash' | 'avatar_file_id'
>;
export type UserProfile = Omit<User, 'initials'> & { email: string };

/**
 * Acesso puro à tabela `users`: só queries, sem regra de negócio
 * e sem exceptions HTTP (isso é papel do service).
 */
@Injectable()
export class UsersRepository {
  constructor(private readonly drizzle: DrizzleService) {}

  /** Só os campos públicos: nunca e-mail ou senha. */
  async findAll(): Promise<ProjectMember[]> {
    const rows = await this.drizzle.db.query.user.findMany({
      ...memberShape,
      orderBy: [asc(user.first_name), asc(user.last_name), asc(user.id)],
    });
    return rows.map(toProjectMember);
  }

  async countExisting(ids: string[]): Promise<number> {
    const [{ total }] = await this.drizzle.db
      .select({ total: count() })
      .from(user)
      .where(inArray(user.id, ids));
    return total;
  }

  findById(id: string): Promise<PublicUserRecord | undefined> {
    return this.drizzle.db.query.user.findFirst({
      where: eq(user.id, id),
      columns: { password_hash: false, avatar_file_id: false },
    });
  }

  async findProfile(id: string): Promise<UserProfile | undefined> {
    const row = await this.drizzle.db.query.user.findFirst({
      where: eq(user.id, id),
      columns: { password_hash: false, avatar_file_id: false },
      with: memberShape.with,
    });
    if (!row) return undefined;
    const { avatar, ...profile } = row;
    return {
      ...profile,
      avatar_url: avatar && publicFileUrl(avatar.object_key),
    };
  }

  /** Devolve o arquivo anterior. O bloqueio impede que duas trocas simultâneas vejam o mesmo. */
  setAvatar(id: string, fileId: string | null): Promise<string | null> {
    return this.drizzle.db.transaction(async (tx) => {
      const [previous] = await tx
        .select({ fileId: user.avatar_file_id })
        .from(user)
        .where(eq(user.id, id))
        .for('update');
      await tx
        .update(user)
        .set({ avatar_file_id: fileId })
        .where(eq(user.id, id));
      return previous?.fileId ?? null;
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
