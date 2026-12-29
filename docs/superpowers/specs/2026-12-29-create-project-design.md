# Criação de projeto

Data: 2026-12-29 · Abordagem aprovada: um pedido único, gravado em uma transação.

Itens marcados com **(proposta)** não foram discutidos na conversa e precisam do seu ok na revisão.

## Intenção

Os botões "Projeto", "+" e "Crie o seu primeiro projeto" existem, mas não fazem nada, e `POST /projects` é
um stub. Este trabalho entrega a criação completa: um modal com nome, resumo, status, líder, membros,
prazo, tags e um corpo formatado que vira o primeiro comentário do projeto.

## Objetivos

- Criar um projeto pelo modal e cair no overview dele, já com tudo que foi preenchido.
- Trocar os status de projeto por Backlog, Planned, In Progress, Completed e Canceled.
- Dar tags aos projetos, com criação e escolha de cor no próprio seletor.

## Não-objetivos

- Prioridade, milestones, data de início, dependências e "Create with Agent".
- Editar líder, membros ou tags depois da criação.
- Editar ou apagar comentários. O corpo vira comentário, então um erro de digitação nele fica permanente
  até existir essa edição.
- Filtrar projetos por tag, e renomear ou excluir tags.
- Excluir projeto, que continua como stub.

**Não pode acontecer:** um projeto criado pela metade, ou o texto do modal perdido por causa de um erro da API.

## Abordagens

| Decisão | Opções | Escolha e motivo |
|---|---|---|
| Gravação | Pedido único · pedidos em sequência · rascunho ao abrir | **Pedido único.** Se algo falha, nada é criado e o texto continua no modal. Em sequência, uma falha no meio deixa o projeto sem corpo, e repetir duplica o projeto. O rascunho deixa projetos vazios na lista |
| Lista de tags | Por usuário · única do app · de cada projeto | **Por usuário.** Reutiliza as tags entre projetos sem mostrar nomes de uma conta para outra |
| Sem prazo escolhido | Projeto sem prazo · 30 dias | **30 dias.** O prazo continua obrigatório e o botão já abre mostrando a data |

## Dados

Uma migration nova, `0007`.

**Status.** O enum `project_status` passa a ser `backlog`, `planned`, `in_progress`, `completed`, `canceled`,
com padrão `backlog`. O Postgres não remove valores de um enum, então o tipo é recriado, com esta conversão:

| Antes | Depois |
|---|---|
| `planning` | `planned` |
| `in_progress` | `in_progress` |
| `at_risk` | `in_progress` |
| `on_hold` | `backlog` |
| `completed` | `completed` |

**Líder.** `projects.lead_id uuid null`, referência a `users` com `on delete set null`. É separado de
`owner_id` e não dá permissão extra.

**(proposta)** O overview já mostra "Líder", usando o dono. Para os projetos atuais não mudarem, a migration
copia `owner_id` para `lead_id`. Em projetos novos sem líder, o overview mostra "Sem líder".

**Tags.** Duas tabelas, com as mesmas regras de `tags` e `task_tags`:

- `user_tags`: `id`, `user_id` (cascade), `name`, `color_hex`. O nome não pode ser vazio nem repetir na lista
  do usuário, ignorando maiúsculas e espaços nas pontas. A cor segue `#RRGGBB`.
- `project_tags`: `project_id` e `tag_id`, ambos com cascade. A chave primária é o par.

As tags de tarefa não mudam.

## API

Todas as rotas exigem token. Hoje `POST /projects` e `GET /users` não exigem, e passam a exigir.

| Método | Rota | Resultado |
|---|---|---|
| POST | `/projects` | Cria o projeto e devolve, com HTTP 201, o mesmo formato de um item da lista |
| GET | `/users` | Todas as contas: `id`, nome, sobrenome, iniciais, cor e cargo. Nunca e-mail ou senha |
| GET | `/users/me/tags` | Tags do usuário logado, em ordem alfabética |
| POST | `/users/me/tags` | Cria uma tag com `name` (até 80 caracteres) e `color_hex`. Nome repetido: 409 |

`GET /projects` passa a trazer `lead_id` e `tags`.

### Entrada de `POST /projects`

| Campo | Regra |
|---|---|
| `name` | Obrigatório, sem espaços nas pontas, 1 a 120 caracteres |
| `color_hex` | Obrigatório, `#RRGGBB` |
| `description` | Opcional, até 2000 caracteres. Ausente grava `''` |
| `status` | Opcional. Ausente usa `backlog` |
| `due_at` | Opcional, ISO 8601. Ausente usa o padrão do banco, 30 dias |
| `lead_id` | Opcional |
| `member_ids` | Opcional, sem repetição |
| `tag_ids` | Opcional, sem repetição |
| `body_json` | Opcional, mesma validação dos comentários |

### Regras

1. O dono é o usuário do token, nunca um campo da entrada.
2. Os membros gravados são a união de dono, líder e `member_ids`, sem repetição.
3. Líder ou membro inexistente responde 400. Tag que não é do usuário também.
4. O corpo com texto vira um comentário principal, com o dono como autor. Sem texto, nenhum comentário é criado.
5. Projeto, membros, tags e comentário são gravados na mesma transação.
6. Depois do commit, o cache da lista de cada membro é apagado.
7. Acima de 100 KB, a API responde 413, como nas tarefas.

**Cache.** A lista fica até 10 minutos no Redis. Logo após a migration, ela ainda teria os status antigos, que
a tela não conhece mais. A chave passa de `projects:user:{id}` para `projects:v2:user:{id}`.

## Modal

Segue a imagem de referência, com as cores e o estilo do modal Nova tarefa. Textos em português, status em inglês.

```
┌──────────────────────────────────────────────────────┐
│ Novo projeto                                       ✕ │
│ [cubo]                                               │
│ Nome do projeto                                      │
│ Adicione um resumo curto…                            │
│ (Backlog) (Líder) (Membros) (28 jan) (Tags)          │
│ ──────────────────────────────────────────────────── │
│ Escreva uma descrição, um briefing ou reúna ideias…  │
│                                                      │
│                                                      │
├──────────────────────────────────────────────────────┤
│                                      [Criar projeto] │
└──────────────────────────────────────────────────────┘
```

- **Abertura:** botão "Projeto" na página de projetos, "+" da barra lateral e "Crie o seu primeiro projeto".
  O foco começa no nome.
- **Cubo:** abre o seletor de cor. O fundo usa a cor escolhida, e o desenho não muda. **(proposta)** Começa em
  laranja, como na imagem.
- **Status:** ícones em hexágono da imagem e números de 1 a 5. Começa em Backlog.
- **Líder:** uma pessoa ou "Sem líder". Começa vazio. **(proposta)** O botão usa "Líder", e não "Lead", porque
  o overview já usa essa palavra.
- **Membros:** seleção múltipla, com nome e cargo. Você e o líder aparecem marcados e não podem ser desmarcados.
- **Prazo:** o calendário das tarefas, já com a data de daqui a 30 dias. Não tem "Remover", porque o prazo é
  obrigatório. A data é enviada ao meio-dia local, para não mudar de dia em fusos próximos.
- **Tags:** o seletor das tarefas, com busca, "Criar “nome”" e cor. A tag criada entra na sua lista na hora,
  mesmo se o projeto for cancelado.
- **Corpo:** o editor das tarefas, com o menu `/`.
- **(proposta) Teclado:** S status, A líder, M membros, D prazo e L tags, fora dos campos de texto. Ctrl+Enter
  cria o projeto. São as mesmas letras do modal de tarefa.
- **Telas pequenas:** os botões quebram linha, o conteúdo rola e "Criar projeto" continua visível.

### Comportamento

- "Criar projeto" só fica ativo com um nome preenchido.
- Durante o envio, os campos travam e o botão mostra "Criando…". Um segundo clique não cria outro projeto.
- Com sucesso, o modal fecha e a tela vai para o overview do projeto, que já aparece na lista e na barra lateral.
- Com erro, o modal continua aberto, com tudo preenchido e uma mensagem acima do botão.
- **(proposta)** Fechar com ✕, Esc ou clique fora descarta o rascunho sem perguntar, como no modal de tarefa.

## Resto do app

- **Status:** os ícones em hexágono substituem os pontos coloridos no card, no filtro de projetos e no seletor
  do cabeçalho.
- **Cancelado:** não aparece como atrasado nem perto do prazo, no card e no Progresso do overview, como já
  ocorre com Completed.
- **Card do projeto:** mostra as tags. **(proposta)** Até três, e depois "+N". Lista e tabela não mudam.
- **Overview:** o card Detalhes mostra o líder por `lead_id` e ganha uma linha de tags.

## Testes

- **Contratos:** a nova lista de status, na ordem do enum.
- **API, unitários:** validação da entrada, união de membros sem repetição e corpo sem texto não gerando comentário.
- **API, e2e:** criação completa, rotas sem token, tag de outro usuário, líder inexistente, nada gravado quando
  a transação falha e `GET /users` sem e-mail.
- **Migration:** a conversão dos cinco status, em um banco com um projeto em cada um.
- **Web:** funções puras do rascunho (valores iniciais, dados enviados e membros fixos) e prazo de projeto cancelado.
- **No navegador:** o fluxo completo, o erro da API mantendo o texto e a largura de celular.

O README e `apps/api/docs/cache-projects.md` são atualizados com as rotas, os status e a nova chave de cache.

## Fica com quem implementa

- Onde colocar os componentes que tarefas e projetos passam a dividir (seletor, calendário, editor e tags).
- Como abrir o mesmo modal a partir dos três botões.
- Os tons exatos dos hexágonos, a partir da imagem.
