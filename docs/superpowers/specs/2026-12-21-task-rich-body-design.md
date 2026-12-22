# Corpo da tarefa com formatação (estilo Notion)

Data: 2026-12-21 · Abordagem aprovada: Tiptap + JSON em `jsonb`.

## Intenção

A descrição da tarefa hoje é um texto simples. Ela passa a ser um corpo formatado, editado direto na
página da tarefa e no modal Nova tarefa, com blocos inseridos pelo menu `/` como no Notion.

## Abordagens

| Decisão | Opções | Escolha e motivo |
|---|---|---|
| Editor | Tiptap · BlockNote · Lexical | **Tiptap.** MIT, versão 3.x, 161 KB gzip (BlockNote: 382 KB, 0.x). O visual fica todo nosso; em troca, montamos o menu `/`. Lexical também exigiria montar o menu, sem vantagem |
| Formato | JSON · Markdown · HTML · uma linha por bloco | **JSON do editor.** É o formato nativo, sem conversão. Markdown perdeu a quebra de linha em célula de tabela no teste de ida e volta. Uma linha por bloco só compensa quando blocos são referenciados sozinhos |
| Local | Coluna `jsonb` · arquivo `.md` | **Coluna.** Salva na mesma transação da tarefa, sem arquivo para sincronizar |

## Dados

- `tasks.description_json jsonb null`: o documento. É a fonte da verdade.
- `tasks.description text null`: texto puro **gerado pela API** a partir do documento. Alimenta a busca e o
  preview do card. O cliente deixa de enviá-lo.
- Tarefa antiga (`description_json` nulo, `description` preenchida) abre como parágrafos, um por linha. Só
  vira documento quando alguém a edita. Não há conversão em massa.
- Corpo vazio grava `null` nas duas colunas.
- A lista do quadro, as subtarefas e os bloqueadores **não** trazem `description_json`. Ele vem no detalhe
  da tarefa e na resposta de POST e PATCH.

## Validação na API

A API só aceita um documento com os blocos e marcas da lista compartilhada em `@taskflow/contracts` e com
links `http://`, `https://`, `mailto:` ou `tel:`. O resto responde 400. O editor usa a mesma lista e a
mesma regra de links, para nunca gerar algo que a API recuse. O limite de 100 KB por requisição, padrão do
Nest, continua: acima disso a API responde 413.

## Blocos e atalhos

| Menu `/` | Atalho | | Menu `/` | Atalho |
|---|---|---|---|---|
| Texto | | | Checklist | `[]` |
| Título 1 a 4 | `#` a `####` | | Toggle | `>` |
| Lista com marcadores | `-` | | Citação | `"` |
| Lista numerada | `1.` | | Código | ` ``` ` |
| Tabela | | | Divisor | `---` |

- `>` cria toggle e `"` cria citação, como no Notion. O padrão do Tiptap seria `>` para citação.
- Negrito, itálico, sublinhado, tachado, código e link usam os atalhos de teclado e a sintaxe usuais.
- O menu `/` filtra por nome e por apelido em inglês, sem diferenciar acentos. Setas navegam, Enter
  escolhe, Esc fecha. O rodapé mostra "Fechar menu · esc".
- Dentro de uma tabela, o menu oferece primeiro: inserir linha abaixo, inserir coluna à direita, excluir
  linha, excluir coluna e excluir tabela. Não oferece outra tabela.
- O menu não abre em bloco de código nem no título de um toggle.

## Salvamento na página

- Salva 800 ms depois da última tecla, ao sair do campo e ao sair da página.
- Uma gravação por vez. O que for digitado durante uma gravação vai na seguinte.
- O campo não trava enquanto salva. Mostra "Salvando…", "Salvo" ou o erro com "Tentar novamente".
- Abrir ou clicar sem editar não salva.
- Fechar a aba com algo não salvo mostra o aviso do navegador.
- Conteúdo que o editor não reconhece abre só para leitura, como texto puro, e nunca é sobrescrito.
- Edição simultânea: vale a última gravação. Se chegar uma versão nova enquanto o usuário não está
  editando, o editor a mostra.

No modal, o corpo é enviado junto com a tarefa. Ctrl+Enter continua criando a tarefa, e S, P, A, L e
Shift+P não disparam enquanto se digita no corpo.

## Não-objetivos

- Imagens, arquivos e menções dentro do corpo.
- Arrastar blocos, barra flutuante de formatação, exportar ou importar Markdown.
- Edição colaborativa em tempo real e histórico de versões.
- Checklist virar subtarefa ou contar no progresso.
- Formatação na descrição de projetos.
