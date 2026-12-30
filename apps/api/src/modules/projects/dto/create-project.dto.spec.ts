import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateProjectDto } from './create-project.dto';

const minimal = { name: 'Site novo', color_hex: '#f97316' };
const id = '3f0c6a52-6a0e-4a53-9f43-0d3f3a5b1c11';
const body_json = {
  type: 'doc',
  content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Oi' }] }],
};

async function invalidFields(input: object) {
  const errors = await validate(plainToInstance(CreateProjectDto, input));
  return errors.map((error) => error.property);
}

describe('CreateProjectDto', () => {
  it('aceita só nome e cor', async () => {
    expect(await invalidFields(minimal)).toEqual([]);
  });

  it('aceita todos os campos preenchidos', async () => {
    const complete = {
      ...minimal,
      description: 'Resumo',
      status: 'planned',
      due_at: '2027-01-28T15:00:00.000Z',
      lead_id: id,
      member_ids: [id],
      tag_ids: [id],
      body_json,
    };
    expect(await invalidFields(complete)).toEqual([]);
  });

  it('aceita líder e corpo nulos', async () => {
    const input = { ...minimal, lead_id: null, body_json: null };
    expect(await invalidFields(input)).toEqual([]);
  });

  it.each(['rocket', 'dice-five', null])('aceita o ícone %j', async (icon) => {
    expect(await invalidFields({ ...minimal, icon })).toEqual([]);
  });

  it('remove os espaços das pontas do nome e do resumo', () => {
    const dto = plainToInstance(CreateProjectDto, {
      ...minimal,
      name: '  Site  ',
      description: '  Resumo  ',
    });
    expect([dto.name, dto.description]).toEqual(['Site', 'Resumo']);
  });

  it.each([
    ['name', undefined],
    ['name', '   '],
    ['name', 'a'.repeat(121)],
    ['color_hex', undefined],
    ['color_hex', 'red'],
    ['icon', ''],
    ['icon', 'Rocket'],
    ['icon', '-rocket'],
    ['icon', '../rocket'],
    ['icon', 'a'.repeat(41)],
    ['icon', 7],
    ['description', 'a'.repeat(2001)],
    ['description', null],
    ['status', 'planning'],
    ['status', null],
    ['due_at', 'amanhã'],
    ['due_at', '2027-01'],
    ['due_at', '2027-02-30'],
    ['due_at', '0000-01-01'],
    ['due_at', null],
    ['lead_id', 'maria'],
    ['member_ids', null],
    ['member_ids', [id, id]],
    ['member_ids', ['maria']],
    ['tag_ids', null],
    ['tag_ids', [id, id]],
    ['tag_ids', ['ui']],
    ['body_json', 'texto'],
    ['body_json', { type: 'doc', content: [{ type: 'video' }] }],
  ])('recusa %s = %j', async (field, value) => {
    expect(await invalidFields({ ...minimal, [field]: value })).toEqual([
      field,
    ]);
  });
});
