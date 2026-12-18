import { Injectable } from '@nestjs/common';
import { asc, eq } from 'drizzle-orm';
import { DrizzleService } from '@/db/drizzle.provider';
import { columns } from '@/db/schema';

export type ColumnRecord = typeof columns.$inferSelect;

/** Acesso puro à tabela `columns`. */
@Injectable()
export class ColumnsRepository {
  constructor(private readonly drizzle: DrizzleService) {}

  findAllByProject(projectId: string): Promise<ColumnRecord[]> {
    return this.drizzle.db.query.columns.findMany({
      where: eq(columns.projects_id, projectId),
      orderBy: [asc(columns.position)],
    });
  }
}
