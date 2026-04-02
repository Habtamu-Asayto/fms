import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import {
  MASTER_DATA_TOKENS,
  REPOSITORY_TOKENS,
} from '../../../shared/constants';
import { ISeasonRepository } from '../../../domain/master-data/repositories/season.repository';
import { IAuditRepository } from '../../../domain/rbac/repositories/audit.repository';
import { SeasonMapper } from '../../../infrastructure/master-data/database/entities';
import { PaginationUtil } from '../../../shared/utils';
import { MasterDataQueryDto, CreateSeasonDto, UpdateSeasonDto } from '../dto';

@Injectable()
export class GetSeasonsUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.SEASON_REPOSITORY)
    private readonly repo: ISeasonRepository,
  ) {}

  async execute(query: MasterDataQueryDto) {
    const { items, total } = await this.repo.findAll(query);
    return {
      items: SeasonMapper.toResponseDtoList(items),
      meta: PaginationUtil.buildMeta(query.page, query.limit, total),
    };
  }
}

@Injectable()
export class GetSeasonUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.SEASON_REPOSITORY)
    private readonly repo: ISeasonRepository,
  ) {}

  async execute(id: string) {
    const item = await this.repo.findById(id);
    if (!item) throw new NotFoundException('Season not found');
    return SeasonMapper.toResponseDto(item);
  }
}

@Injectable()
export class CreateSeasonUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.SEASON_REPOSITORY)
    private readonly repo: ISeasonRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}

  async execute(dto: CreateSeasonDto, userId: string) {
    const item = await this.repo.create(dto, userId);
    await this.auditRepo.create({
      userId,
      action: 'CREATE',
      entity: 'Season',
      entityId: item.id,
      newValues: dto as any,
    });
    return SeasonMapper.toResponseDto(item);
  }
}

@Injectable()
export class UpdateSeasonUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.SEASON_REPOSITORY)
    private readonly repo: ISeasonRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}

  async execute(id: string, dto: UpdateSeasonDto, userId: string) {
    const existing = await this.repo.findById(id);
    if (!existing) throw new NotFoundException('Season not found');

    const item = await this.repo.update(id, dto, userId);
    await this.auditRepo.create({
      userId,
      action: 'UPDATE',
      entity: 'Season',
      entityId: id,
      oldValues: existing,
      newValues: dto as any,
    });
    return SeasonMapper.toResponseDto(item);
  }
}

@Injectable()
export class DeleteSeasonUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.SEASON_REPOSITORY)
    private readonly repo: ISeasonRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}

  async execute(id: string, userId: string) {
    const existing = await this.repo.findById(id);
    if (!existing) throw new NotFoundException('Season not found');

    await this.repo.softDelete(id, userId);
    await this.auditRepo.create({
      userId,
      action: 'SOFT_DELETE',
      entity: 'Season',
      entityId: id,
    });
  }
}

@Injectable()
export class LookupSeasonsUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.SEASON_REPOSITORY)
    private readonly repo: ISeasonRepository,
  ) {}

  async execute() {
    return this.repo.lookup();
  }
}
