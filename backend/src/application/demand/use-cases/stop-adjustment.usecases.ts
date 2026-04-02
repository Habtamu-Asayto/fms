import { Injectable, Inject } from '@nestjs/common';
import { DEMAND_TOKENS, REPOSITORY_TOKENS } from '../../../shared/constants';
import { IStopAdjustmentRepository } from '../../../domain/demand/repositories/stop-adjustment.repository';
import { IAuditRepository } from '../../../domain/rbac/repositories/audit.repository';
import { StopAdjustmentMapper } from '../../../infrastructure/demand/database/entities';
import { UpsertStopAdjustmentDto } from '../dto';

@Injectable()
export class GetStopAdjustmentsByWoredaUseCase {
  constructor(
    @Inject(DEMAND_TOKENS.STOP_ADJUSTMENT_REPOSITORY)
    private readonly stopRepo: IStopAdjustmentRepository,
  ) {}
  async execute(woredaId: string) {
    const items = await this.stopRepo.findByWoreda(woredaId);
    return StopAdjustmentMapper.toResponseDtoList(items);
  }
}

@Injectable()
export class CheckStopAdjustmentUseCase {
  constructor(
    @Inject(DEMAND_TOKENS.STOP_ADJUSTMENT_REPOSITORY)
    private readonly stopRepo: IStopAdjustmentRepository,
  ) {}
  async execute(kebeleId: string) {
    const isStopped = await this.stopRepo.isKebeleAdjustmentStopped(kebeleId);
    return { kebeleId, isStopped };
  }
}

@Injectable()
export class UpsertStopAdjustmentUseCase {
  constructor(
    @Inject(DEMAND_TOKENS.STOP_ADJUSTMENT_REPOSITORY)
    private readonly stopRepo: IStopAdjustmentRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}
  async execute(dto: UpsertStopAdjustmentDto, userId: string) {
    const result = await this.stopRepo.upsert(dto, userId);
    await this.auditRepo.create({
      userId,
      action: dto.isStopped ? 'STOP_ADJUSTMENT' : 'RESUME_ADJUSTMENT',
      entity: 'StopAdjustment',
      entityId: result.id,
      newValues: dto as any,
    });
    return StopAdjustmentMapper.toResponseDto(result);
  }
}

@Injectable()
export class RemoveStopAdjustmentUseCase {
  constructor(
    @Inject(DEMAND_TOKENS.STOP_ADJUSTMENT_REPOSITORY)
    private readonly stopRepo: IStopAdjustmentRepository,
    @Inject(REPOSITORY_TOKENS.AUDIT_REPOSITORY)
    private readonly auditRepo: IAuditRepository,
  ) {}
  async execute(woredaId: string, kebeleId: string | null, userId: string) {
    await this.stopRepo.remove(woredaId, kebeleId);
    await this.auditRepo.create({
      userId,
      action: 'REMOVE_STOP_ADJUSTMENT',
      entity: 'StopAdjustment',
      newValues: { woredaId, kebeleId } as any,
    });
  }
}
