import { Test, TestingModule } from '@nestjs/testing';
import { SweetsService } from './sweets.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Sweet } from './sweet.entity';

const mockSweetRepo = {
    find: jest.fn(),
    findOne: jest.fn(),
    save: jest.fn(),
};

describe('SweetsService', () => {
    let service: SweetsService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                SweetsService,
                { provide: getRepositoryToken(Sweet), useValue: mockSweetRepo },
            ],
        }).compile();

        service = module.get<SweetsService>(SweetsService);
    });

    it('should throw error if purchasing stock with 0 quantity', async () => {
        mockSweetRepo.findOne.mockResolvedValue({ id: 1, quantity: 0 });
        await expect(service.purchase(1)).rejects.toThrow();
    });
});