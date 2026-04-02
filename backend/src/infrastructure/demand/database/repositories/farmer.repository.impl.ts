import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../rbac/database/prisma.service';
import { IFarmerRepository } from '../../../../domain/demand/repositories/farmer.repository';
import { FARMER_INCLUDE } from '../entities';
import { PaginationUtil } from '../../../../shared/utils';

@Injectable()
export class PrismaFarmerRepository implements IFarmerRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: {
    page: number;
    limit: number;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
    search?: string;
    kebeleId?: string;
  }) {
    const where: any = { ...this.prisma.softDeleteFilter() };

    if (query.kebeleId) where.kebeleId = query.kebeleId;

    if (query.search) {
      where.OR = [
        { fullName: { contains: query.search, mode: 'insensitive' } },
        { mobileNumber: { contains: query.search, mode: 'insensitive' } },
        { uniqueId: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const skip = PaginationUtil.calculateSkip(query.page, query.limit);

    const [items, total] = await Promise.all([
      this.prisma.farmer.findMany({
        where,
        include: FARMER_INCLUDE,
        orderBy: { [query.sortBy]: query.sortOrder },
        skip,
        take: query.limit,
      }),
      this.prisma.farmer.count({ where }),
    ]);

    return { items, total };
  }

  async findById(id: string) {
    return this.prisma.farmer.findFirst({
      where: { id, ...this.prisma.softDeleteFilter() },
      include: FARMER_INCLUDE,
    });
  }

  async findByMobile(mobileNumber: string, kebeleId: string) {
    return this.prisma.farmer.findFirst({
      where: { mobileNumber, kebeleId, ...this.prisma.softDeleteFilter() },
    });
  }

  async create(data: any, userId?: string) {
    return this.prisma.farmer.create({
      data: { ...data, ...this.prisma.auditCreate(userId) },
      include: FARMER_INCLUDE,
    });
  }

  async update(id: string, data: any, userId?: string) {
    return this.prisma.farmer.update({
      where: { id },
      data: { ...data, ...this.prisma.auditUpdate(userId) },
      include: FARMER_INCLUDE,
    });
  }

  async softDelete(id: string, userId?: string) {
    await this.prisma.farmer.update({
      where: { id },
      data: { ...this.prisma.softDelete(), ...this.prisma.auditUpdate(userId) },
    });
  }

  async generateUniqueId(kebeleCode: string): Promise<string> {
    const count = await this.prisma.farmer.count({
      where: { kebele: { code: kebeleCode } },
    });
    const sequence = String(count + 1).padStart(5, '0');
    return `FRM-${kebeleCode}-${sequence}`;
  }

  async countByKebele(kebeleId: string): Promise<number> {
    return this.prisma.farmer.count({
      where: { kebeleId, ...this.prisma.softDeleteFilter() },
    });
  }
}
