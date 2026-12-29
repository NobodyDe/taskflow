import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { UpdateProjectDto } from './update-project.dto';

async function statusErrors(status: unknown) {
  const dto = plainToInstance(UpdateProjectDto, { projectId: 'p1', status });
  const errors = await validate(dto);
  return errors.filter((e) => e.property === 'status');
}

describe('UpdateProjectDto', () => {
  it('rejeita status fora da lista', async () => {
    expect(await statusErrors('done')).toHaveLength(1);
    expect(await statusErrors('at_risk')).toHaveLength(1);
  });

  it.each(['backlog', 'planned', 'in_progress', 'completed', 'canceled'])(
    'aceita o status %s',
    async (status) => {
      expect(await statusErrors(status)).toHaveLength(0);
    },
  );
});
