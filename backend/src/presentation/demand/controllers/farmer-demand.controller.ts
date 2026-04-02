import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Query,
  Body,
} from '@nestjs/common';
import { Permissions, CurrentUser } from '../../rbac/decorators';
import { ZodValidationPipe } from '../../../shared/pipes/zod-validation.pipe';
import {
  FarmerDemandQuerySchema,
  CreateFarmerDemandSchema,
  UpdateFarmerDemandSchema,
  DemandSummaryQuerySchema,
  DemandReportQuerySchema,
} from '../../../application/demand/dto';
import type {
  FarmerDemandQueryDto,
  CreateFarmerDemandDto,
  UpdateFarmerDemandDto,
  DemandSummaryQueryDto,
  DemandReportQueryDto,
} from '../../../application/demand/dto';
import {
  GetFarmerDemandsUseCase,
  GetFarmerDemandUseCase,
  GetDemandsByFarmerUseCase,
  CreateFarmerDemandUseCase,
  UpdateFarmerDemandUseCase,
  DeleteFarmerDemandUseCase,
  GetDemandSummaryUseCase,
  GetDemandReportUseCase,
} from '../../../application/demand/use-cases';
import { ICurrentUser } from '../../../shared/interfaces';

@Controller('farmer-demands')
export class FarmerDemandController {
  constructor(
    private readonly getFarmerDemands: GetFarmerDemandsUseCase,
    private readonly getFarmerDemand: GetFarmerDemandUseCase,
    private readonly getDemandsByFarmer: GetDemandsByFarmerUseCase,
    private readonly createFarmerDemand: CreateFarmerDemandUseCase,
    private readonly updateFarmerDemand: UpdateFarmerDemandUseCase,
    private readonly deleteFarmerDemand: DeleteFarmerDemandUseCase,
    private readonly getDemandSummary: GetDemandSummaryUseCase,
    private readonly getDemandReport: GetDemandReportUseCase,
  ) {}

  @Get()
  @Permissions('demand:read')
  findAll(
    @Query(new ZodValidationPipe(FarmerDemandQuerySchema))
    query: FarmerDemandQueryDto,
  ) {
    return this.getFarmerDemands.execute(query);
  }

  @Get('summary')
  @Permissions('demand:read')
  summary(
    @Query(new ZodValidationPipe(DemandSummaryQuerySchema))
    query: DemandSummaryQueryDto,
  ) {
    return this.getDemandSummary.execute(query);
  }

  @Get('report')
  @Permissions('demand:read')
  report(
    @Query(new ZodValidationPipe(DemandReportQuerySchema))
    query: DemandReportQueryDto,
  ) {
    return this.getDemandReport.execute(query);
  }

  @Get('by-farmer/:farmerId')
  @Permissions('demand:read')
  findByFarmer(@Param('farmerId') farmerId: string) {
    return this.getDemandsByFarmer.execute(farmerId);
  }

  @Get(':id')
  @Permissions('demand:read')
  findOne(@Param('id') id: string) {
    return this.getFarmerDemand.execute(id);
  }

  @Post()
  @Permissions('demand:create')
  create(
    @Body(new ZodValidationPipe(CreateFarmerDemandSchema))
    dto: CreateFarmerDemandDto,
    @CurrentUser() user: ICurrentUser,
  ) {
    return this.createFarmerDemand.execute(dto, user.id);
  }

  @Put(':id')
  @Permissions('demand:update')
  update(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(UpdateFarmerDemandSchema))
    dto: UpdateFarmerDemandDto,
    @CurrentUser() user: ICurrentUser,
  ) {
    return this.updateFarmerDemand.execute(id, dto, user.id);
  }

  @Delete(':id')
  @Permissions('demand:delete')
  remove(@Param('id') id: string, @CurrentUser() user: ICurrentUser) {
    return this.deleteFarmerDemand.execute(id, user.id);
  }
}
