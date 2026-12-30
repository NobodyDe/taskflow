# Ícone e imagem do projeto

Data: 2026-12-30 · Design aprovado na conversa.

## Intenção

Reconhecer cada projeto de relance. Quem cria ou edita um projeto escolhe um ícone com cor **ou** uma imagem, no
mesmo seletor, em duas abas: **Ícones** e **Upload**.

## Abordagens

| Decisão | Opções | Escolha e motivo |
|---|---|---|
| Biblioteca | Phosphor · Tabler · Lucide | **Phosphor "fill"** (MIT): preenchidos e com todos os temas da referência. O Tabler não tem vários preenchidos (robô, foguete, casa) e o Lucide só tem contorno |
| Como carregar | Pacote React · só os desenhos usados | **Só os desenhos.** O pacote React leva seis pesos de cada ícone. Um script extrai do `@iconify-json/ph` (dependência de desenvolvimento) apenas os do catálogo |
| O que o banco guarda | Nome · SVG · enum | **Nome.** O catálogo é do front e muda sem migration |

## Dados e API

- `projects.icon varchar(40)`, nulo permitido. Nulo ou nome desconhecido aparece como cubo.
- POST e PATCH de projetos aceitam `icon` em minúsculas, números e hífens, com até 40 caracteres. A API não conhece o catálogo.
- O PATCH passa a exigir `color_hex` no formato `#RRGGBB`. Hoje um valor inválido chega ao banco e responde 500.
- O formato da lista muda, então a chave de cache vira `projects:v4:user:{id}`.

## Comportamento

- **Ícones:** 9 cores prontas e uma livre, busca em português e grade. Escolher um ícone fecha o seletor. Trocar a cor não fecha.
- **Upload:** escolher, trocar e remover imagem, com o fluxo de fotos que já existe. Arquivo inválido é recusado na hora.
- **Prioridade:** a imagem vence. Escolher um ícone remove a imagem, só depois de o ícone ser salvo. Mudar só a cor não remove.
- **Criação:** a imagem aparece como prévia e é enviada depois que o projeto existe, porque a rota exige o ID. Se o
  envio falhar, o modal avisa que o projeto foi criado e oferece tentar de novo ou abrir sem imagem.
- **Onde aparece:** cards, lista, tabela, cabeçalho, calendários e barra lateral.
- **Teclado:** a grade é uma única parada de Tab, e as setas andam entre os ícones.

## Não-objetivos

Emojis, arrastar e soltar arquivos, recorte de imagem, ícone para tarefas e lista de ícones na API.

**Não pode acontecer:** perder a imagem atual porque o ícone não foi salvo, ou criar o projeto duas vezes ao repetir o envio da imagem.
