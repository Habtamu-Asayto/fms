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
  CreateCropCategorySchema,
  UpdateCropCategorySchema,
} from '../../../application/master-data/dto';
import type {
  MasterDataQueryDto,
  CreateCropCategoryDto,
  UpdateCropCategoryDto,
} from '../../../application/master-data/dto';
import {
  GetCropCategoriesUseCase,
  GetCropCategoryUseCase,
  CreateCropCategoryUseCase,
  UpdateCropCategoryUseCase,
  DeleteCropCategoryUseCase,
  LookupCropCategoriesUseCase,
} from '../../../application/master-data/use-cases';
import { ICurrentUser } from '../../../shared/interfaces';

@Controller('crop-categories')
export class CropCategoryController {
  constructor(
    private readonly getCropCategories: GetCropCategoriesUseCase,
    private readonly getCropCategory: GetCropCategoryUseCase,
    private readonly createCropCategory: CreateCropCategoryUseCase,
    private readonly updateCropCategory: UpdateCropCategoryUseCase,
    private readonly deleteCropCategory: DeleteCropCategoryUseCase,
    private readonly lookupCropCategories: LookupCropCategoriesUseCase,
  ) {}

  @Get()
  @Permissions('master-data:read')
  findAll(
    @Query(new ZodValidationPipe(MasterDataQuerySchema))
    query: MasterDataQueryDto,
  ) {
    return this.getCropCategories.execute(query);
  }

  @Get('lookup')
  @Permissions('master-data:read')
  lookup() {
    return this.lookupCropCategories.execute();
  }

  @Get(':id')
  @Permissions('master-data:read')
  findOne(@Param('id') id: string) {
    return this.getCropCategory.execute(id);
  }

  @Post()
  @Permissions('master-data:create')
  create(
    @Body(new ZodValidationPipe(CreateCropCategorySchema))
    dto: CreateCropCategoryDto,
    @CurrentUser() user: ICurrentUser,
  ) {
    return this.createCropCategory.execute(dto, user.id);
  }

  @Put(':id')
  @Permissions('master-data:update')
  update(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(UpdateCropCategorySchema))
    dto: UpdateCropCategoryDto,
    @CurrentUser() user: ICurrentUser,
  ) {
    return this.updateCropCategory.execute(id, dto, user.id);
  }

  @Delete(':id')
  @Permissions('master-data:delete')
  remove(@Param('id') id: string, @CurrentUser() user: ICurrentUser) {
    return this.deleteCropCategory.execute(id, user.id);
  }
}
