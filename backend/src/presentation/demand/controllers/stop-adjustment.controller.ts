import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Query,
  Body,
} from '@nestjs/common';
import { Permissions, CurrentUser } from '../../rbac/decorators';
import { ZodValidationPipe } from '../../../shared/pipes/zod-validation.pipe';
import { UpsertStopAdjustmentSchema } from '../../../application/demand/dto';
import type { UpsertStopAdjustmentDto } from '../../../application/demand/dto';
import {
  GetStopAdjustmentsByWoredaUseCase,
  CheckStopAdjustmentUseCase,
  UpsertStopAdjustmentUseCase,
  RemoveStopAdjustmentUseCase,
} from '../../../application/demand/use-cases';
import { ICurrentUser } from '../../../shared/interfaces';

@Controller('stop-adjustments')
export class StopAdjustmentController {
  constructor(
    private readonly getByWoreda: GetStopAdjustmentsByWoredaUseCase,
    private readonly checkStop: CheckStopAdjustmentUseCase,
    private readonly upsertStop: UpsertStopAdjustmentUseCase,
    private readonly removeStop: RemoveStopAdjustmentUseCase,
  ) {}

  @Get('by-woreda/:woredaId')
  @Permissions('demand:read')
  findByWoreda(@Param('woredaId') woredaId: string) {
    return this.getByWoreda.execute(woredaId);
  }

  @Get('check/:kebeleId')
  @Permissions('demand:read')
  check(@Param('kebeleId') kebeleId: string) {
    return this.checkStop.execute(kebeleId);
  }

  @Post()
  @Permissions('demand:manage-stop')
  upsert(
    @Body(new ZodValidationPipe(UpsertStopAdjustmentSchema))
    dto: UpsertStopAdjustmentDto,
    @CurrentUser() user: ICurrentUser,
  ) {
    return this.upsertStop.execute(dto, user.id);
  }

  @Delete(':woredaId')
  @Permissions('demand:manage-stop')
  remove(
    @Param('woredaId') woredaId: string,
    @Query('kebeleId') kebeleId: string | undefined,
    @CurrentUser() user: ICurrentUser,
  ) {
    return this.removeStop.execute(woredaId, kebeleId || null, user.id);
  }
}
