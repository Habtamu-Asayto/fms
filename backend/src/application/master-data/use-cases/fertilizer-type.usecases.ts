import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import {
  MASTER_DATA_TOKENS,
  REPOSITORY_TOKENS,
} from '../../../shared/constants';
import { IFertilizerTypeRepository } from '../../../domain/master-data/repositories/fertilizer-type.repository';
import { IAuditRepository } from '../../../domain/rbac/repositories/audit.repository';
import { FertilizerTypeMapper } from '../../../infrastructure/master-data/database/entities';
import { PaginationUtil } from '../../../shared/utils';
import {
  MasterDataQueryDto,
  CreateFertilizerTypeDto,
  UpdateFertilizerTypeDto,
} from '../dto';

@Injectable()
export class GetFertilizerTypesUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.FERTILIZER_TYPE_REPOSITORY)
    private readonly repo: IFertilizerTypeRepository,
  ) {}

  async execute(query: MasterDataQueryDto) {
    const { items, total } = await this.repo.findAll(query);
    return {
      items: FertilizerTypeMapper.toResponseDtoList(items),
      meta: PaginationUtil.buildMeta(query.page, query.limit, total),
    };
  }
}

@Injectable()
export class GetFertilizerTypeUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.FERTILIZER_TYPE_REPOSITORY)
    private readonly repo: IFertilizerTypeRepository,
  ) {}

  async execute(id: string) {
    const item = await this.repo.findById(id);
    if (!item) throw new NotFoundException('Fertilizer type not found');
    return FertilizerTypeMapper.toResponseDto(item);
  }
}

@Injectable()
export class CreateFertilizerTypeUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.FERTILIZER_TYPE_REPOSITORY)
    private readonly repo: IFertilizerTypeRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}

  async execute(dto: CreateFertilizerTypeDto, userId: string) {
    const item = await this.repo.create(dto, userId);
    await this.auditRepo.create({
      userId,
      action: 'CREATE',
      entity: 'FertilizerType',
      entityId: item.id,
      newValues: dto as any,
    });
    return FertilizerTypeMapper.toResponseDto(item);
  }
}

@Injectable()
export class UpdateFertilizerTypeUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.FERTILIZER_TYPE_REPOSITORY)
    private readonly repo: IFertilizerTypeRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}

  async execute(id: string, dto: UpdateFertilizerTypeDto, userId: string) {
    const existing = await this.repo.findById(id);
    if (!existing) throw new NotFoundException('Fertilizer type not found');

    const item = await this.repo.update(id, dto, userId);
    await this.auditRepo.create({
      userId,
      action: 'UPDATE',
      entity: 'FertilizerType',
      entityId: id,
      oldValues: existing,
      newValues: dto as any,
    });
    return FertilizerTypeMapper.toResponseDto(item);
  }
}

@Injectable()
export class DeleteFertilizerTypeUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.FERTILIZER_TYPE_REPOSITORY)
    private readonly repo: IFertilizerTypeRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}

  async execute(id: string, userId: string) {
    const existing = await this.repo.findById(id);
    if (!existing) throw new NotFoundException('Fertilizer type not found');

    await this.repo.softDelete(id, userId);
    await this.auditRepo.create({
      userId,
      action: 'SOFT_DELETE',
      entity: 'FertilizerType',
      entityId: id,
    });
  }
}

@Injectable()
export class LookupFertilizerTypesUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.FERTILIZER_TYPE_REPOSITORY)
    private readonly repo: IFertilizerTypeRepository,
  ) {}

  async execute() {
    return this.repo.lookup();
  }
}
