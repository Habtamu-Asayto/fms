import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import {
  MASTER_DATA_TOKENS,
  REPOSITORY_TOKENS,
} from '../../../shared/constants';
import { IBudgetYearRepository } from '../../../domain/master-data/repositories/budget-year.repository';
import { IAuditRepository } from '../../../domain/rbac/repositories/audit.repository';
import { BudgetYearMapper } from '../../../infrastructure/master-data/database/entities';
import { PaginationUtil } from '../../../shared/utils';
import {
  MasterDataQueryDto,
  CreateBudgetYearDto,
  UpdateBudgetYearDto,
} from '../dto';

@Injectable()
export class GetBudgetYearsUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.BUDGET_YEAR_REPOSITORY)
    private readonly repo: IBudgetYearRepository,
  ) {}

  async execute(query: MasterDataQueryDto) {
    const { items, total } = await this.repo.findAll(query);
    return {
      items: BudgetYearMapper.toResponseDtoList(items),
      meta: PaginationUtil.buildMeta(query.page, query.limit, total),
    };
  }
}

@Injectable()
export class GetBudgetYearUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.BUDGET_YEAR_REPOSITORY)
    private readonly repo: IBudgetYearRepository,
  ) {}

  async execute(id: string) {
    const item = await this.repo.findById(id);
    if (!item) throw new NotFoundException('Budget year not found');
    return BudgetYearMapper.toResponseDto(item);
  }
}

@Injectable()
export class CreateBudgetYearUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.BUDGET_YEAR_REPOSITORY)
    private readonly repo: IBudgetYearRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}

  async execute(dto: CreateBudgetYearDto, userId: string) {
    const item = await this.repo.create(dto, userId);
    await this.auditRepo.create({
      userId,
      action: 'CREATE',
      entity: 'BudgetYear',
      entityId: item.id,
      newValues: dto as any,
    });
    return BudgetYearMapper.toResponseDto(item);
  }
}

@Injectable()
export class UpdateBudgetYearUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.BUDGET_YEAR_REPOSITORY)
    private readonly repo: IBudgetYearRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}

  async execute(id: string, dto: UpdateBudgetYearDto, userId: string) {
    const existing = await this.repo.findById(id);
    if (!existing) throw new NotFoundException('Budget year not found');

    const item = await this.repo.update(id, dto, userId);
    await this.auditRepo.create({
      userId,
      action: 'UPDATE',
      entity: 'BudgetYear',
      entityId: id,
      oldValues: existing,
      newValues: dto as any,
    });
    return BudgetYearMapper.toResponseDto(item);
  }
}

@Injectable()
export class DeleteBudgetYearUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.BUDGET_YEAR_REPOSITORY)
    private readonly repo: IBudgetYearRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}

  async execute(id: string, userId: string) {
    const existing = await this.repo.findById(id);
    if (!existing) throw new NotFoundException('Budget year not found');

    await this.repo.softDelete(id, userId);
    await this.auditRepo.create({
      userId,
      action: 'SOFT_DELETE',
      entity: 'BudgetYear',
      entityId: id,
    });
  }
}

@Injectable()
export class LookupBudgetYearsUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.BUDGET_YEAR_REPOSITORY)
    private readonly repo: IBudgetYearRepository,
  ) {}

  async execute() {
    return this.repo.lookup();
  }
}
