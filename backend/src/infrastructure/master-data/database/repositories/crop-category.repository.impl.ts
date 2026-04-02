import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../rbac/database/prisma.service';
import { ICropCategoryRepository } from '../../../../domain/master-data/repositories/crop-category.repository';
import { CROP_CATEGORY_INCLUDE } from '../entities';
import { PaginationUtil } from '../../../../shared/utils';

@Injectable()
export class PrismaCropCategoryRepository implements ICropCategoryRepository {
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
      this.prisma.cropCategory.findMany({
        where,
        include: CROP_CATEGORY_INCLUDE,
        orderBy: { [query.sortBy]: query.sortOrder },
        skip,
        take: query.limit,
      }),
      this.prisma.cropCategory.count({ where }),
    ]);
    return { items, total };
  }

  async findById(id: string) {
    return this.prisma.cropCategory.findFirst({
      where: { id, ...this.prisma.softDeleteFilter() },
      include: CROP_CATEGORY_INCLUDE,
    });
  }

  async create(data: any, userId?: string) {
    return this.prisma.cropCategory.create({
      data: { ...data, ...this.prisma.auditCreate(userId) },
      include: CROP_CATEGORY_INCLUDE,
    });
  }

  async update(id: string, data: any, userId?: string) {
    return this.prisma.cropCategory.update({
      where: { id },
      data: { ...data, ...this.prisma.auditUpdate(userId) },
      include: CROP_CATEGORY_INCLUDE,
    });
  }

  async softDelete(id: string, userId?: string) {
    await this.prisma.cropCategory.update({
      where: { id },
      data: { ...this.prisma.softDelete(), ...this.prisma.auditUpdate(userId) },
    });
  }

  async lookup() {
    return this.prisma.cropCategory.findMany({
      where: { isActive: true, ...this.prisma.softDeleteFilter() },
      select: { id: true, name: true, code: true },
      orderBy: { name: 'asc' },
    });
  }
}
