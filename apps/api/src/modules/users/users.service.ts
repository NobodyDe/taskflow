import { Injectable, NotFoundException } from '@nestjs/common';
import {
  NewUserRecord,
  PublicUserRecord,
  UserRecord,
  UsersRepository,
} from './users.repository';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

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
