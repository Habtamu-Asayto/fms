import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../rbac/database/prisma.service';
import { IFarmerDemandRepository } from '../../../../domain/demand/repositories/farmer-demand.repository';
import { FARMER_DEMAND_INCLUDE } from '../entities';
import { PaginationUtil } from '../../../../shared/utils';

@Injectable()
export class PrismaFarmerDemandRepository implements IFarmerDemandRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: {
    page: number;
    limit: number;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
    search?: string;
    kebeleId?: string;
    farmerId?: string;
    budgetYearId?: string;
    seasonId?: string;
  }) {
    const where: any = { ...this.prisma.softDeleteFilter() };

    if (query.farmerId) where.farmerId = query.farmerId;
    if (query.budgetYearId) where.budgetYearId = query.budgetYearId;
    if (query.kebeleId)
      where.farmer = {
        kebeleId: query.kebeleId,
        ...this.prisma.softDeleteFilter(),
      };
    if (query.seasonId) where.seasons = { some: { seasonId: query.seasonId } };

    if (query.search) {
      where.farmer = {
        ...where.farmer,
        OR: [
          { fullName: { contains: query.search, mode: 'insensitive' } },
          { uniqueId: { contains: query.search, mode: 'insensitive' } },
          { mobileNumber: { contains: query.search, mode: 'insensitive' } },
        ],
      };
    }

    const skip = PaginationUtil.calculateSkip(query.page, query.limit);

    const [items, total] = await Promise.all([
      this.prisma.farmerDemand.findMany({
        where,
        include: FARMER_DEMAND_INCLUDE,
        orderBy: { [query.sortBy]: query.sortOrder },
        skip,
        take: query.limit,
      }),
      this.prisma.farmerDemand.count({ where }),
    ]);

    return { items, total };
  }

  async findById(id: string) {
    return this.prisma.farmerDemand.findFirst({
      where: { id, ...this.prisma.softDeleteFilter() },
      include: FARMER_DEMAND_INCLUDE,
    });
  }

  async findByFarmer(farmerId: string) {
    return this.prisma.farmerDemand.findMany({
      where: { farmerId, ...this.prisma.softDeleteFilter() },
      include: FARMER_DEMAND_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(data: any, userId?: string) {
    const { seasonIds, items, ...demandData } = data;

    return this.prisma.farmerDemand.create({
      data: {
        ...demandData,
        ...this.prisma.auditCreate(userId),
        seasons: {
          create: (seasonIds || []).map((seasonId: string) => ({ seasonId })),
        },
        items: {
          create: (items || []).map((item: any) => ({
            fertilizerTypeId: item.fertilizerTypeId,
            cropTypeId: item.cropTypeId || null,
            amountQt: item.amountQt,
          })),
        },
      },
      include: FARMER_DEMAND_INCLUDE,
    });
  }

  async update(id: string, data: any, userId?: string) {
    const { seasonIds, items, ...demandData } = data;

    // Delete existing seasons and items, then recreate
    await this.prisma.$transaction([
      this.prisma.farmerDemandSeason.deleteMany({
        where: { farmerDemandId: id },
      }),
      this.prisma.demandItem.deleteMany({ where: { farmerDemandId: id } }),
    ]);

    return this.prisma.farmerDemand.update({
      where: { id },
      data: {
        ...demandData,
        ...this.prisma.auditUpdate(userId),
        seasons: seasonIds
          ? { create: seasonIds.map((seasonId: string) => ({ seasonId })) }
          : undefined,
        items: items
          ? {
              create: items.map((item: any) => ({
                fertilizerTypeId: item.fertilizerTypeId,
                cropTypeId: item.cropTypeId || null,
                amountQt: item.amountQt,
              })),
            }
          : undefined,
      },
      include: FARMER_DEMAND_INCLUDE,
    });
  }

  async softDelete(id: string, userId?: string) {
    await this.prisma.farmerDemand.update({
      where: { id },
      data: { ...this.prisma.softDelete(), ...this.prisma.auditUpdate(userId) },
    });
  }

  async getSummaryByKebele(
    kebeleId: string,
    budgetYearId?: string,
    seasonId?: string,
  ) {
    const where: any = {
      ...this.prisma.softDeleteFilter(),
      farmer: { kebeleId, ...this.prisma.softDeleteFilter() },
    };
    if (budgetYearId) where.budgetYearId = budgetYearId;
    if (seasonId) where.seasons = { some: { seasonId } };

    const demands = await this.prisma.farmerDemand.findMany({
      where,
      include: {
        items: {
          include: {
            fertilizerType: { select: { id: true, name: true } },
          },
        },
      },
    });

    // Aggregate by fertilizer type
    const summaryMap = new Map<
      string,
      {
        fertilizerTypeId: string;
        fertilizerTypeName: string;
        totalAmountQt: number;
        farmerCount: number;
      }
    >();

    const farmersByType = new Map<string, Set<string>>();

    for (const demand of demands) {
      for (const item of demand.items) {
        const key = item.fertilizerTypeId;
        const existing = summaryMap.get(key);
        if (existing) {
          existing.totalAmountQt += Number(item.amountQt);
        } else {
          summaryMap.set(key, {
            fertilizerTypeId: key,
            fertilizerTypeName: item.fertilizerType?.name || '',
            totalAmountQt: Number(item.amountQt),
            farmerCount: 0,
          });
        }
        if (!farmersByType.has(key)) farmersByType.set(key, new Set());
        farmersByType.get(key)!.add(demand.farmerId);
      }
    }

    // Update farmer counts
    for (const [key, farmers] of farmersByType) {
      const entry = summaryMap.get(key);
      if (entry) entry.farmerCount = farmers.size;
    }

    return Array.from(summaryMap.values());
  }

  async getDetailReport(query: {
    page: number;
    limit: number;
    kebeleId?: string;
    budgetYearId?: string;
    seasonId?: string;
    search?: string;
    fertilizerTypeId?: string;
  }) {
    const where: any = { ...this.prisma.softDeleteFilter() };

    if (query.kebeleId)
      where.farmer = {
        kebeleId: query.kebeleId,
        ...this.prisma.softDeleteFilter(),
      };
    if (query.budgetYearId) where.budgetYearId = query.budgetYearId;
    if (query.seasonId) where.seasons = { some: { seasonId: query.seasonId } };
    if (query.fertilizerTypeId)
      where.items = { some: { fertilizerTypeId: query.fertilizerTypeId } };

    if (query.search) {
      where.farmer = {
        ...where.farmer,
        OR: [
          { fullName: { contains: query.search, mode: 'insensitive' } },
          { uniqueId: { contains: query.search, mode: 'insensitive' } },
        ],
      };
    }

    const skip = PaginationUtil.calculateSkip(query.page, query.limit);

    const [items, total] = await Promise.all([
      this.prisma.farmerDemand.findMany({
        where,
        include: {
          farmer: {
            select: {
              id: true,
              uniqueId: true,
              fullName: true,
              mobileNumber: true,
              kebele: { select: { id: true, name: true } },
            },
          },
          budgetYear: { select: { id: true, name: true } },
          seasons: {
            include: { season: { select: { id: true, name: true } } },
          },
          items: {
            include: {
              fertilizerType: { select: { id: true, name: true } },
              cropType: { select: { id: true, name: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: query.limit,
      }),
      this.prisma.farmerDemand.count({ where }),
    ]);

    return { items, total };
  }
}
