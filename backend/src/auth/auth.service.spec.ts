import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from './user.entity';
import { JwtService } from '@nestjs/jwt';

const mockUserRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
};

describe('AuthService', () => {
    let service: AuthService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AuthService,
                { provide: getRepositoryToken(User), useValue: mockUserRepository },
                { provide: JwtService, useValue: { sign: jest.fn(() => 'test-token') } },
            ],
        }).compile();

        service = module.get<AuthService>(AuthService);
    });

    it('should register a new user', async () => {
        mockUserRepository.create.mockReturnValue({ username: 'test' });
        mockUserRepository.save.mockResolvedValue({ id: 1, username: 'test' });

        const result = await service.register('test', 'password', 'user');
        expect(result).toEqual({ id: 1, username: 'test' });
    });
});