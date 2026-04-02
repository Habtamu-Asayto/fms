import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import {
  MASTER_DATA_TOKENS,
  REPOSITORY_TOKENS,
} from '../../../shared/constants';
import { IFmsUnionRepository } from '../../../domain/master-data/repositories/union.repository';
import { IAuditRepository } from '../../../domain/rbac/repositories/audit.repository';
import { FmsUnionMapper } from '../../../infrastructure/master-data/database/entities';
import { PaginationUtil } from '../../../shared/utils';
import { UnionQueryDto, CreateUnionDto, UpdateUnionDto } from '../dto';

@Injectable()
export class GetUnionsUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.UNION_REPOSITORY)
    private readonly repo: IFmsUnionRepository,
  ) {}

  async execute(query: UnionQueryDto) {
    const { items, total } = await this.repo.findAll(query);
    return {
      items: FmsUnionMapper.toResponseDtoList(items),
      meta: PaginationUtil.buildMeta(query.page, query.limit, total),
    };
  }
}

@Injectable()
export class GetUnionUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.UNION_REPOSITORY)
    private readonly repo: IFmsUnionRepository,
  ) {}

  async execute(id: string) {
    const item = await this.repo.findById(id);
    if (!item) throw new NotFoundException('Union not found');
    return FmsUnionMapper.toResponseDto(item);
  }
}

@Injectable()
export class GetUnionsByWoredaUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.UNION_REPOSITORY)
    private readonly repo: IFmsUnionRepository,
  ) {}

  async execute(woredaId: string) {
    return FmsUnionMapper.toResponseDtoList(
      await this.repo.findByWoreda(woredaId),
    );
  }
}

@Injectable()
export class CreateUnionUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.UNION_REPOSITORY)
    private readonly repo: IFmsUnionRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}

  async execute(dto: CreateUnionDto, userId: string) {
    const item = await this.repo.create(dto, userId);
    await this.auditRepo.create({
      userId,
      action: 'CREATE',
      entity: 'FmsUnion',
      entityId: item.id,
      newValues: dto as any,
    });
    return FmsUnionMapper.toResponseDto(item);
  }
}

@Injectable()
export class UpdateUnionUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.UNION_REPOSITORY)
    private readonly repo: IFmsUnionRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}

  async execute(id: string, dto: UpdateUnionDto, userId: string) {
    const existing = await this.repo.findById(id);
    if (!existing) throw new NotFoundException('Union not found');

    const item = await this.repo.update(id, dto, userId);
    await this.auditRepo.create({
      userId,
      action: 'UPDATE',
      entity: 'FmsUnion',
      entityId: id,
      oldValues: existing,
      newValues: dto as any,
    });
    return FmsUnionMapper.toResponseDto(item);
  }
}

@Injectable()
export class DeleteUnionUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.UNION_REPOSITORY)
    private readonly repo: IFmsUnionRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}

  async execute(id: string, userId: string) {
    const existing = await this.repo.findById(id);
    if (!existing) throw new NotFoundException('Union not found');

    await this.repo.softDelete(id, userId);
    await this.auditRepo.create({
      userId,
      action: 'SOFT_DELETE',
      entity: 'FmsUnion',
      entityId: id,
    });
  }
}

@Injectable()
export class LookupUnionsUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.UNION_REPOSITORY)
    private readonly repo: IFmsUnionRepository,
  ) {}

  async execute() {
    return this.repo.lookup();
  }
}
