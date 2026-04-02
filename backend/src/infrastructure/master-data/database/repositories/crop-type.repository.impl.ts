import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../rbac/database/prisma.service';
import { ICropTypeRepository } from '../../../../domain/master-data/repositories/crop-type.repository';
import { CROP_TYPE_INCLUDE } from '../entities';
import { PaginationUtil } from '../../../../shared/utils';

@Injectable()
export class PrismaCropTypeRepository implements ICropTypeRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: {
    page: number;
    limit: number;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
    search?: string;
    isActive?: boolean;
    categoryId?: string;
  }) {
    const where: any = { ...this.prisma.softDeleteFilter() };
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { code: { contains: query.search, mode: 'insensitive' } },
      ];
    }
    if (query.isActive !== undefined) where.isActive = query.isActive;
    if (query.categoryId) where.categoryId = query.categoryId;

    const skip = PaginationUtil.calculateSkip(query.page, query.limit);
    const [items, total] = await Promise.all([
      this.prisma.cropType.findMany({
        where,
        include: CROP_TYPE_INCLUDE,
        orderBy: { [query.sortBy]: query.sortOrder },
        skip,
        take: query.limit,
      }),
      this.prisma.cropType.count({ where }),
    ]);
    return { items, total };
  }

  async findById(id: string) {
    return this.prisma.cropType.findFirst({
      where: { id, ...this.prisma.softDeleteFilter() },
      include: CROP_TYPE_INCLUDE,
    });
  }

  async findByCategory(categoryId: string) {
    return this.prisma.cropType.findMany({
      where: { categoryId, isActive: true, ...this.prisma.softDeleteFilter() },
      include: CROP_TYPE_INCLUDE,
      orderBy: { name: 'asc' },
    });
  }

  async create(data: any, userId?: string) {
    return this.prisma.cropType.create({
      data: { ...data, ...this.prisma.auditCreate(userId) },
      include: CROP_TYPE_INCLUDE,
    });
  }

  async update(id: string, data: any, userId?: string) {
    return this.prisma.cropType.update({
      where: { id },
      data: { ...data, ...this.prisma.auditUpdate(userId) },
      include: CROP_TYPE_INCLUDE,
    });
  }

  async softDelete(id: string, userId?: string) {
    await this.prisma.cropType.update({
      where: { id },
      data: { ...this.prisma.softDelete(), ...this.prisma.auditUpdate(userId) },
    });
  }

  async lookup() {
    return this.prisma.cropType.findMany({
      where: { isActive: true, ...this.prisma.softDeleteFilter() },
      select: { id: true, name: true, code: true },
      orderBy: { name: 'asc' },
    });
  }
}
