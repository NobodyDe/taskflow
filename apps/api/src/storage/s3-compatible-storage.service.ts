import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
  S3ServiceException,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { publicFileUrl } from './public-file-url';
import {
  type PresignedUpload,
  type StoredObject,
  StorageService,
} from './storage.service';

/** Cloudflare R2 hoje; serve para qualquer provedor que fale o protocolo S3. */
@Injectable()
export class S3CompatibleStorageService extends StorageService {
  private readonly client: S3Client;
  private readonly bucket: string;

  constructor(config: ConfigService) {
    super();
    // Falha ao subir, e não na primeira foto, se faltar o domínio público.
    publicFileUrl('');
    this.bucket = required(config, 'PUBLIC_STORAGE_BUCKET');
    this.client = new S3Client({
      region: 'auto',
      endpoint: required(config, 'STORAGE_ENDPOINT'),
      credentials: {
        accessKeyId: required(config, 'STORAGE_ACCESS_KEY'),
        secretAccessKey: required(config, 'STORAGE_SECRET_KEY'),
      },
      // O padrão do SDK põe na URL o checksum de um corpo vazio, que o arquivo do navegador nunca teria.
      requestChecksumCalculation: 'WHEN_REQUIRED',
      responseChecksumValidation: 'WHEN_REQUIRED',
    });
  }

  createPresignedUploadUrl(upload: PresignedUpload): Promise<string> {
    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: upload.key,
      ContentType: upload.mimeType,
      ContentLength: upload.sizeBytes,
    });
    return getSignedUrl(this.client, command, {
      expiresIn: upload.expiresInSeconds,
      // Sem isto, o tipo fica fora da assinatura e o navegador poderia enviar outro.
      signableHeaders: new Set(['content-type']),
    });
  }

  createPresignedDownloadUrl(
    key: string,
    expiresInSeconds: number,
  ): Promise<string> {
    const command = new GetObjectCommand({ Bucket: this.bucket, Key: key });
    return getSignedUrl(this.client, command, { expiresIn: expiresInSeconds });
  }

  async getObjectSize(key: string): Promise<number | null> {
    try {
      const { ContentLength } = await this.client.send(
        new HeadObjectCommand({ Bucket: this.bucket, Key: key }),
      );
      return ContentLength ?? 0;
    } catch (error) {
      if (isNotFound(error)) return null;
      throw error;
    }
  }

  async getObject(key: string): Promise<Buffer> {
    const { Body } = await this.client.send(
      new GetObjectCommand({ Bucket: this.bucket, Key: key }),
    );
    return Buffer.from((await Body?.transformToByteArray()) ?? []);
  }

  async putObject(object: StoredObject): Promise<void> {
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: object.key,
        Body: object.body,
        ContentType: object.mimeType,
        CacheControl: object.cacheControl,
      }),
    );
  }

  async deleteObject(key: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({ Bucket: this.bucket, Key: key }),
    );
  }
}

/** getOrThrow aceita texto vazio, que é como as variáveis vêm no .env.example. */
function required(config: ConfigService, name: string): string {
  const value = config.get<string>(name);
  if (!value) throw new Error(`${name} não definida`);
  return value;
}

function isNotFound(error: unknown): boolean {
  return (
    error instanceof S3ServiceException &&
    error.$metadata.httpStatusCode === 404
  );
}
