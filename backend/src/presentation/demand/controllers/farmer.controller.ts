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
  FarmerQuerySchema,
  CreateFarmerSchema,
  UpdateFarmerSchema,
} from '../../../application/demand/dto';
import type {
  FarmerQueryDto,
  CreateFarmerDto,
  UpdateFarmerDto,
} from '../../../application/demand/dto';
import {
  GetFarmersUseCase,
  GetFarmerUseCase,
  CreateFarmerUseCase,
  UpdateFarmerUseCase,
  DeleteFarmerUseCase,
  GetFarmerCountUseCase,
} from '../../../application/demand/use-cases';
import { ICurrentUser } from '../../../shared/interfaces';

@Controller('farmers')
export class FarmerController {
  constructor(
    private readonly getFarmers: GetFarmersUseCase,
    private readonly getFarmer: GetFarmerUseCase,
    private readonly createFarmer: CreateFarmerUseCase,
    private readonly updateFarmer: UpdateFarmerUseCase,
    private readonly deleteFarmer: DeleteFarmerUseCase,
    private readonly getFarmerCount: GetFarmerCountUseCase,
  ) {}

  @Get()
  @Permissions('demand:read')
  findAll(
    @Query(new ZodValidationPipe(FarmerQuerySchema)) query: FarmerQueryDto,
  ) {
    return this.getFarmers.execute(query);
  }

  @Get('count/:kebeleId')
  @Permissions('demand:read')
  count(@Param('kebeleId') kebeleId: string) {
    return this.getFarmerCount.execute(kebeleId);
  }

  @Get(':id')
  @Permissions('demand:read')
  findOne(@Param('id') id: string) {
    return this.getFarmer.execute(id);
  }

  @Post()
  @Permissions('demand:create')
  create(
    @Body(new ZodValidationPipe(CreateFarmerSchema)) dto: CreateFarmerDto,
    @CurrentUser() user: ICurrentUser,
  ) {
    return this.createFarmer.execute(dto, user.id);
  }

  @Put(':id')
  @Permissions('demand:update')
  update(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(UpdateFarmerSchema)) dto: UpdateFarmerDto,
    @CurrentUser() user: ICurrentUser,
  ) {
    return this.updateFarmer.execute(id, dto, user.id);
  }

  @Delete(':id')
  @Permissions('demand:delete')
  remove(@Param('id') id: string, @CurrentUser() user: ICurrentUser) {
    return this.deleteFarmer.execute(id, user.id);
  }
}
