import { Injectable } from '@nestjs/common';
import { asc, eq } from 'drizzle-orm';
import { DrizzleService } from '@/db/drizzle.provider';
import { cards } from '@/db/schema';

export type CardRecord = typeof cards.$inferSelect;

/** Acesso puro à tabela `cards`. */
@Injectable()
export class CardsRepository {
  constructor(private readonly drizzle: DrizzleService) {}

  findAllByColumn(columnId: string): Promise<CardRecord[]> {
    return this.drizzle.db.query.cards.findMany({
      where: eq(cards.column_id, columnId),
      orderBy: [asc(cards.position)],
    });
  }
}
