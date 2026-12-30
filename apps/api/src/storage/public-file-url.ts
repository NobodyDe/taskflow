/**
 * Monta a URL pública na hora da resposta: o banco guarda só a chave.
 * Só serve para arquivos do bucket público.
 */
export function publicFileUrl(objectKey: string): string {
  const base = process.env.CDN_PUBLIC_URL || process.env.DEV_CDN_PUBLIC_URL;
  if (!base) {
    throw new Error('Defina CDN_PUBLIC_URL ou DEV_CDN_PUBLIC_URL');
  }
  return `${base.replace(/\/+$/, '')}/${objectKey}`;
}
