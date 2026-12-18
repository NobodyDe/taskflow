import { Injectable } from '@nestjs/common';
import { CreateColumnDto } from './dto/create-column.dto';
import { UpdateColumnDto } from './dto/update-column.dto';
import { ColumnsRepository } from './columns.repository';

@Injectable()
export class ColumnsService {
  constructor(private readonly columnsRepository: ColumnsRepository) {}

  create(_createColumnDto: CreateColumnDto) {
    return 'This action adds a new column';
  }

  findAllByProject(projectId: string) {
    return this.columnsRepository.findAllByProject(projectId);
  }

  findOne(id: number) {
    return `This action returns a #${id} column`;
  }

  update(id: number, _updateColumnDto: UpdateColumnDto) {
    return `This action updates a #${id} column`;
  }

  remove(id: number) {
    return `This action removes a #${id} column`;
  }
}
