# Cache de projetos (Redis)

`GET /projects` usa **cache-aside** via `CacheService` (`src/redis/cache.service.ts`):

- `getOrSet(key, ttl, loader)`: lê do Redis; se não houver, executa o `loader`, grava e devolve.
- `invalidate(...keys)`: apaga as chaves; a próxima leitura recarrega do banco.

Chave: `projects:user:{userId}` — TTL de 10 min.
Se o Redis cair, tudo continua funcionando direto no banco (só fica mais lento).

## Regra: apagar, não atualizar

Ao mudar dados, **apague** a chave em vez de editar a lista em cache. Duas escritas
simultâneas editando a lista podem deixá-la errada; apagar é sempre seguro.

## Pontos de atenção

- **Invalidação pendente:** `create` e `remove` ainda são stubs, e não há endpoint para
  adicionar/remover membros. Quando existirem:
  - adicionar/remover membro → `cache.invalidate(userProjectsKey(userId))`
  - remover projeto → `invalidateMembersCache(projectId)`, buscando os membros **antes**
    do delete (o cascade apaga os vínculos).
- **O dono precisa estar em `projects_members`:** a listagem e a invalidação dependem disso.
  Se o `create` não inserir o dono como membro, ele não vê o projeto nem tem o cache limpo.
- **Corrida rara:** uma leitura antiga pode regravar o cache logo depois da invalidação.
  O TTL de 10 min limita o tempo de dado velho — o TTL é rede de segurança, não o mecanismo principal.
- **Cache stampede:** se `findAllByUser` ficar lento, considerar proteção contra muitas
  requisições na mesma chave expirada ao mesmo tempo. Hoje não vale a complexidade.
- **Evitar a requisição no client:** o cache do servidor deixa a requisição barata, mas ela
  ainda acontece. Para evitar refetch a cada refresh, use `staleTime` (TanStack Query) ou
  `shareReplay` (Angular).
- **Não usar `CacheInterceptor` do `@nestjs/cache-manager`:** ele monta a chave pela URL,
  então `GET /projects` vazaria os projetos de um usuário para outro.
