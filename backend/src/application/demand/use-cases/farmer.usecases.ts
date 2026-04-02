import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { DEMAND_TOKENS, REPOSITORY_TOKENS } from '../../../shared/constants';
import { IFarmerRepository } from '../../../domain/demand/repositories/farmer.repository';
import { IAuditRepository } from '../../../domain/rbac/repositories/audit.repository';
import { FarmerMapper } from '../../../infrastructure/demand/database/entities';
import { PaginationUtil } from '../../../shared/utils';
import { CreateFarmerDto, UpdateFarmerDto, FarmerQueryDto } from '../dto';

@Injectable()
export class GetFarmersUseCase {
  constructor(
    @Inject(DEMAND_TOKENS.FARMER_REPOSITORY)
    private readonly farmerRepo: IFarmerRepository,
  ) {}
  async execute(query: FarmerQueryDto) {
    const { items, total } = await this.farmerRepo.findAll(query);
    return {
      items: FarmerMapper.toResponseDtoList(items),
      meta: PaginationUtil.buildMeta(query.page, query.limit, total),
    };
  }
}

@Injectable()
export class GetFarmerUseCase {
  constructor(
    @Inject(DEMAND_TOKENS.FARMER_REPOSITORY)
    private readonly farmerRepo: IFarmerRepository,
  ) {}
  async execute(id: string) {
    const farmer = await this.farmerRepo.findById(id);
    if (!farmer) throw new NotFoundException('Farmer not found');
    return FarmerMapper.toResponseDto(farmer);
  }
}

@Injectable()
export class CreateFarmerUseCase {
  constructor(
    @Inject(DEMAND_TOKENS.FARMER_REPOSITORY)
    private readonly farmerRepo: IFarmerRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}
  async execute(dto: CreateFarmerDto, userId: string) {
    // Warn on duplicate by mobile (not blocking)
    const existing = await this.farmerRepo.findByMobile(
      dto.mobileNumber,
      dto.kebeleId,
    );

    // Generate unique ID
    // We need to generate a unique ID based on kebele
    const uniqueId = await this.farmerRepo.generateUniqueId(dto.kebeleId);

    const farmer = await this.farmerRepo.create({ ...dto, uniqueId }, userId);
    await this.auditRepo.create({
      userId,
      action: 'CREATE',
      entity: 'Farmer',
      entityId: farmer.id,
      newValues: { ...dto, uniqueId } as any,
    });

    return {
      ...FarmerMapper.toResponseDto(farmer),
      duplicateWarning: existing
        ? `A farmer with mobile ${dto.mobileNumber} already exists in this kebele`
        : null,
    };
  }
}

@Injectable()
export class UpdateFarmerUseCase {
  constructor(
    @Inject(DEMAND_TOKENS.FARMER_REPOSITORY)
    private readonly farmerRepo: IFarmerRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}
  async execute(id: string, dto: UpdateFarmerDto, userId: string) {
    const existing = await this.farmerRepo.findById(id);
    if (!existing) throw new NotFoundException('Farmer not found');
    const farmer = await this.farmerRepo.update(id, dto, userId);
    await this.auditRepo.create({
      userId,
      action: 'UPDATE',
      entity: 'Farmer',
      entityId: id,
      oldValues: existing,
      newValues: dto as any,
    });
    return FarmerMapper.toResponseDto(farmer);
  }
}

@Injectable()
export class DeleteFarmerUseCase {
  constructor(
    @Inject(DEMAND_TOKENS.FARMER_REPOSITORY)
    private readonly farmerRepo: IFarmerRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}
  async execute(id: string, userId: string) {
    const existing = await this.farmerRepo.findById(id);
    if (!existing) throw new NotFoundException('Farmer not found');
    await this.farmerRepo.softDelete(id, userId);
    await this.auditRepo.create({
      userId,
      action: 'SOFT_DELETE',
      entity: 'Farmer',
      entityId: id,
    });
  }
}

@Injectable()
export class GetFarmerCountUseCase {
  constructor(
    @Inject(DEMAND_TOKENS.FARMER_REPOSITORY)
    private readonly farmerRepo: IFarmerRepository,
  ) {}
  async execute(kebeleId: string) {
    return this.farmerRepo.countByKebele(kebeleId);
  }
}
