import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import {
  MASTER_DATA_TOKENS,
  REPOSITORY_TOKENS,
} from '../../../shared/constants';
import { IPrimaryCooperativeRepository } from '../../../domain/master-data/repositories/cooperative.repository';
import { IAuditRepository } from '../../../domain/rbac/repositories/audit.repository';
import { PrimaryCooperativeMapper } from '../../../infrastructure/master-data/database/entities';
import { PaginationUtil } from '../../../shared/utils';
import {
  PrimaryCooperativeQueryDto,
  CreatePrimaryCooperativeDto,
  UpdatePrimaryCooperativeDto,
} from '../dto';

@Injectable()
export class GetCooperativesUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.COOPERATIVE_REPOSITORY)
    private readonly repo: IPrimaryCooperativeRepository,
  ) {}

  async execute(query: PrimaryCooperativeQueryDto) {
    const { items, total } = await this.repo.findAll(query);
    return {
      items: PrimaryCooperativeMapper.toResponseDtoList(items),
      meta: PaginationUtil.buildMeta(query.page, query.limit, total),
    };
  }
}

@Injectable()
export class GetCooperativeUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.COOPERATIVE_REPOSITORY)
    private readonly repo: IPrimaryCooperativeRepository,
  ) {}

  async execute(id: string) {
    const item = await this.repo.findById(id);
    if (!item) throw new NotFoundException('Cooperative not found');
    return PrimaryCooperativeMapper.toResponseDto(item);
  }
}

@Injectable()
export class GetCooperativesByUnionUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.COOPERATIVE_REPOSITORY)
    private readonly repo: IPrimaryCooperativeRepository,
  ) {}

  async execute(unionId: string) {
    return PrimaryCooperativeMapper.toResponseDtoList(
      await this.repo.findByUnion(unionId),
    );
  }
}

@Injectable()
export class GetCooperativesByKebeleUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.COOPERATIVE_REPOSITORY)
    private readonly repo: IPrimaryCooperativeRepository,
  ) {}

  async execute(kebeleId: string) {
    return PrimaryCooperativeMapper.toResponseDtoList(
      await this.repo.findByKebele(kebeleId),
    );
  }
}

@Injectable()
export class CreateCooperativeUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.COOPERATIVE_REPOSITORY)
    private readonly repo: IPrimaryCooperativeRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}

  async execute(dto: CreatePrimaryCooperativeDto, userId: string) {
    const item = await this.repo.create(dto, userId);
    await this.auditRepo.create({
      userId,
      action: 'CREATE',
      entity: 'PrimaryCooperative',
      entityId: item.id,
      newValues: dto as any,
    });
    return PrimaryCooperativeMapper.toResponseDto(item);
  }
}

@Injectable()
export class UpdateCooperativeUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.COOPERATIVE_REPOSITORY)
    private readonly repo: IPrimaryCooperativeRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}

  async execute(id: string, dto: UpdatePrimaryCooperativeDto, userId: string) {
    const existing = await this.repo.findById(id);
    if (!existing) throw new NotFoundException('Cooperative not found');

    const item = await this.repo.update(id, dto, userId);
    await this.auditRepo.create({
      userId,
      action: 'UPDATE',
      entity: 'PrimaryCooperative',
      entityId: id,
      oldValues: existing,
      newValues: dto as any,
    });
    return PrimaryCooperativeMapper.toResponseDto(item);
  }
}

@Injectable()
export class DeleteCooperativeUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.COOPERATIVE_REPOSITORY)
    private readonly repo: IPrimaryCooperativeRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}

  async execute(id: string, userId: string) {
    const existing = await this.repo.findById(id);
    if (!existing) throw new NotFoundException('Cooperative not found');

    await this.repo.softDelete(id, userId);
    await this.auditRepo.create({
      userId,
      action: 'SOFT_DELETE',
      entity: 'PrimaryCooperative',
      entityId: id,
    });
  }
}

@Injectable()
export class LookupCooperativesUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.COOPERATIVE_REPOSITORY)
    private readonly repo: IPrimaryCooperativeRepository,
  ) {}

  async execute() {
    return this.repo.lookup();
  }
}
