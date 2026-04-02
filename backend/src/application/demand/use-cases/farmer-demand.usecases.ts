import {
  Injectable,
  Inject,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { DEMAND_TOKENS, REPOSITORY_TOKENS } from '../../../shared/constants';
import { IFarmerDemandRepository } from '../../../domain/demand/repositories/farmer-demand.repository';
import { IStopAdjustmentRepository } from '../../../domain/demand/repositories/stop-adjustment.repository';
import { IFarmerRepository } from '../../../domain/demand/repositories/farmer.repository';
import { IAuditRepository } from '../../../domain/rbac/repositories/audit.repository';
import { FarmerDemandMapper } from '../../../infrastructure/demand/database/entities';
import { PaginationUtil } from '../../../shared/utils';
import {
  CreateFarmerDemandDto,
  UpdateFarmerDemandDto,
  FarmerDemandQueryDto,
  DemandSummaryQueryDto,
  DemandReportQueryDto,
} from '../dto';

@Injectable()
export class GetFarmerDemandsUseCase {
  constructor(
    @Inject(DEMAND_TOKENS.FARMER_DEMAND_REPOSITORY)
    private readonly demandRepo: IFarmerDemandRepository,
  ) {}
  async execute(query: FarmerDemandQueryDto) {
    const { items, total } = await this.demandRepo.findAll(query);
    return {
      items: FarmerDemandMapper.toResponseDtoList(items),
      meta: PaginationUtil.buildMeta(query.page, query.limit, total),
    };
  }
}

@Injectable()
export class GetFarmerDemandUseCase {
  constructor(
    @Inject(DEMAND_TOKENS.FARMER_DEMAND_REPOSITORY)
    private readonly demandRepo: IFarmerDemandRepository,
  ) {}
  async execute(id: string) {
    const demand = await this.demandRepo.findById(id);
    if (!demand) throw new NotFoundException('Farmer demand not found');
    return FarmerDemandMapper.toResponseDto(demand);
  }
}

@Injectable()
export class GetDemandsByFarmerUseCase {
  constructor(
    @Inject(DEMAND_TOKENS.FARMER_DEMAND_REPOSITORY)
    private readonly demandRepo: IFarmerDemandRepository,
  ) {}
  async execute(farmerId: string) {
    const demands = await this.demandRepo.findByFarmer(farmerId);
    return FarmerDemandMapper.toResponseDtoList(demands);
  }
}

@Injectable()
export class CreateFarmerDemandUseCase {
  constructor(
    @Inject(DEMAND_TOKENS.FARMER_DEMAND_REPOSITORY)
    private readonly demandRepo: IFarmerDemandRepository,
    @Inject(DEMAND_TOKENS.FARMER_REPOSITORY)
    private readonly farmerRepo: IFarmerRepository,
    @Inject(DEMAND_TOKENS.STOP_ADJUSTMENT_REPOSITORY)
    private readonly stopRepo: IStopAdjustmentRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}
  async execute(dto: CreateFarmerDemandDto, userId: string) {
    // Verify farmer exists
    const farmer = await this.farmerRepo.findById(dto.farmerId);
    if (!farmer) throw new NotFoundException('Farmer not found');

    // Check stop adjustment
    const isStopped = await this.stopRepo.isKebeleAdjustmentStopped(
      farmer.kebeleId,
    );
    if (isStopped) {
      throw new ForbiddenException(
        'Demand adjustment has been stopped for this kebele by the woreda office',
      );
    }

    const demand = await this.demandRepo.create(dto, userId);
    await this.auditRepo.create({
      userId,
      action: 'CREATE',
      entity: 'FarmerDemand',
      entityId: demand.id,
      newValues: dto as any,
    });
    return FarmerDemandMapper.toResponseDto(demand);
  }
}

@Injectable()
export class UpdateFarmerDemandUseCase {
  constructor(
    @Inject(DEMAND_TOKENS.FARMER_DEMAND_REPOSITORY)
    private readonly demandRepo: IFarmerDemandRepository,
    @Inject(DEMAND_TOKENS.FARMER_REPOSITORY)
    private readonly farmerRepo: IFarmerRepository,
    @Inject(DEMAND_TOKENS.STOP_ADJUSTMENT_REPOSITORY)
    private readonly stopRepo: IStopAdjustmentRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}
  async execute(id: string, dto: UpdateFarmerDemandDto, userId: string) {
    const existing = await this.demandRepo.findById(id);
    if (!existing) throw new NotFoundException('Farmer demand not found');

    // Check stop adjustment for the farmer's kebele
    const farmer = await this.farmerRepo.findById(existing.farmerId);
    if (farmer) {
      const isStopped = await this.stopRepo.isKebeleAdjustmentStopped(
        farmer.kebeleId,
      );
      if (isStopped) {
        throw new ForbiddenException(
          'Demand adjustment has been stopped for this kebele by the woreda office',
        );
      }
    }

    const demand = await this.demandRepo.update(id, dto, userId);
    await this.auditRepo.create({
      userId,
      action: 'UPDATE',
      entity: 'FarmerDemand',
      entityId: id,
      oldValues: existing,
      newValues: dto as any,
    });
    return FarmerDemandMapper.toResponseDto(demand);
  }
}

@Injectable()
export class DeleteFarmerDemandUseCase {
  constructor(
    @Inject(DEMAND_TOKENS.FARMER_DEMAND_REPOSITORY)
    private readonly demandRepo: IFarmerDemandRepository,
    @Inject(DEMAND_TOKENS.FARMER_REPOSITORY)
    private readonly farmerRepo: IFarmerRepository,
    @Inject(DEMAND_TOKENS.STOP_ADJUSTMENT_REPOSITORY)
    private readonly stopRepo: IStopAdjustmentRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}
  async execute(id: string, userId: string) {
    const existing = await this.demandRepo.findById(id);
    if (!existing) throw new NotFoundException('Farmer demand not found');

    // Check stop adjustment
    const farmer = await this.farmerRepo.findById(existing.farmerId);
    if (farmer) {
      const isStopped = await this.stopRepo.isKebeleAdjustmentStopped(
        farmer.kebeleId,
      );
      if (isStopped) {
        throw new ForbiddenException(
          'Demand adjustment has been stopped for this kebele by the woreda office',
        );
      }
    }

    await this.demandRepo.softDelete(id, userId);
    await this.auditRepo.create({
      userId,
      action: 'SOFT_DELETE',
      entity: 'FarmerDemand',
      entityId: id,
    });
  }
}

@Injectable()
export class GetDemandSummaryUseCase {
  constructor(
    @Inject(DEMAND_TOKENS.FARMER_DEMAND_REPOSITORY)
    private readonly demandRepo: IFarmerDemandRepository,
  ) {}
  async execute(query: DemandSummaryQueryDto) {
    return this.demandRepo.getSummaryByKebele(
      query.kebeleId,
      query.budgetYearId,
      query.seasonId,
    );
  }
}

@Injectable()
export class GetDemandReportUseCase {
  constructor(
    @Inject(DEMAND_TOKENS.FARMER_DEMAND_REPOSITORY)
    private readonly demandRepo: IFarmerDemandRepository,
  ) {}
  async execute(query: DemandReportQueryDto) {
    const { items, total } = await this.demandRepo.getDetailReport(query);
    // Flatten for report: each demand-item becomes a row
    const rows: any[] = [];
    for (const demand of items) {
      for (const item of (demand as any).items || []) {
        rows.push({
          farmerId: (demand as any).farmer?.id,
          farmerUniqueId: (demand as any).farmer?.uniqueId,
          farmerName: (demand as any).farmer?.fullName,
          farmerMobile: (demand as any).farmer?.mobileNumber,
          kebeleName: (demand as any).farmer?.kebele?.name || '',
          budgetYear: (demand as any).budgetYear?.name || '',
          seasons: ((demand as any).seasons || [])
            .map((s: any) => s.season?.name)
            .join(', '),
          fertilizerType: item.fertilizerType?.name || '',
          fertilizerTypeId: item.fertilizerTypeId,
          cropType: item.cropType?.name || '',
          amountQt: Number(item.amountQt),
          demandId: demand.id,
        });
      }
    }
    return {
      items: rows,
      meta: PaginationUtil.buildMeta(query.page, query.limit, total),
    };
  }
}
