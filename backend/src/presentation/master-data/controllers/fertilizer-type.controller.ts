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
  MasterDataQuerySchema,
  CreateFertilizerTypeSchema,
  UpdateFertilizerTypeSchema,
} from '../../../application/master-data/dto';
import type {
  MasterDataQueryDto,
  CreateFertilizerTypeDto,
  UpdateFertilizerTypeDto,
} from '../../../application/master-data/dto';
import {
  GetFertilizerTypesUseCase,
  GetFertilizerTypeUseCase,
  CreateFertilizerTypeUseCase,
  UpdateFertilizerTypeUseCase,
  DeleteFertilizerTypeUseCase,
  LookupFertilizerTypesUseCase,
} from '../../../application/master-data/use-cases';
import { ICurrentUser } from '../../../shared/interfaces';

@Controller('fertilizer-types')
export class FertilizerTypeController {
  constructor(
    private readonly getFertilizerTypes: GetFertilizerTypesUseCase,
    private readonly getFertilizerType: GetFertilizerTypeUseCase,
    private readonly createFertilizerType: CreateFertilizerTypeUseCase,
    private readonly updateFertilizerType: UpdateFertilizerTypeUseCase,
    private readonly deleteFertilizerType: DeleteFertilizerTypeUseCase,
    private readonly lookupFertilizerTypes: LookupFertilizerTypesUseCase,
  ) {}

  @Get()
  @Permissions('master-data:read')
  findAll(
    @Query(new ZodValidationPipe(MasterDataQuerySchema))
    query: MasterDataQueryDto,
  ) {
    return this.getFertilizerTypes.execute(query);
  }

  @Get('lookup')
  @Permissions('master-data:read')
  lookup() {
    return this.lookupFertilizerTypes.execute();
  }

  @Get(':id')
  @Permissions('master-data:read')
  findOne(@Param('id') id: string) {
    return this.getFertilizerType.execute(id);
  }

  @Post()
  @Permissions('master-data:create')
  create(
    @Body(new ZodValidationPipe(CreateFertilizerTypeSchema))
    dto: CreateFertilizerTypeDto,
    @CurrentUser() user: ICurrentUser,
  ) {
    return this.createFertilizerType.execute(dto, user.id);
  }

  @Put(':id')
  @Permissions('master-data:update')
  update(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(UpdateFertilizerTypeSchema))
    dto: UpdateFertilizerTypeDto,
    @CurrentUser() user: ICurrentUser,
  ) {
    return this.updateFertilizerType.execute(id, dto, user.id);
  }

  @Delete(':id')
  @Permissions('master-data:delete')
  remove(@Param('id') id: string, @CurrentUser() user: ICurrentUser) {
    return this.deleteFertilizerType.execute(id, user.id);
  }
}
