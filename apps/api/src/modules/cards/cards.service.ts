import { Injectable } from '@nestjs/common';
import { CreateCardDto } from './dto/create-card.dto';
import { UpdateCardDto } from './dto/update-card.dto';
import { CardsRepository } from './cards.repository';

@Injectable()
export class CardsService {
  constructor(private readonly cardsRepository: CardsRepository) {}

  create(_createCardDto: CreateCardDto) {
    return 'This action adds a new card';
  }

  findAll(columnId: string) {
    return this.cardsRepository.findAllByColumn(columnId);
  }

  findOne(id: number) {
    return `This action returns a #${id} card`;
  }

  update(id: number, _updateCardDto: UpdateCardDto) {
    return `This action updates a #${id} card`;
  }

  remove(id: number) {
    return `This action removes a #${id} card`;
  }
}
