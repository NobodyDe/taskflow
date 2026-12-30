# Gestão de arquivos: base e imagens públicas

Data: 2026-12-30 · Abordagem aprovada: upload por URL assinada e conversão para WebP na confirmação.

Itens marcados com **(proposta)** não foram discutidos na conversa e precisam do seu ok na revisão.

## Intenção

Criar uma base única para os arquivos do TaskFlow, no Cloudflare R2, começando pela foto de perfil e pela
foto do projeto. PDF, xlsx e anexos privados vão usar a mesma base depois.

## Objetivos

- Enviar, trocar e remover a foto de perfil e a foto do projeto.
- Mostrar essas fotos onde hoje aparecem iniciais ou o quadrado de cor. Sem foto, nada muda.
- Isolar o provedor de storage: o resto da API não conhece o SDK da AWS nem o R2.

## Não-objetivos

- Bucket privado, telas de PDF e xlsx, anexos de tarefa e migração de `task_attachments`.
- Recorte de imagem na tela, foto na criação do projeto e GIF animado.
- HEIC: a versão padrão do `sharp` não lê esse formato.
- Limite de envios por usuário.

**Não pode acontecer:** um arquivo que não é imagem virar foto, ou a foto atual sumir porque o envio da nova falhou.

## Abordagens

| Decisão | Opções | Escolha e motivo |
|---|---|---|
| Upload | URL assinada · arquivo passando pela API | **URL assinada.** Para um avatar o ganho é pequeno, mas o mesmo caminho serve para PDF e xlsx grandes. Custa três etapas em vez de uma |
| Imagem publicada | Converter para WebP · manter a original | **Converter.** Remove o GPS da foto, transforma SVG em pixels (sem script) e reduz o peso. A original não é guardada |
| Buckets | Público e privado · só o público | **Só o público, `taskflow-public-dev`,** por decisão sua. Veja a consequência abaixo |

**Consequência de usar um bucket só.** O arquivo original fica no bucket público, em `uploads/<uuid>`, entre o
envio e a confirmação. Normalmente são segundos. Se a pessoa abandonar o envio, ele fica até a regra de limpeza
apagar, em cerca de 1 a 2 dias. A chave é aleatória e só quem enviou a conhece, então serve para desenvolvimento.
**Antes de produção ou de qualquer arquivo privado, `uploads/` precisa ir para um bucket privado**, porque no R2 o
acesso público vale para o bucket inteiro.

## Fluxo

```
Navegador                       API                                  R2
   │ POST /files/uploads         │                                    │
   ├────────────────────────────►│ grava PENDING, assina a URL        │
   │◄──────── file_id, upload_url┤                                    │
   │ PUT upload_url (arquivo) ───┼───────────────────────────────────►│ uploads/<uuid>
   │ PUT /users/me/avatar        │                                    │
   ├────────────────────────────►│ confere o tamanho, lê e converte ◄─┤
   │                             │ grava avatars/<uuid>.webp ────────►│
   │                             │ marca ACTIVE e troca a foto        │
   │◄───────────────── avatar_url┤ apaga o original e a foto antiga ─►│
```

Confirmar e usar o arquivo são o mesmo pedido, para não existir foto confirmada que ninguém usa.

## Dados

Uma migration nova, `0008`.

**`stored_files`**

| Coluna | Regra |
|---|---|
| `id` | uuid, chave primária |
| `object_key` | text, único. Só a chave, nunca a URL |
| `original_name` | varchar(255) |
| `mime_type` | text |
| `size_bytes` | bigint, maior que zero |
| `visibility` | enum `PUBLIC`, `PRIVATE`. Padrão `PUBLIC`. Nesta etapa só existe `PUBLIC` |
| `status` | enum `PENDING`, `ACTIVE`. Padrão `PENDING` |
| `owner_id` | referência a `users`, `on delete set null`. Apagar a conta não pode apagar a chave, senão o objeto fica órfão no R2 |
| `created_at` | timestamptz |

Ao virar `ACTIVE`, `object_key`, `mime_type` e `size_bytes` passam a descrever o WebP publicado.

**Vínculos.** `users.avatar_file_id` e `projects.image_file_id`, opcionais, com `on delete set null`.

**Chaves.** `uploads/<uuid>`, `avatars/<uuid>.webp` e `projects/<uuid>.webp`. O modelo `orgs/42/...` não se aplica,
porque o app não tem organizações.

## Storage na API

`StorageService` é uma classe abstrata com o papel da sua `IStorageService`. O motivo é técnico: interfaces do
TypeScript não existem em tempo de execução, e o Nest precisa de algo real para injetar.

| Método | Uso |
|---|---|
| `createPresignedUploadUrl` | Envio pelo navegador. Vale 5 minutos |
| `createPresignedDownloadUrl` | Pedido por você. Sem uso até existirem arquivos privados |
| `getObjectSize`, `getObject`, `putObject` | Conferência e conversão |
| `deleteObject` | Limpeza |

`S3CompatibleStorageService` a implementa com `@aws-sdk/client-s3` e `@aws-sdk/s3-request-presigner`. Um
`StorageModule` global a disponibiliza para toda a API, como já acontece com banco e Redis.

A URL pública é `CDN_PUBLIC_URL` ou, se vazia, `DEV_CDN_PUBLIC_URL`. O `r2.dev` tem limite de requisições e é só para
desenvolvimento.

## API

Todas as rotas exigem token.

| Método | Rota | Resultado |
|---|---|---|
| POST | `/files/uploads` | 201 com `file_id` e `upload_url`. Entrada: `original_name`, `mime_type`, `size_bytes` |
| PUT | `/users/me/avatar` | 200 com `avatar_url`. Entrada: `file_id` |
| DELETE | `/users/me/avatar` | 204 |
| PUT | `/projects/:projectId/image` | 200 com `image_url`. Entrada: `file_id`. Qualquer membro, como na edição |
| DELETE | `/projects/:projectId/image` | 204. Qualquer membro |

Pessoas passam a ter `avatar_url` e os itens de `GET /projects` passam a ter `image_url`, ambos `string | null`.

### Regras

1. Tipos aceitos: PNG, JPEG, WebP, GIF, AVIF, TIFF e SVG. Até 5 MB (5 × 1024 × 1024 bytes).
2. O tipo e o tamanho declarados fazem parte da assinatura. A garantia é a confirmação, que confere o tamanho real e o
   formato lido do conteúdo, não o tipo declarado. Testado no R2 em 2026-12-30: tipo ou tamanho diferente recebe 403.
3. A imagem é girada conforme o EXIF e cabe em 512 × 512, sem ampliar nem distorcer. Acima de 50 megapixels, é recusada.
   SVG é desenhado em um processo à parte, encerrado após 5 segundos, porque um SVG pequeno pode levar horas.
4. Só quem criou o envio pode confirmá-lo, e uma vez só. Nos outros casos, 404.
5. Arquivo ausente, grande demais ou que não é imagem responde 400, e a foto atual continua.
6. Cada foto tem uma chave nova, com cache de 1 ano no navegador.
7. Se apagar um objeto antigo falhar, a troca vale mesmo assim. O erro vai para o log e a linha fica no banco.
8. **(proposta)** O token de login não leva a foto, porque ficaria desatualizado. A tela a lê de `GET /users/me`.

**Limpeza.** Uma regra do R2 apaga `uploads/` após 1 dia. A cada novo envio, a API apaga as linhas `PENDING` com mais
de 1 dia.

**Cache.** A chave da lista de projetos passa de `projects:v2` para `projects:v3`, porque o formato muda.

## Telas

- **Preferências → Profile:** clicar na foto abre o seletor de arquivos. Com foto, abre um menu com "Trocar foto" e
  "Remover foto".
- **Cabeçalho do projeto:** o mesmo, no ícone do projeto.
- Durante o envio aparece um indicador, e um erro aparece ao lado da foto, em português.
- Se a imagem não carregar, voltam as iniciais ou a cor.
- **(proposta)** As 13 cópias do círculo de iniciais viram um componente só, `PersonAvatar`.

## O que você precisa fazer no painel do Cloudflare

O token do `.env` lê objetos do bucket, mas não pode ver nem alterar estas configurações.

1. **CORS** do `taskflow-public-dev`:
   ```json
   [{ "AllowedOrigins": ["http://localhost:5173"], "AllowedMethods": ["PUT"], "AllowedHeaders": ["content-type"], "MaxAgeSeconds": 3600 }]
   ```
2. **Lifecycle:** apagar objetos com prefixo `uploads/` após 1 dia.

Sem o item 1, o navegador bloqueia o envio.

## Fica para quem implementa

Nomes internos, textos exatos dos erros e aparência do indicador de envio, seguindo o que já existe.
