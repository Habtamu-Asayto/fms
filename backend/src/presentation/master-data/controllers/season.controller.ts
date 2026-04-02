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
  CreateSeasonSchema,
  UpdateSeasonSchema,
} from '../../../application/master-data/dto';
import type {
  MasterDataQueryDto,
  CreateSeasonDto,
  UpdateSeasonDto,
} from '../../../application/master-data/dto';
import {
  GetSeasonsUseCase,
  GetSeasonUseCase,
  CreateSeasonUseCase,
  UpdateSeasonUseCase,
  DeleteSeasonUseCase,
  LookupSeasonsUseCase,
} from '../../../application/master-data/use-cases';
import { ICurrentUser } from '../../../shared/interfaces';

@Controller('seasons')
export class SeasonController {
  constructor(
    private readonly getSeasons: GetSeasonsUseCase,
    private readonly getSeason: GetSeasonUseCase,
    private readonly createSeason: CreateSeasonUseCase,
    private readonly updateSeason: UpdateSeasonUseCase,
    private readonly deleteSeason: DeleteSeasonUseCase,
    private readonly lookupSeasons: LookupSeasonsUseCase,
  ) {}

  @Get()
  @Permissions('master-data:read')
  findAll(
    @Query(new ZodValidationPipe(MasterDataQuerySchema))
    query: MasterDataQueryDto,
  ) {
    return this.getSeasons.execute(query);
  }

  @Get('lookup')
  @Permissions('master-data:read')
  lookup() {
    return this.lookupSeasons.execute();
  }

  @Get(':id')
  @Permissions('master-data:read')
  findOne(@Param('id') id: string) {
    return this.getSeason.execute(id);
  }

  @Post()
  @Permissions('master-data:create')
  create(
    @Body(new ZodValidationPipe(CreateSeasonSchema)) dto: CreateSeasonDto,
    @CurrentUser() user: ICurrentUser,
  ) {
    return this.createSeason.execute(dto, user.id);
  }

  @Put(':id')
  @Permissions('master-data:update')
  update(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(UpdateSeasonSchema)) dto: UpdateSeasonDto,
    @CurrentUser() user: ICurrentUser,
  ) {
    return this.updateSeason.execute(id, dto, user.id);
  }

  @Delete(':id')
  @Permissions('master-data:delete')
  remove(@Param('id') id: string, @CurrentUser() user: ICurrentUser) {
    return this.deleteSeason.execute(id, user.id);
  }
}
