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
  DestinationQuerySchema,
  CreateDestinationSchema,
  UpdateDestinationSchema,
} from '../../../application/master-data/dto';
import type {
  DestinationQueryDto,
  CreateDestinationDto,
  UpdateDestinationDto,
} from '../../../application/master-data/dto';
import {
  GetDestinationsUseCase,
  GetDestinationUseCase,
  GetDestinationsByWoredaUseCase,
  CreateDestinationUseCase,
  UpdateDestinationUseCase,
  DeleteDestinationUseCase,
  LookupDestinationsUseCase,
} from '../../../application/master-data/use-cases';
import { ICurrentUser } from '../../../shared/interfaces';

@Controller('destinations')
export class DestinationController {
  constructor(
    private readonly getDestinations: GetDestinationsUseCase,
    private readonly getDestination: GetDestinationUseCase,
    private readonly getDestinationsByWoreda: GetDestinationsByWoredaUseCase,
    private readonly createDestination: CreateDestinationUseCase,
    private readonly updateDestination: UpdateDestinationUseCase,
    private readonly deleteDestination: DeleteDestinationUseCase,
    private readonly lookupDestinations: LookupDestinationsUseCase,
  ) {}

  @Get()
  @Permissions('master-data:read')
  findAll(
    @Query(new ZodValidationPipe(DestinationQuerySchema))
    query: DestinationQueryDto,
  ) {
    return this.getDestinations.execute(query);
  }

  @Get('lookup')
  @Permissions('master-data:read')
  lookup() {
    return this.lookupDestinations.execute();
  }

  @Get('by-woreda/:woredaId')
  @Permissions('master-data:read')
  byWoreda(@Param('woredaId') woredaId: string) {
    return this.getDestinationsByWoreda.execute(woredaId);
  }

  @Get(':id')
  @Permissions('master-data:read')
  findOne(@Param('id') id: string) {
    return this.getDestination.execute(id);
  }

  @Post()
  @Permissions('master-data:create')
  create(
    @Body(new ZodValidationPipe(CreateDestinationSchema))
    dto: CreateDestinationDto,
    @CurrentUser() user: ICurrentUser,
  ) {
    return this.createDestination.execute(dto, user.id);
  }

  @Put(':id')
  @Permissions('master-data:update')
  update(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(UpdateDestinationSchema))
    dto: UpdateDestinationDto,
    @CurrentUser() user: ICurrentUser,
  ) {
    return this.updateDestination.execute(id, dto, user.id);
  }

  @Delete(':id')
  @Permissions('master-data:delete')
  remove(@Param('id') id: string, @CurrentUser() user: ICurrentUser) {
    return this.deleteDestination.execute(id, user.id);
  }
}
