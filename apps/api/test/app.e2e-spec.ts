import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type {
  RichTextDoc,
  Tag,
  Task,
  TaskComment,
  TaskDetails,
  TaskSummary,
} from '@taskflow/contracts';
import { inArray } from 'drizzle-orm';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '@/app.module';
import { DrizzleService, type AppDatabase } from '@/db/drizzle.provider';
import {
  projects,
  projects_members,
  tags,
  tasks,
  taskDependencies,
  user,
} from '@/db/schema';
import { RedisService } from '@/redis/redis.service';

describe('Tarefas do projeto (HTTP, PostgreSQL e Redis)', () => {
  let app: INestApplication<App>;
  let db: AppDatabase;
  let server: App;
  const [owner, member, outsider] = [randomUUID(), randomUUID(), randomUUID()];
  const projectId = randomUUID();
  const otherId = randomUUID();
  const url = `/projects/${projectId}/tasks`;
  const cacheKeys = [owner, member].map((id) => `projects:v4:user:${id}`);
  let auth: { Authorization: string };

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
    server = app.getHttpServer();
    db = app.get(DrizzleService).db;
    auth = {
      Authorization: `Bearer ${app.get(JwtService).sign({ sub: member })}`,
    };
    await db.insert(user).values(
      [owner, member, outsider].map((id) => ({
        id,
        first_name: 'Teste',
        last_name: 'API',
        email: `${id}@example.test`,
        position: 'Dev',
        color_hex: '#123456',
        password_hash: 'test',
      })),
    );
    await db.insert(projects).values([
      {
        id: projectId,
        owner_id: owner,
        name: 'A',
        description: '',
        color_hex: '#123456',
      },
      {
        id: otherId,
        owner_id: outsider,
        name: 'B',
        description: '',
        color_hex: '#123456',
      },
    ]);
    await db.insert(projects_members).values([
      { projects_id: projectId, users_id: owner },
      { projects_id: projectId, users_id: member },
      { projects_id: otherId, users_id: outsider },
    ]);
  });

  beforeEach(async () => {
    await db.delete(tags).where(inArray(tags.project_id, [projectId, otherId]));
    await db
      .delete(tasks)
      .where(inArray(tasks.project_id, [projectId, otherId]));
  });

  afterAll(async () => {
    try {
      await db
        .delete(projects)
        .where(inArray(projects.id, [projectId, otherId]));
      await db.delete(user).where(inArray(user.id, [owner, member, outsider]));
      await app.get(RedisService).client.del(...cacheKeys);
    } finally {
      await app.close();
    }
  });

  it('exige autenticação e usa o projeto da rota em todas as operações', async () => {
    const foreign = `/projects/${otherId}/tasks`;
    await request(server).get(url).expect(401);
    await request(server)
      .get(`${foreign}?projectId=${projectId}`)
      .set(auth)
      .expect(403);
    await request(server)
      .post(foreign)
      .set(auth)
      .send({ projectId, title: 'X' })
      .expect(403);
    await request(server).get('/projects/invalido/tasks').set(auth).expect(400);
    await request(server).get(`${url}/invalido`).set(auth).expect(400);
    const [other] = await db
      .insert(tasks)
      .values({
        project_id: otherId,
        created_by: outsider,
        title: 'Outro projeto',
      })
      .returning();
    const path = `${url}/${other.id}`;
    await request(server).get(path).set(auth).expect(404);
    await request(server)
      .patch(path)
      .set(auth)
      .send({ title: 'X' })
      .expect(404);
    await request(server).delete(path).set(auth).expect(404);
    await request(server).get(url).set(auth).expect(200, []);
  });

  it('lista só os membros do projeto, sem credenciais, e valida o responsável', async () => {
    const res = await request(server)
      .get(`/projects/${projectId}/members`)
      .set(auth)
      .expect(200);
    const members = [owner, member].map((id) => ({
      id,
      first_name: 'Teste',
      last_name: 'API',
      initials: 'TA',
      position: 'Dev',
      color_hex: '#123456',
      avatar_url: null,
    }));
    expect(res.body).toHaveLength(2);
    expect(res.body).toEqual(expect.arrayContaining(members));
    await request(server)
      .post(url)
      .set(auth)
      .send({ title: 'X', assigned_to: outsider })
      .expect(400);
  });

  it('isola o catálogo, valida as cores e impede duplicatas mesmo em criações simultâneas', async () => {
    const catalog = `/projects/${projectId}/tags`;
    const other = `/projects/${otherId}/tags`;
    const input = { name: 'Backend', color_hex: '#12ab34' };
    await request(server).get(catalog).expect(401);
    await request(server).get(other).set(auth).expect(403);
    await request(server).post(other).set(auth).send(input).expect(403);
    await request(server)
      .post(catalog)
      .set(auth)
      .send({ ...input, name: '  ' })
      .expect(400);
    await request(server)
      .post(catalog)
      .set(auth)
      .send({ ...input, color_hex: 'red' })
      .expect(400);
    await db.insert(tags).values({ ...input, project_id: otherId });
    await request(server).get(catalog).set(auth).expect(200, []);
    const results = await Promise.all(
      [' Backend ', 'backend'].map((name) =>
        request(server)
          .post(catalog)
          .set(auth)
          .send({ ...input, name }),
      ),
    );
    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
    const catalogResult = await request(server)
      .get(catalog)
      .set(auth)
      .expect(200);
    expect((catalogResult.body as Tag[])[0].name).toMatch(/^backend$/i);
    expect(catalogResult.body).toMatchObject([
      {
        project_id: projectId,
        color_hex: input.color_hex,
      },
    ]);
  });

  it('salva as tags junto com a tarefa, preserva quando omitidas e remove com lista vazia', async () => {
    const [one, two, foreign] = await db
      .insert(tags)
      .values([
        { project_id: projectId, name: 'UI', color_hex: '#ff0000' },
        { project_id: projectId, name: 'API', color_hex: '#00ff00' },
        { project_id: otherId, name: 'UI', color_hex: '#0000ff' },
      ])
      .returning();

    for (const tag_ids of [
      [one.id, foreign.id],
      [two.id, two.id],
      null,
      ['invalido'],
    ]) {
      await request(server)
        .post(url)
        .set(auth)
        .send({ title: 'Inválida', tag_ids })
        .expect(400);
    }
    await request(server).get(url).set(auth).expect(200, []);
    const created = await request(server)
      .post(url)
      .set(auth)
      .send({ title: 'Versão', tag_ids: [one.id, two.id] })
      .expect(201);
    const path = `${url}/${(created.body as Task).id}`;
    await request(server)
      .patch(path)
      .set(auth)
      .send({ status: 'review' })
      .expect(200);
    await request(server)
      .patch(path)
      .set(auth)
      .send({ title: 'Erro', tag_ids: [foreign.id] })
      .expect(400);
    const list = await request(server).get(url).set(auth).expect(200);
    expect((list.body as TaskSummary[])[0].tags).toEqual(
      expect.arrayContaining([one, two]),
    );
    expect(list.body).toMatchObject([
      {
        title: 'Versão',
        status: 'review',
      },
    ]);
    await request(server)
      .patch(path)
      .set(auth)
      .send({ tag_ids: [two.id] })
      .expect(200);
    const details = await request(server).get(path).set(auth).expect(200);
    expect(details.body).toMatchObject({ tags: [two] });
    await request(server)
      .patch(path)
      .set(auth)
      .send({ tag_ids: [] })
      .expect(200);
    const cleared = await request(server).get(path).set(auth).expect(200);
    expect(cleared.body).toMatchObject({ tags: [] });
  });

  it('persiste, conclui, reabre e exclui, invalidando o progresso dos membros', async () => {
    const redis = app.get(RedisService).client;
    async function checkProgress(total: number, done: number) {
      for (const sub of [owner, member]) {
        const response = await request(server)
          .get('/projects')
          .set('Authorization', `Bearer ${app.get(JwtService).sign({ sub })}`)
          .expect(200);
        expect(response.body).toMatchObject([
          { id: projectId, tasks_total: total, tasks_done: done },
        ]);
      }
      expect(await redis.exists(...cacheKeys)).toBe(2);
    }
    await checkProgress(0, 0);
    const created = await request(server)
      .post(url)
      .set(auth)
      .send({
        title: '  Implementar  ',
        assigned_to: owner,
        due_date: '2028-02-29',
      })
      .expect(201);
    const task = created.body as Task;
    expect(task).toMatchObject({
      project_id: projectId,
      title: 'Implementar',
      created_by: member,
      status: 'todo',
      priority: null,
      due_date: '2028-02-29',
      completed_at: null,
    });
    expect(await redis.exists(...cacheKeys)).toBe(0);
    const path = `${url}/${task.id}`;
    const list = await request(server).get(url).set(auth).expect(200);
    expect(list.body).toMatchObject([
      { id: task.id, assignee: { id: owner }, tags: [], attachments_count: 0 },
    ]);
    await checkProgress(1, 0);
    const done = await request(server)
      .patch(path)
      .set(auth)
      .send({
        status: 'done',
        priority: 'critical',
      })
      .expect(200);
    expect((done.body as Task).completed_at).toBeTruthy();
    expect(await redis.exists(...cacheKeys)).toBe(0);
    await checkProgress(1, 1);
    await request(server)
      .patch(path)
      .set(auth)
      .send({ title: 'Revisar' })
      .expect(200);
    expect(await redis.exists(...cacheKeys)).toBe(2);
    const reopened = await request(server)
      .patch(path)
      .set(auth)
      .send({
        status: 'review',
        priority: null,
        assigned_to: null,
        due_date: null,
      })
      .expect(200);
    expect(reopened.body).toMatchObject({
      title: 'Revisar',
      status: 'review',
      completed_at: null,
      priority: null,
      assigned_to: null,
      due_date: null,
    });
    expect(await redis.exists(...cacheKeys)).toBe(0);
    await checkProgress(1, 0);
    await request(server).delete(path).set(auth).expect(204);
    await request(server).get(path).set(auth).expect(404);
    expect(await redis.exists(...cacheKeys)).toBe(0);
    await checkProgress(0, 0);
  });

  it('cria em backlog e lista antes dos demais status', async () => {
    const create = (data: object) =>
      request(server).post(url).set(auth).send(data).expect(201);
    await create({ title: 'A fazer' });
    const created = await create({ title: 'Ideia', status: 'backlog' });
    expect(created.body).toMatchObject({
      status: 'backlog',
      completed_at: null,
    });
    const list = await request(server).get(url).set(auth).expect(200);
    expect((list.body as TaskSummary[]).map((task) => task.status)).toEqual([
      'backlog',
      'todo',
    ]);
    await request(server)
      .patch(`${url}/${(created.body as Task).id}`)
      .set(auth)
      .send({ status: 'todo' })
      .expect(200);
  });

  it('preserva a posição em edições e rejeita campos inválidos', async () => {
    const results = await Promise.all(
      ['A', 'B'].map((title) =>
        request(server).post(url).set(auth).send({ title }).expect(201),
      ),
    );
    const rows = results.map((res) => res.body as Task);
    expect(rows.map((row) => row.position).sort()).toEqual([0, 1]);
    const path = `${url}/${rows[0].id}`;
    for (const changes of [
      {},
      { title: ' ' },
      { description: 'texto direto' },
      { title: null },
      { status: null },
      { status: 'inexistente' },
      { priority: 'urgent' },
      { due_date: '2026-02-29' },
      { due_date: '2026-05-10T10:00:00Z' },
      { assigned_to: outsider },
      { created_by: owner },
      { completed_at: null },
      { project_id: otherId },
    ]) {
      await request(server).patch(path).set(auth).send(changes).expect(400);
    }
    const edit = await request(server)
      .patch(path)
      .set(auth)
      .send({ title: 'Novo' })
      .expect(200);
    expect((edit.body as Task).position).toBe(rows[0].position);
    await request(server)
      .patch(path)
      .set(auth)
      .send({ status: 'review' })
      .expect(200);
    const moved = await request(server)
      .patch(path)
      .set(auth)
      .send({ status: 'todo' })
      .expect(200);
    expect((moved.body as Task).position).toBe(rows[1].position + 1);
    const list = await request(server).get(url).set(auth).expect(200);
    expect(list.body).toMatchObject([{ id: rows[1].id }, { id: rows[0].id }]);
  });

  it('salva o corpo formatado e gera o texto da descrição', async () => {
    const body = (text: string) => ({
      type: 'doc',
      content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
    });
    const created = await request(server)
      .post(url)
      .set(auth)
      .send({ title: 'Com corpo', description_json: body('Olá') })
      .expect(201);
    const saved = { description: 'Olá', description_json: body('Olá') };
    expect(created.body).toMatchObject(saved);
    const { id } = created.body as Task;
    const path = `${url}/${id}`;
    await db.insert(tasks).values({
      project_id: projectId,
      created_by: owner,
      parent_task_id: id,
      title: 'Filha',
      description_json: body('Filha') as RichTextDoc,
    });

    const list = await request(server).get(url).set(auth).expect(200);
    const listed = (list.body as TaskSummary[]).find((task) => task.id === id);
    expect(listed).toMatchObject({ description: 'Olá' });
    expect(listed).not.toHaveProperty('description_json');
    const details = await request(server).get(path).set(auth).expect(200);
    expect(details.body).toMatchObject(saved);
    expect((details.body as TaskDetails).subtasks[0]).not.toHaveProperty(
      'description_json',
    );

    const patch = (changes: object) =>
      request(server).patch(path).set(auth).send(changes);
    await patch({ description_json: { type: 'doc', content: [{}] } }).expect(
      400,
    );
    await patch({ description_json: body('x'.repeat(101 * 1024)) }).expect(413);
    const renamed = await patch({ title: 'Novo' }).expect(200);
    expect(renamed.body).toMatchObject(saved);
    const cleared = await patch({ description_json: null }).expect(200);
    expect(cleared.body).toMatchObject({
      description: null,
      description_json: null,
    });
  });

  it('respeita bloqueios existentes e pede confirmação antes de excluir subtarefas', async () => {
    const base = { project_id: projectId, created_by: owner };
    const [parent] = await db
      .insert(tasks)
      .values({ ...base, title: 'Principal' })
      .returning();
    const [child] = await db
      .insert(tasks)
      .values({ ...base, title: 'Filha', parent_task_id: parent.id })
      .returning();
    await db.insert(taskDependencies).values({
      project_id: projectId,
      task_id: parent.id,
      blocked_by_task_id: child.id,
    });
    const path = `${url}/${parent.id}`;
    const details = await request(server).get(path).set(auth).expect(200);
    expect(details.body).toMatchObject({
      subtasks: [{ id: child.id }],
      blocked_by: [{ id: child.id }],
    });
    await request(server)
      .patch(path)
      .set(auth)
      .send({ status: 'done' })
      .expect(409);
    await request(server)
      .patch(`${url}/${child.id}`)
      .set(auth)
      .send({ status: 'done' })
      .expect(200);
    await request(server)
      .patch(path)
      .set(auth)
      .send({ status: 'done' })
      .expect(200);
    await request(server)
      .patch(`${url}/${child.id}`)
      .set(auth)
      .send({ status: 'todo' })
      .expect(200);
    const result = await request(server).get(path).set(auth).expect(200);
    expect((result.body as Task).status).toBe('done');
    await request(server).delete(path).set(auth).expect(409);
    await request(server)
      .delete(`${path}?confirmSubtasks=true`)
      .set(auth)
      .expect(204);
    await request(server).get(`${url}/${child.id}`).set(auth).expect(404);
  });

  it('comenta, responde no mesmo comentário e conta no card', async () => {
    const [task, sibling, foreign] = await db
      .insert(tasks)
      .values([
        { project_id: projectId, created_by: owner, title: 'Comentada' },
        { project_id: projectId, created_by: owner, title: 'Irmã' },
        { project_id: otherId, created_by: outsider, title: 'Outro projeto' },
      ])
      .returning();
    const body_json = (text: string) => ({
      type: 'doc',
      content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
    });
    const commentsOf = (id: string) => `${url}/${id}/comments`;
    const path = commentsOf(task.id);
    const post = (data: object, to = path) =>
      request(server).post(to).set(auth).send(data);

    await request(server).get(path).expect(401);
    await request(server).get(path).set(auth).expect(200, []);
    await request(server).get(commentsOf(foreign.id)).set(auth).expect(404);
    await request(server)
      .get(`/projects/${otherId}/tasks/${foreign.id}/comments`)
      .set(auth)
      .expect(403);
    await post({ body_json: body_json('X') }, commentsOf(foreign.id)).expect(
      404,
    );

    const created = await post({ body_json: body_json('Olá') }).expect(201);
    const root = created.body as TaskComment;
    expect(root).toMatchObject({
      task_id: task.id,
      parent_comment_id: null,
      body_json: body_json('Olá'),
      author: { id: member, initials: 'TA' },
    });
    expect(root.author).not.toHaveProperty('password_hash');
    const replied = await post({
      body_json: body_json('Resposta'),
      parent_comment_id: root.id,
    }).expect(201);
    const reply = replied.body as TaskComment;
    expect(reply.parent_comment_id).toBe(root.id);

    for (const invalid of [
      {},
      { body_json: null },
      { body_json: body_json('  ') },
      { body_json: { type: 'doc', content: [{ type: 'video' }] } },
      { body_json: body_json('X'), parent_comment_id: reply.id },
      { body_json: body_json('X'), parent_comment_id: randomUUID() },
      { body_json: body_json('X'), created_by: owner },
    ]) {
      await post(invalid).expect(400);
    }
    await post(
      { body_json: body_json('X'), parent_comment_id: root.id },
      commentsOf(sibling.id),
    ).expect(400);

    await request(server).get(path).set(auth).expect(200, [root, reply]);
    const list = await request(server).get(url).set(auth).expect(200);
    const counts = (list.body as TaskSummary[]).map((t) => [t.id, t.comments]);
    expect(Object.fromEntries(counts)).toEqual({
      [task.id]: 2,
      [sibling.id]: 0,
    });
    await request(server).delete(`${url}/${task.id}`).set(auth).expect(204);
  });
});
