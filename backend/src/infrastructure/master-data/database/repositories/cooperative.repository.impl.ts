import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../rbac/database/prisma.service';
import { IPrimaryCooperativeRepository } from '../../../../domain/master-data/repositories/cooperative.repository';
import { COOPERATIVE_INCLUDE } from '../entities';
import { PaginationUtil } from '../../../../shared/utils';

@Injectable()
export class PrismaPrimaryCooperativeRepository implements IPrimaryCooperativeRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: {
    page: number;
    limit: number;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
    search?: string;
    isActive?: boolean;
    unionId?: string;
    kebeleId?: string;
  }) {
    const where: any = { ...this.prisma.softDeleteFilter() };
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { code: { contains: query.search, mode: 'insensitive' } },
      ];
    }
    if (query.isActive !== undefined) where.isActive = query.isActive;
    if (query.unionId) where.unionId = query.unionId;
    if (query.kebeleId) where.kebeleId = query.kebeleId;

    const skip = PaginationUtil.calculateSkip(query.page, query.limit);
    const [items, total] = await Promise.all([
      this.prisma.primaryCooperative.findMany({
        where,
        include: COOPERATIVE_INCLUDE,
        orderBy: { [query.sortBy]: query.sortOrder },
        skip,
        take: query.limit,
      }),
      this.prisma.primaryCooperative.count({ where }),
    ]);
    return { items, total };
  }

  async findById(id: string) {
    return this.prisma.primaryCooperative.findFirst({
      where: { id, ...this.prisma.softDeleteFilter() },
      include: COOPERATIVE_INCLUDE,
    });
  }

  async findByUnion(unionId: string) {
    return this.prisma.primaryCooperative.findMany({
      where: { unionId, isActive: true, ...this.prisma.softDeleteFilter() },
      include: COOPERATIVE_INCLUDE,
      orderBy: { name: 'asc' },
    });
  }

  async findByKebele(kebeleId: string) {
    return this.prisma.primaryCooperative.findMany({
      where: { kebeleId, isActive: true, ...this.prisma.softDeleteFilter() },
      include: COOPERATIVE_INCLUDE,
      orderBy: { name: 'asc' },
    });
  }

  async create(data: any, userId?: string) {
    return this.prisma.primaryCooperative.create({
      data: { ...data, ...this.prisma.auditCreate(userId) },
      include: COOPERATIVE_INCLUDE,
    });
  }

  async update(id: string, data: any, userId?: string) {
    return this.prisma.primaryCooperative.update({
      where: { id },
      data: { ...data, ...this.prisma.auditUpdate(userId) },
      include: COOPERATIVE_INCLUDE,
    });
  }

  async softDelete(id: string, userId?: string) {
    await this.prisma.primaryCooperative.update({
      where: { id },
      data: { ...this.prisma.softDelete(), ...this.prisma.auditUpdate(userId) },
    });
  }

  async lookup() {
    return this.prisma.primaryCooperative.findMany({
      where: { isActive: true, ...this.prisma.softDeleteFilter() },
      select: { id: true, name: true, code: true },
      orderBy: { name: 'asc' },
    });
  }
}
