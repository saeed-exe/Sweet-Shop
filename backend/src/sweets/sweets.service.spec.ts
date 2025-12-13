import { Test, TestingModule } from '@nestjs/testing';
import { SweetsService } from './sweets.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Sweet } from './entities/sweet.entity';
import { ObjectLiteral, Repository } from 'typeorm';

type MockRepository<T extends ObjectLiteral = any> = Partial<Record<keyof Repository<T>, jest.Mock>>;

describe('SweetsService', () => {
    let service: SweetsService;
    let sweetRepository: MockRepository<Sweet> & { findOne: jest.Mock; create: jest.Mock; save: jest.Mock };

    const mockSweetRepository = {
        create: jest.fn().mockImplementation((dto) => dto),
        save: jest.fn().mockImplementation((sweet) => Promise.resolve({ id: 1, ...sweet })),
        findOne: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                SweetsService,
                {
                    provide: getRepositoryToken(Sweet),
                    useValue: mockSweetRepository,
                },
            ],
        }).compile();

        service = module.get<SweetsService>(SweetsService);
        sweetRepository = module.get(getRepositoryToken(Sweet));
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    it('should create a new sweet', async () => {
        const dto = { name: 'Chocolate Bar', category: 'Choco', price: 2, quantity: 100 };
        expect(await service.create(dto)).toEqual({ id: 1, ...dto });
        expect(sweetRepository.create).toHaveBeenCalledWith(dto);
    });

    it('should decrease quantity when purchased', async () => {
        const sweet = { id: 1, name: 'Lollipop', quantity: 10, price: 1, category: 'Hard Candy' };

        sweetRepository.findOne.mockResolvedValue(sweet);
        sweetRepository.save.mockResolvedValue({ ...sweet, quantity: 9 });

        const result = await service.purchase(1);
        expect(result.quantity).toEqual(9);
    });

    it('should throw error if out of stock', async () => {
        const sweet = { id: 1, name: 'Lollipop', quantity: 0, price: 1, category: 'Candy' };
        sweetRepository.findOne.mockResolvedValue(sweet);

        await expect(service.purchase(1)).rejects.toThrow('Out of stock');
    });
});