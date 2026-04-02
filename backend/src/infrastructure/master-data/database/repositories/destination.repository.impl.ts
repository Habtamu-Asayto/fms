import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../rbac/database/prisma.service';
import { IDestinationRepository } from '../../../../domain/master-data/repositories/destination.repository';
import { DESTINATION_INCLUDE } from '../entities';
import { PaginationUtil } from '../../../../shared/utils';

@Injectable()
export class PrismaDestinationRepository implements IDestinationRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: {
    page: number;
    limit: number;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
    search?: string;
    isActive?: boolean;
    woredaId?: string;
  }) {
    const where: any = { ...this.prisma.softDeleteFilter() };
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { code: { contains: query.search, mode: 'insensitive' } },
      ];
    }
    if (query.isActive !== undefined) where.isActive = query.isActive;
    if (query.woredaId) where.woredaId = query.woredaId;

    const skip = PaginationUtil.calculateSkip(query.page, query.limit);
    const [items, total] = await Promise.all([
      this.prisma.destination.findMany({
        where,
        include: DESTINATION_INCLUDE,
        orderBy: { [query.sortBy]: query.sortOrder },
        skip,
        take: query.limit,
      }),
      this.prisma.destination.count({ where }),
    ]);
    return { items, total };
  }

  async findById(id: string) {
    return this.prisma.destination.findFirst({
      where: { id, ...this.prisma.softDeleteFilter() },
      include: DESTINATION_INCLUDE,
    });
  }

  async findByWoreda(woredaId: string) {
    return this.prisma.destination.findMany({
      where: { woredaId, isActive: true, ...this.prisma.softDeleteFilter() },
      include: DESTINATION_INCLUDE,
      orderBy: { name: 'asc' },
    });
  }

  async create(data: any, userId?: string) {
    return this.prisma.destination.create({
      data: { ...data, ...this.prisma.auditCreate(userId) },
      include: DESTINATION_INCLUDE,
    });
  }

  async update(id: string, data: any, userId?: string) {
    return this.prisma.destination.update({
      where: { id },
      data: { ...data, ...this.prisma.auditUpdate(userId) },
      include: DESTINATION_INCLUDE,
    });
  }

  async softDelete(id: string, userId?: string) {
    await this.prisma.destination.update({
      where: { id },
      data: { ...this.prisma.softDelete(), ...this.prisma.auditUpdate(userId) },
    });
  }

  async lookup() {
    return this.prisma.destination.findMany({
      where: { isActive: true, ...this.prisma.softDeleteFilter() },
      select: { id: true, name: true, code: true },
      orderBy: { name: 'asc' },
    });
  }
}
