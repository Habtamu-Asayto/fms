import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../rbac/database/prisma.service';
import { IFmsUnionRepository } from '../../../../domain/master-data/repositories/union.repository';
import { UNION_INCLUDE } from '../entities';
import { PaginationUtil } from '../../../../shared/utils';

@Injectable()
export class PrismaFmsUnionRepository implements IFmsUnionRepository {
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
      this.prisma.fmsUnion.findMany({
        where,
        include: UNION_INCLUDE,
        orderBy: { [query.sortBy]: query.sortOrder },
        skip,
        take: query.limit,
      }),
      this.prisma.fmsUnion.count({ where }),
    ]);
    return { items, total };
  }

  async findById(id: string) {
    return this.prisma.fmsUnion.findFirst({
      where: { id, ...this.prisma.softDeleteFilter() },
      include: UNION_INCLUDE,
    });
  }

  async findByWoreda(woredaId: string) {
    return this.prisma.fmsUnion.findMany({
      where: { woredaId, isActive: true, ...this.prisma.softDeleteFilter() },
      include: UNION_INCLUDE,
      orderBy: { name: 'asc' },
    });
  }

  async create(data: any, userId?: string) {
    return this.prisma.fmsUnion.create({
      data: { ...data, ...this.prisma.auditCreate(userId) },
      include: UNION_INCLUDE,
    });
  }

  async update(id: string, data: any, userId?: string) {
    return this.prisma.fmsUnion.update({
      where: { id },
      data: { ...data, ...this.prisma.auditUpdate(userId) },
      include: UNION_INCLUDE,
    });
  }

  async softDelete(id: string, userId?: string) {
    await this.prisma.fmsUnion.update({
      where: { id },
      data: { ...this.prisma.softDelete(), ...this.prisma.auditUpdate(userId) },
    });
  }

  async lookup() {
    return this.prisma.fmsUnion.findMany({
      where: { isActive: true, ...this.prisma.softDeleteFilter() },
      select: { id: true, name: true, code: true },
      orderBy: { name: 'asc' },
    });
  }
}
