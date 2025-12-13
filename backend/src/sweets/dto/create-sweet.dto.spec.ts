import { validate } from 'class-validator';
import { CreateSweetDto } from './create-sweet.dto';

describe('CreateSweetDto', () => {
    it('should fail if name is missing', async () => {
        const dto = new CreateSweetDto();
        dto.price = 10;
        dto.category = 'Candy';
        dto.quantity = 5;
        const errors = await validate(dto);
        expect(errors.length).toBeGreaterThan(0);
    });
});