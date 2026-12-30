export interface PresignedUpload {
  key: string;
  mimeType: string;
  sizeBytes: number;
  expiresInSeconds: number;
}

export interface StoredObject {
  key: string;
  body: Buffer;
  mimeType: string;
  cacheControl: string;
}

/**
 * Contrato do storage, sem nada de um provedor específico.
 * É classe abstrata, e não interface, porque o Nest injeta por um valor que
 * existe em tempo de execução, e as interfaces somem na compilação.
 */
export abstract class StorageService {
  abstract createPresignedUploadUrl(upload: PresignedUpload): Promise<string>;
  abstract createPresignedDownloadUrl(
    key: string,
    expiresInSeconds: number,
  ): Promise<string>;
  /** null quando o objeto não existe. */
  abstract getObjectSize(key: string): Promise<number | null>;
  abstract getObject(key: string): Promise<Buffer>;
  abstract putObject(object: StoredObject): Promise<void>;
  abstract deleteObject(key: string): Promise<void>;
}
