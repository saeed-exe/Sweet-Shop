import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { SweetsModule } from './sweets/sweets.module';
import { User } from './auth/user.entity';
import { Sweet } from './sweets/sweet.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'admin',
      password: 'password',
      database: 'sweetshop',
      entities: [User, Sweet],
      synchronize: true,
    }),
    AuthModule,
    SweetsModule,
  ],
})
export class AppModule { }