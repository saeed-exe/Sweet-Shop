import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User) private repo: Repository<User>,
        private jwtService: JwtService,
    ) { }

    async register(username: string, pass: string, role: 'user' | 'admin' = 'user') {
        const salt = await bcrypt.genSalt();
        const password = await bcrypt.hash(pass, salt);

        try {
            const user = this.repo.create({ username, password, role });
            return await this.repo.save(user);
        } catch (error) {
            throw new ConflictException('Username already exists');
        }
    }

    async login(username: string, pass: string) {
        const user = await this.repo.findOne({ where: { username } });
        if (user && (await bcrypt.compare(pass, user.password))) {
            const payload = { username: user.username, sub: user.id, role: user.role };
            return {
                access_token: this.jwtService.sign(payload),
                role: user.role
            };
        }
        throw new UnauthorizedException('Invalid credentials');
    }
}