import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Sweet {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    name: string;

    @Column()
    category: string;

    @Column('decimal')
    price: number;

    @Column('int')
    quantity: number;
}