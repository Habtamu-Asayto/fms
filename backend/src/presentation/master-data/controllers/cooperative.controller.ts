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
  PrimaryCooperativeQuerySchema,
  CreatePrimaryCooperativeSchema,
  UpdatePrimaryCooperativeSchema,
} from '../../../application/master-data/dto';
import type {
  PrimaryCooperativeQueryDto,
  CreatePrimaryCooperativeDto,
  UpdatePrimaryCooperativeDto,
} from '../../../application/master-data/dto';
import {
  GetCooperativesUseCase,
  GetCooperativeUseCase,
  GetCooperativesByUnionUseCase,
  GetCooperativesByKebeleUseCase,
  CreateCooperativeUseCase,
  UpdateCooperativeUseCase,
  DeleteCooperativeUseCase,
  LookupCooperativesUseCase,
} from '../../../application/master-data/use-cases';
import { ICurrentUser } from '../../../shared/interfaces';

@Controller('primary-cooperatives')
export class CooperativeController {
  constructor(
    private readonly getCooperatives: GetCooperativesUseCase,
    private readonly getCooperative: GetCooperativeUseCase,
    private readonly getCooperativesByUnion: GetCooperativesByUnionUseCase,
    private readonly getCooperativesByKebele: GetCooperativesByKebeleUseCase,
    private readonly createCooperative: CreateCooperativeUseCase,
    private readonly updateCooperative: UpdateCooperativeUseCase,
    private readonly deleteCooperative: DeleteCooperativeUseCase,
    private readonly lookupCooperatives: LookupCooperativesUseCase,
  ) {}

  @Get()
  @Permissions('master-data:read')
  findAll(
    @Query(new ZodValidationPipe(PrimaryCooperativeQuerySchema))
    query: PrimaryCooperativeQueryDto,
  ) {
    return this.getCooperatives.execute(query);
  }

  @Get('lookup')
  @Permissions('master-data:read')
  lookup() {
    return this.lookupCooperatives.execute();
  }

  @Get('by-union/:unionId')
  @Permissions('master-data:read')
  byUnion(@Param('unionId') unionId: string) {
    return this.getCooperativesByUnion.execute(unionId);
  }

  @Get('by-kebele/:kebeleId')
  @Permissions('master-data:read')
  byKebele(@Param('kebeleId') kebeleId: string) {
    return this.getCooperativesByKebele.execute(kebeleId);
  }

  @Get(':id')
  @Permissions('master-data:read')
  findOne(@Param('id') id: string) {
    return this.getCooperative.execute(id);
  }

  @Post()
  @Permissions('master-data:create')
  create(
    @Body(new ZodValidationPipe(CreatePrimaryCooperativeSchema))
    dto: CreatePrimaryCooperativeDto,
    @CurrentUser() user: ICurrentUser,
  ) {
    return this.createCooperative.execute(dto, user.id);
  }

  @Put(':id')
  @Permissions('master-data:update')
  update(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(UpdatePrimaryCooperativeSchema))
    dto: UpdatePrimaryCooperativeDto,
    @CurrentUser() user: ICurrentUser,
  ) {
    return this.updateCooperative.execute(id, dto, user.id);
  }

  @Delete(':id')
  @Permissions('master-data:delete')
  remove(@Param('id') id: string, @CurrentUser() user: ICurrentUser) {
    return this.deleteCooperative.execute(id, user.id);
  }
}
