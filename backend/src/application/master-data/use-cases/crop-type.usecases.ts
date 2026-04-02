import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import {
  MASTER_DATA_TOKENS,
  REPOSITORY_TOKENS,
} from '../../../shared/constants';
import { ICropTypeRepository } from '../../../domain/master-data/repositories/crop-type.repository';
import { IAuditRepository } from '../../../domain/rbac/repositories/audit.repository';
import { CropTypeMapper } from '../../../infrastructure/master-data/database/entities';
import { PaginationUtil } from '../../../shared/utils';
import { CropTypeQueryDto, CreateCropTypeDto, UpdateCropTypeDto } from '../dto';

@Injectable()
export class GetCropTypesUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.CROP_TYPE_REPOSITORY)
    private readonly repo: ICropTypeRepository,
  ) {}

  async execute(query: CropTypeQueryDto) {
    const { items, total } = await this.repo.findAll(query);
    return {
      items: CropTypeMapper.toResponseDtoList(items),
      meta: PaginationUtil.buildMeta(query.page, query.limit, total),
    };
  }
}

@Injectable()
export class GetCropTypeUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.CROP_TYPE_REPOSITORY)
    private readonly repo: ICropTypeRepository,
  ) {}

  async execute(id: string) {
    const item = await this.repo.findById(id);
    if (!item) throw new NotFoundException('Crop type not found');
    return CropTypeMapper.toResponseDto(item);
  }
}

@Injectable()
export class GetCropTypesByCategoryUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.CROP_TYPE_REPOSITORY)
    private readonly repo: ICropTypeRepository,
  ) {}

  async execute(categoryId: string) {
    return CropTypeMapper.toResponseDtoList(
      await this.repo.findByCategory(categoryId),
    );
  }
}

@Injectable()
export class CreateCropTypeUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.CROP_TYPE_REPOSITORY)
    private readonly repo: ICropTypeRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}

  async execute(dto: CreateCropTypeDto, userId: string) {
    const item = await this.repo.create(dto, userId);
    await this.auditRepo.create({
      userId,
      action: 'CREATE',
      entity: 'CropType',
      entityId: item.id,
      newValues: dto as any,
    });
    return CropTypeMapper.toResponseDto(item);
  }
}

@Injectable()
export class UpdateCropTypeUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.CROP_TYPE_REPOSITORY)
    private readonly repo: ICropTypeRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}

  async execute(id: string, dto: UpdateCropTypeDto, userId: string) {
    const existing = await this.repo.findById(id);
    if (!existing) throw new NotFoundException('Crop type not found');

    const item = await this.repo.update(id, dto, userId);
    await this.auditRepo.create({
      userId,
      action: 'UPDATE',
      entity: 'CropType',
      entityId: id,
      oldValues: existing,
      newValues: dto as any,
    });
    return CropTypeMapper.toResponseDto(item);
  }
}

@Injectable()
export class DeleteCropTypeUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.CROP_TYPE_REPOSITORY)
    private readonly repo: ICropTypeRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}

  async execute(id: string, userId: string) {
    const existing = await this.repo.findById(id);
    if (!existing) throw new NotFoundException('Crop type not found');

    await this.repo.softDelete(id, userId);
    await this.auditRepo.create({
      userId,
      action: 'SOFT_DELETE',
      entity: 'CropType',
      entityId: id,
    });
  }
}

@Injectable()
export class LookupCropTypesUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.CROP_TYPE_REPOSITORY)
    private readonly repo: ICropTypeRepository,
  ) {}

  async execute() {
    return this.repo.lookup();
  }
}
