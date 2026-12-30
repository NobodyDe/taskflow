import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { UpdateProjectDto } from './update-project.dto';

async function invalidFields(changes: object) {
  const dto = plainToInstance(UpdateProjectDto, {
    projectId: 'p1',
    ...changes,
  });
  const errors = await validate(dto);
  return errors.map((error) => error.property);
}

describe('UpdateProjectDto', () => {
  it('rejeita status fora da lista', async () => {
    expect(await invalidFields({ status: 'done' })).toEqual(['status']);
    expect(await invalidFields({ status: 'at_risk' })).toEqual(['status']);
  });

  it.each(['backlog', 'planned', 'in_progress', 'completed', 'canceled'])(
    'aceita o status %s',
    async (status) => {
      expect(await invalidFields({ status })).toEqual([]);
    },
  );

  it.each([{ icon: 'rocket' }, { icon: null }, { color_hex: '#F2803a' }])(
    'aceita %j',
    async (changes) => {
      expect(await invalidFields(changes)).toEqual([]);
    },
  );

  // O banco recusa essas cores: sem a validação, a resposta seria 500.
  it.each([
    ['icon', '../rocket'],
    ['color_hex', 'red'],
    ['color_hex', '#fff'],
    ['color_hex', null],
  ])('recusa %s = %j', async (field, value) => {
    expect(await invalidFields({ [field]: value })).toEqual([field]);
  });
});
