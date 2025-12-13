import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Sweet } from './entities/sweet.entity';
import { CreateSweetDto } from './dto/create-sweet.dto';

@Injectable()
export class SweetsService {
    constructor(
        @InjectRepository(Sweet)
        private sweetsRepository: Repository<Sweet>,
    ) { }

    create(createSweetDto: CreateSweetDto) {
        const sweet = this.sweetsRepository.create(createSweetDto);
        return this.sweetsRepository.save(sweet);
    }

    findAll() {
        return this.sweetsRepository.find();
    }

    async purchase(id: number) {
        const sweet = await this.sweetsRepository.findOne({ where: { id } });

        if (!sweet) {
            throw new NotFoundException(`Sweet with ID ${id} not found`);
        }

        if (sweet.quantity <= 0) {
            throw new BadRequestException('Out of stock');
        }

        sweet.quantity -= 1;
        return this.sweetsRepository.save(sweet);
    }
}