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
  CropTypeQuerySchema,
  CreateCropTypeSchema,
  UpdateCropTypeSchema,
} from '../../../application/master-data/dto';
import type {
  CropTypeQueryDto,
  CreateCropTypeDto,
  UpdateCropTypeDto,
} from '../../../application/master-data/dto';
import {
  GetCropTypesUseCase,
  GetCropTypeUseCase,
  GetCropTypesByCategoryUseCase,
  CreateCropTypeUseCase,
  UpdateCropTypeUseCase,
  DeleteCropTypeUseCase,
  LookupCropTypesUseCase,
} from '../../../application/master-data/use-cases';
import { ICurrentUser } from '../../../shared/interfaces';

@Controller('crop-types')
export class CropTypeController {
  constructor(
    private readonly getCropTypes: GetCropTypesUseCase,
    private readonly getCropType: GetCropTypeUseCase,
    private readonly getCropTypesByCategory: GetCropTypesByCategoryUseCase,
    private readonly createCropType: CreateCropTypeUseCase,
    private readonly updateCropType: UpdateCropTypeUseCase,
    private readonly deleteCropType: DeleteCropTypeUseCase,
    private readonly lookupCropTypes: LookupCropTypesUseCase,
  ) {}

  @Get()
  @Permissions('master-data:read')
  findAll(
    @Query(new ZodValidationPipe(CropTypeQuerySchema)) query: CropTypeQueryDto,
  ) {
    return this.getCropTypes.execute(query);
  }

  @Get('lookup')
  @Permissions('master-data:read')
  lookup() {
    return this.lookupCropTypes.execute();
  }

  @Get('by-category/:categoryId')
  @Permissions('master-data:read')
  byCategory(@Param('categoryId') categoryId: string) {
    return this.getCropTypesByCategory.execute(categoryId);
  }

  @Get(':id')
  @Permissions('master-data:read')
  findOne(@Param('id') id: string) {
    return this.getCropType.execute(id);
  }

  @Post()
  @Permissions('master-data:create')
  create(
    @Body(new ZodValidationPipe(CreateCropTypeSchema)) dto: CreateCropTypeDto,
    @CurrentUser() user: ICurrentUser,
  ) {
    return this.createCropType.execute(dto, user.id);
  }

  @Put(':id')
  @Permissions('master-data:update')
  update(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(UpdateCropTypeSchema)) dto: UpdateCropTypeDto,
    @CurrentUser() user: ICurrentUser,
  ) {
    return this.updateCropType.execute(id, dto, user.id);
  }

  @Delete(':id')
  @Permissions('master-data:delete')
  remove(@Param('id') id: string, @CurrentUser() user: ICurrentUser) {
    return this.deleteCropType.execute(id, user.id);
  }
}
