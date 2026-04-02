import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../rbac/database/prisma.service';
import { IBudgetYearRepository } from '../../../../domain/master-data/repositories/budget-year.repository';
import { PaginationUtil } from '../../../../shared/utils';

@Injectable()
export class PrismaBudgetYearRepository implements IBudgetYearRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: {
    page: number;
    limit: number;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
    search?: string;
    isActive?: boolean;
  }) {
    const where: any = { ...this.prisma.softDeleteFilter() };
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { code: { contains: query.search, mode: 'insensitive' } },
      ];
    }
    if (query.isActive !== undefined) where.isActive = query.isActive;

    const skip = PaginationUtil.calculateSkip(query.page, query.limit);
    const [items, total] = await Promise.all([
      this.prisma.budgetYear.findMany({
        where,
        orderBy: { [query.sortBy]: query.sortOrder },
        skip,
        take: query.limit,
      }),
      this.prisma.budgetYear.count({ where }),
    ]);
    return { items, total };
  }

  async findById(id: string) {
    return this.prisma.budgetYear.findFirst({
      where: { id, ...this.prisma.softDeleteFilter() },
    });
  }

  async create(data: any, userId?: string) {
    return this.prisma.budgetYear.create({
      data: { ...data, ...this.prisma.auditCreate(userId) },
    });
  }

  async update(id: string, data: any, userId?: string) {
    return this.prisma.budgetYear.update({
      where: { id },
      data: { ...data, ...this.prisma.auditUpdate(userId) },
    });
  }

  async softDelete(id: string, userId?: string) {
    await this.prisma.budgetYear.update({
      where: { id },
      data: { ...this.prisma.softDelete(), ...this.prisma.auditUpdate(userId) },
    });
  }

  async lookup() {
    return this.prisma.budgetYear.findMany({
      where: { isActive: true, ...this.prisma.softDeleteFilter() },
      select: { id: true, name: true, code: true },
      orderBy: { name: 'asc' },
    });
  }
}
