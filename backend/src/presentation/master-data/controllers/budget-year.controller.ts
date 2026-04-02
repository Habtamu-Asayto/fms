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
  CreateBudgetYearSchema,
  UpdateBudgetYearSchema,
} from '../../../application/master-data/dto';
import type {
  MasterDataQueryDto,
  CreateBudgetYearDto,
  UpdateBudgetYearDto,
} from '../../../application/master-data/dto';
import {
  GetBudgetYearsUseCase,
  GetBudgetYearUseCase,
  CreateBudgetYearUseCase,
  UpdateBudgetYearUseCase,
  DeleteBudgetYearUseCase,
  LookupBudgetYearsUseCase,
} from '../../../application/master-data/use-cases';
import { ICurrentUser } from '../../../shared/interfaces';

@Controller('budget-years')
export class BudgetYearController {
  constructor(
    private readonly getBudgetYears: GetBudgetYearsUseCase,
    private readonly getBudgetYear: GetBudgetYearUseCase,
    private readonly createBudgetYear: CreateBudgetYearUseCase,
    private readonly updateBudgetYear: UpdateBudgetYearUseCase,
    private readonly deleteBudgetYear: DeleteBudgetYearUseCase,
    private readonly lookupBudgetYears: LookupBudgetYearsUseCase,
  ) {}

  @Get()
  @Permissions('master-data:read')
  findAll(
    @Query(new ZodValidationPipe(MasterDataQuerySchema))
    query: MasterDataQueryDto,
  ) {
    return this.getBudgetYears.execute(query);
  }

  @Get('lookup')
  @Permissions('master-data:read')
  lookup() {
    return this.lookupBudgetYears.execute();
  }

  @Get(':id')
  @Permissions('master-data:read')
  findOne(@Param('id') id: string) {
    return this.getBudgetYear.execute(id);
  }

  @Post()
  @Permissions('master-data:create')
  create(
    @Body(new ZodValidationPipe(CreateBudgetYearSchema))
    dto: CreateBudgetYearDto,
    @CurrentUser() user: ICurrentUser,
  ) {
    return this.createBudgetYear.execute(dto, user.id);
  }

  @Put(':id')
  @Permissions('master-data:update')
  update(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(UpdateBudgetYearSchema))
    dto: UpdateBudgetYearDto,
    @CurrentUser() user: ICurrentUser,
  ) {
    return this.updateBudgetYear.execute(id, dto, user.id);
  }

  @Delete(':id')
  @Permissions('master-data:delete')
  remove(@Param('id') id: string, @CurrentUser() user: ICurrentUser) {
    return this.deleteBudgetYear.execute(id, user.id);
  }
}
