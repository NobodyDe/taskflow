import { randomUUID } from 'node:crypto';
import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import {
  type CreateUploadInput,
  MAX_IMAGE_BYTES,
  type UploadTicket,
} from '@taskflow/contracts';
import { StorageService } from '@/storage/storage.service';
import { convertImage } from './convert-image';
import { FilesRepository, type StoredFileRecord } from './files.repository';

const UPLOAD_URL_TTL_SECONDS = 5 * 60;
const ABANDONED_AFTER_MS = 24 * 60 * 60 * 1000;
const PUBLISHED_MIME_TYPE = 'image/webp';
// Cada publicação tem uma chave nova, então o conteúdo de uma chave nunca muda.
const PUBLISHED_CACHE = 'public, max-age=31536000, immutable';

export type ImageFolder = 'avatars' | 'projects';

@Injectable()
export class FilesService {
  private readonly logger = new Logger(FilesService.name);

  constructor(
    private readonly filesRepository: FilesRepository,
    private readonly storage: StorageService,
  ) {}

  async createUpload(
    ownerId: string,
    input: CreateUploadInput,
  ): Promise<UploadTicket> {
    // Os objetos abandonados são apagados pela regra de lifecycle do bucket.
    await this.filesRepository.deletePendingBefore(
      new Date(Date.now() - ABANDONED_AFTER_MS),
    );

    const object_key = `uploads/${randomUUID()}`;
    const file_id = await this.filesRepository.create({
      ...input,
      owner_id: ownerId,
      object_key,
    });
    const upload_url = await this.storage.createPresignedUploadUrl({
      key: object_key,
      mimeType: input.mime_type,
      sizeBytes: input.size_bytes,
      expiresInSeconds: UPLOAD_URL_TTL_SECONDS,
    });
    return { file_id, upload_url };
  }

  /** Confere o envio e publica a versão convertida. Cada envio só pode ser publicado uma vez. */
  async publishImage(ownerId: string, fileId: string, folder: ImageFolder) {
    const upload = await this.filesRepository.findPending(ownerId, fileId);
    if (!upload) throw this.uploadNotFound();

    const body = await this.readAsWebp(upload);
    const object_key = `${folder}/${randomUUID()}.webp`;
    await this.storage.putObject({
      key: object_key,
      body,
      mimeType: PUBLISHED_MIME_TYPE,
      cacheControl: PUBLISHED_CACHE,
    });

    const activated = await this.filesRepository.activate(upload.id, {
      object_key,
      mime_type: PUBLISHED_MIME_TYPE,
      size_bytes: body.length,
    });
    if (!activated) {
      await this.tryDeleteObject(object_key);
      throw this.uploadNotFound();
    }

    await this.tryDeleteObject(upload.object_key);
    return { id: upload.id, object_key };
  }

  /** Nunca lança por falha do storage: quem chama já trocou a foto. */
  async remove(fileId: string): Promise<void> {
    const key = await this.filesRepository.findKey(fileId);
    if (!key) return;
    // Sem apagar o objeto, a linha fica: é ela que diz qual objeto sobrou.
    if (await this.tryDeleteObject(key)) {
      await this.filesRepository.delete(fileId);
    }
  }

  private async readAsWebp(upload: StoredFileRecord): Promise<Buffer> {
    const size = await this.storage.getObjectSize(upload.object_key);
    if (size === null) {
      throw new BadRequestException('O arquivo ainda não foi enviado.');
    }
    try {
      if (size > MAX_IMAGE_BYTES) {
        throw new BadRequestException('A imagem deve ter até 5 MB.');
      }
      return await convertImage(
        await this.storage.getObject(upload.object_key),
      );
    } catch (error) {
      if (error instanceof BadRequestException) await this.discard(upload);
      throw error;
    }
  }

  /** Só o envio: se outra confirmação já publicou a foto, ela não é tocada. */
  private async discard(upload: StoredFileRecord): Promise<void> {
    await this.tryDeleteObject(upload.object_key);
    await this.filesRepository.deletePending(upload.id);
  }

  private async tryDeleteObject(key: string): Promise<boolean> {
    try {
      await this.storage.deleteObject(key);
      return true;
    } catch (error) {
      this.logger.error(`Falha ao apagar ${key}: ${String(error)}`);
      return false;
    }
  }

  private uploadNotFound() {
    return new NotFoundException('Envio não encontrado ou já confirmado.');
  }
}
