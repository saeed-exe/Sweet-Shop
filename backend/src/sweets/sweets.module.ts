import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SweetsService } from './sweets.service';
import { SweetsController } from './sweets.controller';
import { Sweet } from './sweet.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Sweet])],
    providers: [SweetsService],
    controllers: [SweetsController]
})
export class SweetsModule { }