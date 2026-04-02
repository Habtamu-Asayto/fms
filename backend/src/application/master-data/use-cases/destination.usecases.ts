import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import {
  MASTER_DATA_TOKENS,
  REPOSITORY_TOKENS,
} from '../../../shared/constants';
import { IDestinationRepository } from '../../../domain/master-data/repositories/destination.repository';
import { IAuditRepository } from '../../../domain/rbac/repositories/audit.repository';
import { DestinationMapper } from '../../../infrastructure/master-data/database/entities';
import { PaginationUtil } from '../../../shared/utils';
import {
  DestinationQueryDto,
  CreateDestinationDto,
  UpdateDestinationDto,
} from '../dto';

@Injectable()
export class GetDestinationsUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.DESTINATION_REPOSITORY)
    private readonly repo: IDestinationRepository,
  ) {}

  async execute(query: DestinationQueryDto) {
    const { items, total } = await this.repo.findAll(query);
    return {
      items: DestinationMapper.toResponseDtoList(items),
      meta: PaginationUtil.buildMeta(query.page, query.limit, total),
    };
  }
}

@Injectable()
export class GetDestinationUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.DESTINATION_REPOSITORY)
    private readonly repo: IDestinationRepository,
  ) {}

  async execute(id: string) {
    const item = await this.repo.findById(id);
    if (!item) throw new NotFoundException('Destination not found');
    return DestinationMapper.toResponseDto(item);
  }
}

@Injectable()
export class GetDestinationsByWoredaUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.DESTINATION_REPOSITORY)
    private readonly repo: IDestinationRepository,
  ) {}

  async execute(woredaId: string) {
    return DestinationMapper.toResponseDtoList(
      await this.repo.findByWoreda(woredaId),
    );
  }
}

@Injectable()
export class CreateDestinationUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.DESTINATION_REPOSITORY)
    private readonly repo: IDestinationRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}

  async execute(dto: CreateDestinationDto, userId: string) {
    const item = await this.repo.create(dto, userId);
    await this.auditRepo.create({
      userId,
      action: 'CREATE',
      entity: 'Destination',
      entityId: item.id,
      newValues: dto as any,
    });
    return DestinationMapper.toResponseDto(item);
  }
}

@Injectable()
export class UpdateDestinationUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.DESTINATION_REPOSITORY)
    private readonly repo: IDestinationRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}

  async execute(id: string, dto: UpdateDestinationDto, userId: string) {
    const existing = await this.repo.findById(id);
    if (!existing) throw new NotFoundException('Destination not found');

    const item = await this.repo.update(id, dto, userId);
    await this.auditRepo.create({
      userId,
      action: 'UPDATE',
      entity: 'Destination',
      entityId: id,
      oldValues: existing,
      newValues: dto as any,
    });
    return DestinationMapper.toResponseDto(item);
  }
}

@Injectable()
export class DeleteDestinationUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.DESTINATION_REPOSITORY)
    private readonly repo: IDestinationRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}

  async execute(id: string, userId: string) {
    const existing = await this.repo.findById(id);
    if (!existing) throw new NotFoundException('Destination not found');

    await this.repo.softDelete(id, userId);
    await this.auditRepo.create({
      userId,
      action: 'SOFT_DELETE',
      entity: 'Destination',
      entityId: id,
    });
  }
}

@Injectable()
export class LookupDestinationsUseCase {
  constructor(
    @Inject(MASTER_DATA_TOKENS.DESTINATION_REPOSITORY)
    private readonly repo: IDestinationRepository,
  ) {}

  async execute() {
    return this.repo.lookup();
  }
}
