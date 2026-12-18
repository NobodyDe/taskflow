import { HttpException, HttpStatus } from '@nestjs/common';

export class TooManyAttemptsException extends HttpException {
  constructor(msBeforeRetry: number) {
    const retryAfterSeconds = Math.ceil(msBeforeRetry / 1000);

    super(
      {
        statusCode: HttpStatus.TOO_MANY_REQUESTS,
        message: `Muitas tentativas. Tente novamente em ${retryAfterSeconds} segundos.`,
        retryAfterSeconds,
      },
      HttpStatus.TOO_MANY_REQUESTS,
    );
  }
}
