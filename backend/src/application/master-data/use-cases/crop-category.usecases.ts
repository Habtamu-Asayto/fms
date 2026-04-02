import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import {
  MASTER_DATA_TOKENS,
  REPOSITORY_TOKENS,
} from '../../../shared/constants';
import { ICropCategoryRepository } from '../../../domain/master-data/repositories/crop-category.repository';
import { IAuditRepository } from '../../../domain/rbac/repositories/audit.repository';
import { CropCategoryMapper } from '../../../infrastructure/master-data/database/entities';
import { PaginationUtil } from '../../../shared/utils';
import {
  MasterDataQueryDto,
  CreateCropCategoryDto,
  UpdateCropCategoryDto,
} from '../dto';

@Injectable()
export class GetCropCategoriesUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.CROP_CATEGORY_REPOSITORY)
    private readonly repo: ICropCategoryRepository,
  ) {}

  async execute(query: MasterDataQueryDto) {
    const { items, total } = await this.repo.findAll(query);
    return {
      items: CropCategoryMapper.toResponseDtoList(items),
      meta: PaginationUtil.buildMeta(query.page, query.limit, total),
    };
  }
}

@Injectable()
export class GetCropCategoryUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.CROP_CATEGORY_REPOSITORY)
    private readonly repo: ICropCategoryRepository,
  ) {}

  async execute(id: string) {
    const item = await this.repo.findById(id);
    if (!item) throw new NotFoundException('Crop category not found');
    return CropCategoryMapper.toResponseDto(item);
  }
}

@Injectable()
export class CreateCropCategoryUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.CROP_CATEGORY_REPOSITORY)
    private readonly repo: ICropCategoryRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}

  async execute(dto: CreateCropCategoryDto, userId: string) {
    const item = await this.repo.create(dto, userId);
    await this.auditRepo.create({
      userId,
      action: 'CREATE',
      entity: 'CropCategory',
      entityId: item.id,
      newValues: dto as any,
    });
    return CropCategoryMapper.toResponseDto(item);
  }
}

@Injectable()
export class UpdateCropCategoryUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.CROP_CATEGORY_REPOSITORY)
    private readonly repo: ICropCategoryRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}

  async execute(id: string, dto: UpdateCropCategoryDto, userId: string) {
    const existing = await this.repo.findById(id);
    if (!existing) throw new NotFoundException('Crop category not found');

    const item = await this.repo.update(id, dto, userId);
    await this.auditRepo.create({
      userId,
      action: 'UPDATE',
      entity: 'CropCategory',
      entityId: id,
      oldValues: existing,
      newValues: dto as any,
    });
    return CropCategoryMapper.toResponseDto(item);
  }
}

@Injectable()
export class DeleteCropCategoryUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.CROP_CATEGORY_REPOSITORY)
    private readonly repo: ICropCategoryRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}

  async execute(id: string, userId: string) {
    const existing = await this.repo.findById(id);
    if (!existing) throw new NotFoundException('Crop category not found');

    await this.repo.softDelete(id, userId);
    await this.auditRepo.create({
      userId,
      action: 'SOFT_DELETE',
      entity: 'CropCategory',
      entityId: id,
    });
  }
}

@Injectable()
export class LookupCropCategoriesUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.CROP_CATEGORY_REPOSITORY)
    private readonly repo: ICropCategoryRepository,
  ) {}

  async execute() {
    return this.repo.lookup();
  }
}
