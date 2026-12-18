import { Test, TestingModule } from '@nestjs/testing';
import { ColumnsService } from './columns.service';
import { ColumnsRepository } from './columns.repository';

// Dependências mockadas: este teste só garante que o Nest consegue montar a classe.
describe('ColumnsService', () => {
  let service: ColumnsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ColumnsService,
        { provide: ColumnsRepository, useValue: {} },
      ],
    }).compile();

    service = module.get<ColumnsService>(ColumnsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
