export interface IFarmerDemandRepository {
  findAll(query: {
    page: number;
    limit: number;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
    search?: string;
    kebeleId?: string;
    farmerId?: string;
    budgetYearId?: string;
    seasonId?: string;
  }): Promise<{ items: any[]; total: number }>;

  findById(id: string): Promise<any | null>;

  findByFarmer(farmerId: string): Promise<any[]>;

  create(data: any, userId?: string): Promise<any>;

  update(id: string, data: any, userId?: string): Promise<any>;

  softDelete(id: string, userId?: string): Promise<void>;

  getSummaryByKebele(
    kebeleId: string,
    budgetYearId?: string,
    seasonId?: string,
  ): Promise<any[]>;

  getDetailReport(query: {
    page: number;
    limit: number;
    kebeleId?: string;
    budgetYearId?: string;
    seasonId?: string;
    search?: string;
    fertilizerTypeId?: string;
  }): Promise<{ items: any[]; total: number }>;
}
