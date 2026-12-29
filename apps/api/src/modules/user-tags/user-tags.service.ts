import { ConflictException, Injectable } from '@nestjs/common';
import type { CreateTagInput } from '@taskflow/contracts';
import { UserTagsRepository } from './user-tags.repository';

@Injectable()
export class UserTagsService {
  constructor(private readonly tags: UserTagsRepository) {}

  findAll(userId: string) {
    return this.tags.findAll(userId);
  }

  async create(userId: string, input: CreateTagInput) {
    const tag = await this.tags.create(userId, input);
    if (!tag) {
      throw new ConflictException('Você já tem uma tag com esse nome.');
    }
    return tag;
  }

  async ownsAll(userId: string, ids: string[]): Promise<boolean> {
    if (ids.length === 0) return true;
    return (await this.tags.countOwned(userId, ids)) === ids.length;
  }
}
