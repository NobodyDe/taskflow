/**
 * Cache em memória (L1) das chaves bloqueadas nesta instância.
 * Enquanto o bloqueio durar, quem insiste é recusado sem ir ao Redis.
 */
export class LocalBlockCache {
  private readonly blockedUntil = new Map<string, number>();

  add(key: string, durationMs: number): void {
    this.blockedUntil.set(key, Date.now() + durationMs);

    // Remove a entrada quando o bloqueio expira, para o Map não crescer sem limite.
    // unref(): o timer não impede o processo de encerrar.
    setTimeout(() => this.blockedUntil.delete(key), durationMs).unref();
  }

  remainingMs(key: string): number {
    const until = this.blockedUntil.get(key);
    return until ? Math.max(0, until - Date.now()) : 0;
  }
}
