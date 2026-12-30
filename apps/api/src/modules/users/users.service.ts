import { Injectable, NotFoundException } from '@nestjs/common';
import { FilesService } from '@/modules/files/files.service';
import { publicFileUrl } from '@/storage/public-file-url';
import {
  NewUserRecord,
  PublicUserRecord,
  UserProfile,
  UserRecord,
  UsersRepository,
} from './users.repository';

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly files: FilesService,
  ) {}

  create(CurrentUserDto) {
    return `This action adds a new ${CurrentUserDto}}user`;
  }

  findAll() {
    return this.usersRepository.findAll();
  }

  async allExist(ids: string[]): Promise<boolean> {
    return (await this.usersRepository.countExisting(ids)) === ids.length;
  }

  async findById(userId: string): Promise<PublicUserRecord> {
    const foundedUser = await this.usersRepository.findById(userId);

    if (!foundedUser) throw new NotFoundException('Usuário não encontrado');

    return foundedUser;
  }

  async findProfile(userId: string): Promise<UserProfile> {
    const profile = await this.usersRepository.findProfile(userId);
    if (!profile) throw new NotFoundException('Usuário não encontrado');
    return profile;
  }

  /** A foto anterior só é apagada depois que a nova já está valendo. */
  async setAvatar(userId: string, fileId: string) {
    const file = await this.files.publishImage(userId, fileId, 'avatars');
    const previousId = await this.usersRepository.setAvatar(userId, file.id);
    if (previousId) await this.files.remove(previousId);
    return { avatar_url: publicFileUrl(file.object_key) };
  }

  async removeAvatar(userId: string): Promise<void> {
    const previousId = await this.usersRepository.setAvatar(userId, null);
    if (previousId) await this.files.remove(previousId);
  }

  /** Inclui password_hash — não devolver direto em respostas HTTP. */
  findByEmail(email: string): Promise<UserRecord | undefined> {
    return this.usersRepository.findByEmail(email);
  }

  emailExists(email: string): Promise<boolean> {
    return this.usersRepository.existsByEmail(email);
  }

  createUser(data: NewUserRecord) {
    return this.usersRepository.create(data);
  }

  update() {
    return `This action updates a  user`;
  }

  remove() {
    return `This action removes a user`;
  }
}
