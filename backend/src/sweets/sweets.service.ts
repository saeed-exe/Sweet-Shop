import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Sweet } from './sweet.entity';

@Injectable()
export class SweetsService {
    constructor(@InjectRepository(Sweet) private repo: Repository<Sweet>) { }

    findAll() { return this.repo.find(); }

    async search(query: string) {
        return this.repo.find({
            where: [
                { name: Like(`%${query}%`) },
                { category: Like(`%${query}%`) }
            ]
        });
    }

    create(attrs: Partial<Sweet>) {
        const sweet = this.repo.create(attrs);
        return this.repo.save(sweet);
    }

    async update(id: number, attrs: Partial<Sweet>) {
        const sweet = await this.repo.findOne({ where: { id } });
        if (!sweet) throw new NotFoundException('Sweet not found');
        Object.assign(sweet, attrs);
        return this.repo.save(sweet);
    }

    async delete(id: number) {
        const sweet = await this.repo.findOne({ where: { id } });
        if (!sweet) throw new NotFoundException('Sweet not found');
        return this.repo.remove(sweet);
    }

    async purchase(id: number) {
        const sweet = await this.repo.findOne({ where: { id } });
        if (!sweet) throw new NotFoundException('Sweet not found');
        if (sweet.quantity <= 0) throw new BadRequestException('Out of stock');
        sweet.quantity--;
        return this.repo.save(sweet);
    }

    async restock(id: number, amount: number) {
        const sweet = await this.repo.findOne({ where: { id } });
        if (!sweet) throw new NotFoundException();
        sweet.quantity += amount;
        return this.repo.save(sweet);
    }
}