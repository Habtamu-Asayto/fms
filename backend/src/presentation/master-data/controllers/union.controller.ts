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
  UnionQuerySchema,
  CreateUnionSchema,
  UpdateUnionSchema,
} from '../../../application/master-data/dto';
import type {
  UnionQueryDto,
  CreateUnionDto,
  UpdateUnionDto,
} from '../../../application/master-data/dto';
import {
  GetUnionsUseCase,
  GetUnionUseCase,
  GetUnionsByWoredaUseCase,
  CreateUnionUseCase,
  UpdateUnionUseCase,
  DeleteUnionUseCase,
  LookupUnionsUseCase,
} from '../../../application/master-data/use-cases';
import { ICurrentUser } from '../../../shared/interfaces';

@Controller('unions')
export class UnionController {
  constructor(
    private readonly getUnions: GetUnionsUseCase,
    private readonly getUnion: GetUnionUseCase,
    private readonly getUnionsByWoreda: GetUnionsByWoredaUseCase,
    private readonly createUnion: CreateUnionUseCase,
    private readonly updateUnion: UpdateUnionUseCase,
    private readonly deleteUnion: DeleteUnionUseCase,
    private readonly lookupUnions: LookupUnionsUseCase,
  ) {}

  @Get()
  @Permissions('master-data:read')
  findAll(
    @Query(new ZodValidationPipe(UnionQuerySchema)) query: UnionQueryDto,
  ) {
    return this.getUnions.execute(query);
  }

  @Get('lookup')
  @Permissions('master-data:read')
  lookup() {
    return this.lookupUnions.execute();
  }

  @Get('by-woreda/:woredaId')
  @Permissions('master-data:read')
  byWoreda(@Param('woredaId') woredaId: string) {
    return this.getUnionsByWoreda.execute(woredaId);
  }

  @Get(':id')
  @Permissions('master-data:read')
  findOne(@Param('id') id: string) {
    return this.getUnion.execute(id);
  }

  @Post()
  @Permissions('master-data:create')
  create(
    @Body(new ZodValidationPipe(CreateUnionSchema)) dto: CreateUnionDto,
    @CurrentUser() user: ICurrentUser,
  ) {
    return this.createUnion.execute(dto, user.id);
  }

  @Put(':id')
  @Permissions('master-data:update')
  update(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(UpdateUnionSchema)) dto: UpdateUnionDto,
    @CurrentUser() user: ICurrentUser,
  ) {
    return this.updateUnion.execute(id, dto, user.id);
  }

  @Delete(':id')
  @Permissions('master-data:delete')
  remove(@Param('id') id: string, @CurrentUser() user: ICurrentUser) {
    return this.deleteUnion.execute(id, user.id);
  }
}
