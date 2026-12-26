import 'dotenv/config';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Client } from 'pg';
import * as schema from '../src/db/schema';
import { tasks } from '../src/db/schema';

void test('tarefas, conclusão e isolamento por projeto', async () => {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  const db = drizzle(client, { schema });
  try {
    await client.query('BEGIN');
    const [owner] = await db
      .insert(schema.user)
      .values({
        first_name: 'Teste',
        last_name: 'Local',
        position: 'Dev',
        color_hex: '#123456',
        email: `${randomUUID()}@example.test`,
        password_hash: 'test',
      })
      .returning();
    const [a, b] = await db
      .insert(schema.projects)
      .values(
        ['A', 'B'].map((name) => ({
          name,
          description: '',
          color_hex: '#123456',
          owner_id: owner.id,
        })),
      )
      .returning();
    const base = { project_id: a.id, created_by: owner.id, title: 'Principal' };
    const [parent] = await db.insert(tasks).values(base).returning();
    assert.equal(parent.status, 'todo');
    assert.equal(parent.priority, null);
    assert.equal(parent.due_date, null);
    assert.equal(parent.completed_at, null);

    const [child, other] = await db
      .insert(tasks)
      .values([
        {
          ...base,
          title: 'Subtarefa',
          parent_task_id: parent.id,
          status: 'done',
        },
        { ...base, project_id: b.id },
      ])
      .returning();
    assert.ok(child.completed_at);
    const [done] = await db
      .update(tasks)
      .set({ status: 'done' })
      .where(eq(tasks.id, parent.id))
      .returning();
    assert.ok(done.completed_at);
    const [reopened] = await db
      .update(tasks)
      .set({ status: 'review' })
      .where(eq(tasks.id, parent.id))
      .returning();
    assert.equal(reopened.completed_at, null);

    const [tag] = await db
      .insert(schema.tags)
      .values({
        project_id: a.id,
        name: 'Backend',
        color_hex: '#00b8c4',
      })
      .returning();
    await db
      .insert(schema.taskTags)
      .values({ project_id: a.id, task_id: child.id, tag_id: tag.id });
    await db.insert(schema.taskDependencies).values({
      project_id: a.id,
      task_id: parent.id,
      blocked_by_task_id: child.id,
    });
    await db.insert(schema.taskAttachments).values({
      task_id: child.id,
      storage_key: randomUUID(),
      original_name: 'teste.txt',
      mime_type: 'text/plain',
      size: 5,
      uploaded_by: owner.id,
    });

    async function rejectsConstraint(
      query: string,
      params: string[],
      constraint: string,
    ) {
      await client.query('SAVEPOINT invalid_input');
      await assert.rejects(client.query(query, params), { constraint });
      await client.query('ROLLBACK TO invalid_input');
    }
    await rejectsConstraint(
      'UPDATE tasks SET parent_task_id = $1 WHERE id = $2',
      [parent.id, other.id],
      'tasks_parent_fk',
    );
    await rejectsConstraint(
      'INSERT INTO task_tags (project_id, task_id, tag_id) VALUES ($1, $2, $3)',
      [b.id, other.id, tag.id],
      'task_tags_tag_fk',
    );
    const dependency =
      'INSERT INTO task_dependencies (project_id, task_id, blocked_by_task_id) VALUES ($1, $2, $3)';
    await rejectsConstraint(
      dependency,
      [a.id, parent.id, other.id],
      'task_dependencies_blocker_fk',
    );
    await rejectsConstraint(
      dependency,
      [a.id, parent.id, parent.id],
      'task_dependencies_self_check',
    );

    const { taskComments } = schema;
    const body_json = { type: 'doc' as const };
    const [comment] = await db
      .insert(taskComments)
      .values({ task_id: parent.id, created_by: owner.id, body_json })
      .returning();
    await db.insert(taskComments).values({
      task_id: parent.id,
      parent_comment_id: comment.id,
      created_by: owner.id,
      body_json,
    });
    await rejectsConstraint(
      "INSERT INTO task_comments (task_id, parent_comment_id, created_by, body_json) VALUES ($1, $2, $3, '{}')",
      [other.id, comment.id, owner.id],
      'task_comments_parent_fk',
    );

    await db.delete(tasks).where(eq(tasks.id, parent.id));
    assert.equal(
      await db.$count(taskComments, eq(taskComments.task_id, parent.id)),
      0,
    );
    assert.equal(await db.$count(tasks, eq(tasks.project_id, a.id)), 0);
    assert.equal(await db.$count(tasks, eq(tasks.project_id, b.id)), 1);
    const { taskAttachments } = schema;
    assert.equal(
      await db.$count(taskAttachments, eq(taskAttachments.task_id, child.id)),
      0,
    );
  } finally {
    await client.query('ROLLBACK');
    await client.end();
  }
});
