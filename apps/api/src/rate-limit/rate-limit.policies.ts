export type RateLimitPolicy = {
  /** Ao atingir este número de tentativas dentro da janela, a chave é bloqueada. */
  maxAttempts: number;
  /** Janela (em segundos) em que as tentativas são contadas. */
  windowSeconds: number;
  /** Duração do bloqueio (em segundos). */
  blockSeconds: number;
};

const ONE_MINUTE = 60;
const FIFTEEN_MINUTES = 15 * ONE_MINUTE;

/**
 * Todas as regras de rate limit da aplicação num só lugar.
 * Para proteger uma nova rota: adicione uma policy aqui e use o RateLimitService.
 */
export const RATE_LIMIT_POLICIES = {
  // Step e-mail: conta TODA requisição por IP (protege contra enumeração de e-mails).
  checkEmail: {
    maxAttempts: 10,
    windowSeconds: ONE_MINUTE,
    blockSeconds: ONE_MINUTE,
  },
  // Step senha: 5 senhas erradas por e-mail+IP → bloqueio de 1 min.
  login: {
    maxAttempts: 5,
    windowSeconds: FIFTEEN_MINUTES,
    blockSeconds: ONE_MINUTE,
  },
  // Step senha: teto por IP contra "password spraying" (1 IP testando vários e-mails).
  loginIp: {
    maxAttempts: 20,
    windowSeconds: FIFTEEN_MINUTES,
    blockSeconds: FIFTEEN_MINUTES,
  },
} as const satisfies Record<string, RateLimitPolicy>;

export type RateLimitPolicyName = keyof typeof RATE_LIMIT_POLICIES;
