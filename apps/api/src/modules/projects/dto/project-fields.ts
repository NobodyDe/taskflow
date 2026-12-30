import { applyDecorators } from '@nestjs/common';
import { IsOptional, Matches, MaxLength, ValidateIf } from 'class-validator';

// Diferente de IsOptional, recusa null: essas colunas não aceitam nulo.
export const OptionalNotNull = () =>
  ValidateIf((_, value) => value !== undefined);

export const IsHexColor = () =>
  Matches(/^#[0-9a-f]{6}$/i, { message: 'Use uma cor no formato #RRGGBB' });

/** Confere só o formato: a lista de ícones é do front. Null volta ao ícone padrão. */
export const IsIconName = () =>
  applyDecorators(
    IsOptional(),
    MaxLength(40),
    Matches(/^[a-z0-9]+(-[a-z0-9]+)*$/, { message: 'Ícone inválido' }),
  );
