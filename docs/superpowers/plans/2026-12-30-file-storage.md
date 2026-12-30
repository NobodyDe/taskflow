# Gestão de arquivos — plano de implementação

> **Para quem executa:** use superpowers:subagent-driven-development ou superpowers:executing-plans, tarefa por tarefa.
> Os passos usam `- [ ]`.

**Objetivo:** enviar, trocar e remover a foto de perfil e a do projeto, sobre uma base de arquivos reutilizável no R2.

**Arquitetura:** o navegador envia o arquivo ao R2 por uma URL assinada. Na confirmação, a API valida, converte para
WebP com `sharp`, publica e vincula ao usuário ou projeto. `StorageModule` (global) isola o provedor, e `FilesModule`
cuida de `stored_files`.

**Stack:** NestJS 11, Drizzle, PostgreSQL 17, `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`, `sharp`, React 19,
React Query, Radix, Tailwind 4.

**Spec:** `docs/superpowers/specs/2026-12-30-file-storage-design.md`

## Restrições globais

- Tipos: `image/png`, `image/jpeg`, `image/webp`, `image/gif`, `image/avif`, `image/tiff`, `image/svg+xml`.
- Limites: 5 × 1024 × 1024 bytes, 50 megapixels, saída de até 512 × 512. A URL de upload vale 300 segundos.
- Chaves: `uploads/<uuid>`, `avatars/<uuid>.webp`, `projects/<uuid>.webp`. O banco nunca guarda URL.
- Variáveis: `PUBLIC_STORAGE_BUCKET`, `CDN_PUBLIC_URL`, `DEV_CDN_PUBLIC_URL`, `STORAGE_ACCESS_KEY`,
  `STORAGE_SECRET_KEY`, `STORAGE_ENDPOINT`. Nunca imprimir nem versionar os valores.
- Chave de cache: `projects:v3:user:{id}`.
- Textos em português. Web sem ponto e vírgula, API com.
- Migrations e testes com banco rodam em um banco descartável, nunca no `taskflow`. Testes automáticos nunca acessam o R2.
- Sem commits: o usuário não pediu.

## Foco da revisão

1. Arquivo de texto renomeado para `.png`: responde 400 e a foto atual continua (Tarefas 3 e 4).
2. Foto de celular com rotação no EXIF: sai em pé e sem GPS (Tarefa 3).
3. Confirmar duas vezes, ou com o `file_id` de outra pessoa: responde 404 (Tarefa 4).
4. R2 falha ao apagar a foto antiga: a troca vale mesmo assim (Tarefa 3).
5. Escolher o mesmo arquivo de novo depois de um erro: o envio acontece outra vez (Tarefa 6, no navegador).

---

### Tarefa 1: contratos e banco

**Arquivos:** criar `packages/contracts/src/file.ts`, `apps/api/src/db/schema/stored_files.ts`,
`apps/api/drizzle/0008_*.sql`. Alterar `packages/contracts/src/index.ts`,
`packages/contracts/test/exports.test.mjs`, `apps/api/src/db/schema/{index,schema,projects}.ts`

**Produz:**
- `IMAGE_MIME_TYPES` (na ordem das restrições), `type ImageMimeType`, `MAX_IMAGE_BYTES = 5 * 1024 * 1024`
- `CreateUploadInput { original_name: string; mime_type: ImageMimeType; size_bytes: number }`
- `UploadTicket { file_id: string; upload_url: string }`
- Tabela `storedFiles`, colunas `user.avatar_file_id` e `projects.image_file_id`, relação `user.avatar`

- [x] Em `exports.test.mjs`, exigir a lista de tipos e `MAX_IMAGE_BYTES === 5242880` em ESM e CJS. Ver falhar.
- [x] Criar os contratos. `pnpm --filter @taskflow/contracts build` e `test`: passa.
- [x] Criar o schema conforme a tabela da spec, com check `size_bytes > 0`. `users` e `stored_files` se referenciam:
  anotar as duas referências como `(): AnyPgColumn => ...`, senão o TypeScript não infere os tipos.
- [x] `pnpm --filter api db:generate`. O SQL só pode criar dois enums, uma tabela, duas colunas e as FKs.
- [x] Migrar um banco descartável do zero até a 0008: termina sem erro.

### Tarefa 2: storage

**Arquivos:** criar `apps/api/src/storage/{storage.module,storage.service,s3-compatible-storage.service,public-file-url}.ts`
e `apps/api/src/storage/{s3-compatible-storage.service,public-file-url}.spec.ts`. Alterar `apps/api/package.json`,
`apps/api/src/app.module.ts`, `apps/api/.env.example`

**Produz:**

```ts
export interface PresignedUpload { key: string; mimeType: string; sizeBytes: number; expiresInSeconds: number }
export interface StoredObject { key: string; body: Buffer; mimeType: string; cacheControl: string }

export abstract class StorageService {
  abstract createPresignedUploadUrl(upload: PresignedUpload): Promise<string>;
  abstract createPresignedDownloadUrl(key: string, expiresInSeconds: number): Promise<string>;
  /** null quando o objeto não existe. */
  abstract getObjectSize(key: string): Promise<number | null>;
  abstract getObject(key: string): Promise<Buffer>;
  abstract putObject(object: StoredObject): Promise<void>;
  abstract deleteObject(key: string): Promise<void>;
}

export function publicFileUrl(objectKey: string): string;
```

- [x] Instalar `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner` e `sharp` em `api`.
- [x] Testes de `publicFileUrl`: usa `CDN_PUBLIC_URL`; se vazia, `DEV_CDN_PUBLIC_URL`; aceita barra no final sem duplicar.
- [x] Testes do serviço com credenciais falsas, sem rede. Ver falhar:

```ts
const url = new URL(await storage.createPresignedUploadUrl({
  key: 'uploads/abc', mimeType: 'image/png', sizeBytes: 10, expiresInSeconds: 300,
}));
expect(url.pathname).toContain('uploads/abc');
expect(url.searchParams.get('X-Amz-Expires')).toBe('300');
expect(url.searchParams.get('X-Amz-SignedHeaders')).toBe('content-length;content-type;host');
expect(url.search).not.toContain('checksum');
```

  Mais dois: a URL de download usa `GetObject` com o prazo pedido, e o construtor falha sem URL pública configurada.
- [x] Implementar. Decisões que o teste não mostra:
  - Cliente com `region: 'auto'` e `requestChecksumCalculation` e `responseChecksumValidation` em `'WHEN_REQUIRED'`.
    Desde a 3.729 o SDK inclui um checksum por padrão, e o navegador não teria como enviar o valor certo.
  - `getSignedUrl` ignora `Content-Type` por padrão: passar `signableHeaders: new Set(['content-type'])`.
  - `getObjectSize` converte só o 404 em `null`. Outros erros sobem.
  - `publicFileUrl` lê `process.env`, como `DrizzleService`, para os repositórios não precisarem injetar nada.
- [x] `StorageModule` com `@Global()`, no molde de `RedisModule`. Adicionar os seis nomes ao `.env.example`, sem valores.
- [x] `pnpm --filter api test`: passa.

### Tarefa 3: módulo de arquivos

**Arquivos:** criar `apps/api/src/modules/files/{files.module,files.controller,files.service,files.repository,convert-image}.ts`,
`dto/{create-upload,attach-file}.dto.ts`, `convert-image.spec.ts`, `files.service.spec.ts`. Alterar `app.module.ts`

**Consome:** `StorageService`, `storedFiles`, contratos da Tarefa 1.

**Produz:**
- `convertImage(input: Buffer): Promise<Buffer>`, que lança `BadRequestException` se não for uma imagem aceita
- `FilesService.createUpload(ownerId: string, input: CreateUploadInput): Promise<UploadTicket>`
- `FilesService.publishImage(ownerId: string, fileId: string, folder: 'avatars' | 'projects'): Promise<{ id: string; object_key: string }>`
- `FilesService.remove(fileId: string): Promise<void>`, que nunca lança por falha do storage
- `AttachFileDto { file_id: string }`, com `@IsUUID()`
- `POST /files/uploads`. `FilesModule` exporta `FilesService`

- [x] Testes de `convertImage`, com imagens geradas pelo próprio `sharp`. Ver falhar:
  - PNG, JPEG, GIF, AVIF, TIFF e SVG saem com `metadata().format === 'webp'`.
  - 1000 × 500 vira 512 × 256, e 100 × 50 continua 100 × 50.
  - JPEG 200 × 100 com `orientation: 6` e EXIF vira 100 × 200, com `metadata().exif` indefinido.
  - `Buffer.from('não sou imagem')`, um PNG cortado ao meio e um buffer vazio lançam `BadRequestException`.
- [x] Implementar com `limitInputPixels: 50_000_000`, `autoOrient()`, `resize` com `fit: 'inside'` e
  `withoutEnlargement`, e `webp()`. Conferir `metadata().format` contra a lista aceita (AVIF aparece como `heif`).
- [x] Testes de `FilesService`, com repositório e storage falsos. Ver falhar:
  - `createUpload` grava `PENDING` em `uploads/<uuid>` com o dono, assina por 300 segundos e apaga as linhas `PENDING`
    com mais de 1 dia.
  - `publishImage` grava em `avatars/<uuid>.webp`, com `image/webp` e `public, max-age=31536000, immutable`, ativa a
    linha com a chave e o tamanho novos e apaga o original.
  - Linha inexistente, de outro dono ou já `ACTIVE`: `NotFoundException`, sem ler o storage.
  - Objeto ausente ou com mais de 5 MB: `BadRequestException`, sem baixar o conteúdo.
  - Duas confirmações ao mesmo tempo: a que perde responde `NotFoundException` e apaga o WebP que gravou.
  - `remove` apaga o objeto e depois a linha. Se o objeto falhar, registra no log, mantém a linha e não lança.
- [x] Implementar. A ativação é um `UPDATE ... WHERE id = ? AND status = 'PENDING' RETURNING`, que decide a disputa.
- [x] DTO: `original_name` de 1 a 255, `mime_type` em `IMAGE_MIME_TYPES`, `size_bytes` inteiro de 1 a `MAX_IMAGE_BYTES`.
- [x] `pnpm --filter api test`: passa.

### Tarefa 4: foto de perfil e do projeto na API

**Arquivos:** alterar `packages/contracts/src/{user,project}.ts`, `apps/api/src/modules/users/users.{controller,service,repository,module}.ts`,
`apps/api/src/modules/projects/{project-member,projects.controller,projects.service,projects.repository,projects.module}.ts`,
`apps/api/src/modules/comments/{comments,project-comments}.repository.ts`,
`apps/api/src/modules/tasks/tasks.repository.ts`, `apps/api/src/modules/auth/auth.service.ts`, os specs afetados e
`apps/api/test/{projects,app}.e2e-spec.ts`. Criar `apps/api/test/files.e2e-spec.ts`

**Consome:** `FilesService.publishImage`, `FilesService.remove`, `publicFileUrl`, `AttachFileDto`.

**Produz:**
- `User.avatar_url: string | null`, também incluído no `Pick` de `ProjectMember`
- `ProjectWithTaskCounts.image_url: string | null`. Fica fora de `Project`, porque `PATCH /projects` não a devolve
- `memberShape = { columns, with: { avatar: { columns: { object_key: true } } } }`, no lugar de `memberColumns`
- `toProjectMember`, que troca `avatar: { object_key: string } | null` por `avatar_url`
- `UsersRepository.setAvatar(userId, fileId: string | null): Promise<string | null>` e
  `ProjectsRepository.setImage(projectId, fileId: string | null): Promise<string | null>`. As duas devolvem o id
  anterior e bloqueiam a linha com `for update` na transação, para trocas simultâneas não deixarem arquivo órfão
- `UsersService.findProfile(userId)`, usado só por `GET /users/me`: dados públicos, `email` e `avatar_url`
- As quatro rotas de foto da spec

- [x] `files.e2e-spec.ts`, no molde de `projects.e2e-spec.ts`, com `overrideProvider(StorageService)` e um storage em
  memória. Ver falhar:
  - 401 sem token nas cinco rotas. 400 para tipo fora da lista, 5 MB + 1 byte e `file_id` que não é UUID.
  - Fluxo completo do avatar: `avatar_url` aparece em `/users/me`, `/users`, membros, responsável da tarefa,
    comentários de tarefa e de projeto, e atividade.
  - Trocar apaga o objeto e a linha antigos. Remover responde 204 e volta para `null`. Remover sem foto também dá 204.
  - Texto declarado como PNG: 400, e a foto anterior continua em `/users/me` e no storage.
  - Confirmar de novo, ou com arquivo de outra pessoa: 404.
  - Projeto: um membro que não é dono consegue trocar, quem não é membro recebe 403, e a lista em cache de todos os
    membros já traz a `image_url` nova.
  - O token gerado no login não contém `avatar_file_id`, `avatar` nem `avatar_url`.
- [x] Alterar os contratos só agora, junto com quem os preenche, para a API compilar ao fim de cada tarefa.
- [x] Implementar. Decisões:
  - `findListItems` ganha `LEFT JOIN stored_files`, agrupa também por `stored_files.id` e não devolve `image_file_id`.
  - Em `findRecentActivity`, selecionar `avatar: { object_key }` ao lado de `actor`: o Drizzle só tipa um nível.
  - `findById` e `findByEmail` alimentam o token: retirar `avatar_file_id` antes de assinar.
  - Ordem da troca: publicar, vincular, e só então `remove` do anterior.
- [x] Trocar `projects:v2` por `projects:v3` no service, nos testes e em `apps/api/docs/cache-projects.md`. Incluir
  `avatar_url: null` no teste dos campos públicos.
- [x] `test`, `lint`, `build`, e `test:e2e --runInBand` e `test:db` no banco descartável: tudo passa.

### Tarefa 5: fotos nas telas que já existem

**Arquivos:** criar `apps/web/src/components/common/PersonAvatar.tsx`. Alterar `ProjectColorBadge.tsx` e quem o usa
(`ProjectWorkspaceHeader`, `ProjectCard`, `ProjectsListView`, `ProjectsTableView`), e os 13 lugares com iniciais:
`listLayout`, `CalendarTaskAvatar`, `TaskProperties`, `TaskDetailSidebar`, `TaskActivitySection`, `CommentAvatar`,
`Card`, `OverviewActivityCard`, `OverviewDetailsCard`, `OverviewUpcomingCard`, `ProfileButton`, `ProfileSection`,
`ProjectWorkspaceHeader`

**Produz:**
- `PersonAvatar({ initials, color, src, className }: { initials?: string; color?: string; src?: string | null; className?: string })`,
  sobre o `Avatar` do `radix-ui`, que já volta para as iniciais se a imagem falhar. O tamanho vem de `className`
- `ProjectColorBadge` com `imageUrl?: string | null`, com a mesma volta para a cor

- [x] Criar os dois e trocar as cópias locais, mantendo tamanho, borda e cor de cada lugar.
- [x] O usuário logado (`ProfileButton`, cabeçalho e campos de comentário) usa `useCurrentUserProfile().data?.avatar_url`.
- [x] `pnpm --filter web lint` e `build`: passam. No navegador, sem fotos, as telas continuam como antes.

### Tarefa 6: enviar, trocar e remover

**Arquivos:** criar `apps/web/src/lib/imageFile.ts`, `apps/web/test/imageFile.test.mjs`,
`apps/web/src/features/files/api.ts`, `apps/web/src/components/common/ImagePicker.tsx`. Alterar
`apps/web/src/lib/api-client.ts`, `features/preferences/{api.ts,components/sections/ProfileSection.tsx}`,
`features/projects/api.ts`, `ProjectWorkspaceHeader.tsx`

**Produz:**
- `imageFileError(file: { type: string; size: number }): string | null`
- `uploadToUrl(url: string, file: File): Promise<void>` em `api-client.ts`: `PUT` com `Content-Type`, sem cookies nem
  token, e `ApiError` se a resposta não for 2xx
- `uploadImage(file: File): Promise<string>`, que devolve o `file_id`
- `useUpdateAvatar()`, `useRemoveAvatar()`, `useUpdateProjectImage(projectId)`, `useRemoveProjectImage(projectId)`
- `ImagePicker({ label, hasImage, isPending, error, onSelect, onRemove, children })`

- [x] Testes de `imageFileError`: PNG de 5 MB exatos devolve `null`; 5 MB + 1 byte, `application/pdf`, `image/heic` e
  arquivo vazio devolvem mensagens em português. Ver falhar, implementar, ver passar.
- [x] Implementar os hooks. Trocar o avatar invalida todas as consultas, porque ele aparece em quase todas. A foto do
  projeto atualiza o item em `projectKeys.all`.
- [x] `ImagePicker`: sem foto, o clique abre o seletor. Com foto, abre um `DropdownMenu` com "Trocar foto" e "Remover
  foto". O `accept` usa `IMAGE_MIME_TYPES`, e o valor do input é limpo após cada escolha (foco 5).
- [x] Ligar em `ProfileSection` e no ícone de `ProjectWorkspaceHeader`.
- [x] `pnpm --filter web test`, `lint` e `build`: passam.

### Tarefa 7: verificação real e documentação

**Depende de você:** CORS e lifecycle configurados no painel, como na spec.

- [x] Com a API e o R2 de desenvolvimento, no navegador: enviar, trocar e remover as duas fotos. Conferir que a foto abre
  pela URL pública, que a antiga responde 404 e que `uploads/` fica vazio.
- [x] Enviar um texto renomeado para `.png` e repetir a escolha do mesmo arquivo: o erro aparece nas duas vezes.
- [x] Enviar à URL assinada um arquivo maior que o declarado. O esperado é o R2 responder 403. Se ele aceitar, a
  confirmação ainda barra: anotar o resultado na spec.
- [x] Conferir teclado e 390 px de largura. Remover do bucket os arquivos criados no teste.
- [x] README: variáveis, rotas, passos do painel e o aviso sobre o bucket privado antes de produção.
- [x] Testes, lint e build de todos os pacotes. Apagar o banco descartável.
