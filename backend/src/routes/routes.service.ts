import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRouteDto } from './dto/create-route.dto';

@Injectable()
export class RoutesService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.route.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async findOne(id: string) {
    const route = await this.prisma.route.findUnique({ where: { id } });
    if (!route) throw new NotFoundException('Rota não encontrada');
    return route;
  }

  create(dto: CreateRouteDto) {
    return this.prisma.route.create({ data: dto });
  }

  async update(id: string, dto: Partial<CreateRouteDto>) {
    await this.findOne(id);
    return this.prisma.route.update({ where: { id }, data: dto });
  }
}
