import { ConflictException, Injectable } from '@nestjs/common';
import type { CreateTagInput } from '@taskflow/contracts';
import { TagsRepository } from './tags.repository';

@Injectable()
export class TagsService {
  constructor(private readonly tags: TagsRepository) {}

  findAll(projectId: string) {
    return this.tags.findAll(projectId);
  }

  async create(projectId: string, input: CreateTagInput) {
    const tag = await this.tags.create(projectId, input);
    if (!tag)
      throw new ConflictException(
        'Já existe uma tag com esse nome no projeto.',
      );
    return tag;
  }
}
