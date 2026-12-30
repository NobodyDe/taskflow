import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateAuthDto } from './dto/create-auth.dto';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/loginDto.dto';
import { JwtService } from '@nestjs/jwt';
import { RateLimitService } from '../../rate-limit/rate-limit.service';
import {
  ACCESS_TOKEN_TTL_SECONDS,
  REFRESH_TOKEN_TTL_SECONDS,
} from './auth.constants';

type AuthPayload = {
  sub: string;
  email: string;
};

type AuthTokens = {
  access_token: string;
  refresh_token: string;
};

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly rateLimit: RateLimitService,
  ) {}

  async createAccount(dto: CreateAuthDto): Promise<AuthTokens> {
    if (await this.usersService.emailExists(dto.email)) {
      throw new ConflictException('E-mail já está em uso');
    }

    const password_hash = await bcrypt.hash(dto.password, 10);

    const createdUser = await this.usersService.createUser({
      first_name: dto.first_name,
      last_name: dto.last_name,
      position: dto.position,
      color_hex: dto.color_hex,
      email: dto.email,
      password_hash,
    });

    const payload = { sub: createdUser.id, email: createdUser.email };

    return this.generateTokens(payload);
  }

  async checkEmail(email: string, ip: string) {
    // Toda consulta conta: "e-mail não existe" é um resultado legítimo (leva ao cadastro),
    // então o que limitamos aqui é o volume por IP, contra enumeração de e-mails.
    await this.rateLimit.assertNotBlocked('checkEmail', ip);
    await this.rateLimit.registerAttempt('checkEmail', ip);

    return { userEmailExist: await this.usersService.emailExists(email) };
  }

  async singIn(dto: LoginDto, ip: string): Promise<AuthTokens> {
    // e-mail+IP (e não só e-mail): um atacante não consegue bloquear a conta
    // da vítima, que continua entrando normalmente de outro IP.
    const userIpKey = `${dto.email.trim().toLowerCase()}:${ip}`;

    await Promise.all([
      this.rateLimit.assertNotBlocked('login', userIpKey),
      this.rateLimit.assertNotBlocked('loginIp', ip),
    ]);

    const foundedUser = await this.findUserByCredentials(dto);

    if (!foundedUser) {
      await Promise.all([
        this.rateLimit.registerAttempt('login', userIpKey),
        this.rateLimit.registerAttempt('loginIp', ip),
      ]);
      throw new UnauthorizedException('Credenciais inválidas');
    }

    await this.rateLimit.reset('login', userIpKey);

    // A foto fica fora do token: ela muda antes de ele expirar.
    const {
      password_hash,
      avatar_file_id,
      created_at,
      updated_at,
      id,
      ...userDetais
    } = foundedUser;

    const payload = { sub: foundedUser.id, ...userDetais };

    return this.generateTokens(payload);
  }

  /** Retorna o usuário só se e-mail e senha conferem; senão, undefined (sem dizer qual errou). */
  private async findUserByCredentials(dto: LoginDto) {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) return undefined;

    const isPasswordValid = await bcrypt.compare(
      dto.password,
      user.password_hash,
    );
    return isPasswordValid ? user : undefined;
  }

  async refreshToken(refreshToken: string) {
    try {
      const payload = this.jwtService.verify<AuthPayload>(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET,
      });

      // findById lança NotFound se não existir; o catch abaixo converte em 401.
      const foundedUser = await this.usersService.findById(payload.sub);

      const { created_at, updated_at, id, ...userDetais } = foundedUser;

      const newPayload = { sub: foundedUser.id, ...userDetais };

      return this.generateTokens(newPayload);
    } catch {
      throw new UnauthorizedException(
        'token de atualização inválido ou expirado',
      );
    }
  }

  private generateTokens(payload: AuthPayload): AuthTokens {
    return {
      access_token: this.jwtService.sign(payload, {
        expiresIn: ACCESS_TOKEN_TTL_SECONDS,
      }),
      refresh_token: this.jwtService.sign(payload, {
        secret: process.env.JWT_REFRESH_SECRET,
        expiresIn: REFRESH_TOKEN_TTL_SECONDS,
      }),
    };
  }

  remove(id: number) {
    return `This action removes a #${id} auth`;
  }
}
