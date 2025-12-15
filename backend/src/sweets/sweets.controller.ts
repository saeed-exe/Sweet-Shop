import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Query, Request, ForbiddenException } from '@nestjs/common';
import { SweetsService } from './sweets.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('api/sweets')
@UseGuards(AuthGuard('jwt'))
export class SweetsController {
    constructor(private service: SweetsService) { }

    @Get()
    findAll() { return this.service.findAll(); }

    @Get('search')
    search(@Query('q') q: string) { return this.service.search(q); }

    @Post()
    create(@Request() req, @Body() body) {
        if (req.user.role !== 'admin') throw new ForbiddenException('Admins only');
        return this.service.create(body);
    }

    @Put(':id')
    update(@Request() req, @Param('id') id: string, @Body() body) {
        if (req.user.role !== 'admin') throw new ForbiddenException('Admins only');
        return this.service.update(parseInt(id), body);
    }

    @Delete(':id')
    delete(@Request() req, @Param('id') id: string) {
        if (req.user.role !== 'admin') throw new ForbiddenException('Admins only');
        return this.service.delete(parseInt(id));
    }

    @Post(':id/purchase')
    purchase(@Param('id') id: string) {
        return this.service.purchase(parseInt(id));
    }
}