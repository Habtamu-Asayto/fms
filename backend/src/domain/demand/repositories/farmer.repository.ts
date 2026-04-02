export interface IFarmerRepository {
  findAll(query: {
    page: number;
    limit: number;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
    search?: string;
    kebeleId?: string;
  }): Promise<{ items: any[]; total: number }>;

  findById(id: string): Promise<any | null>;

  findByMobile(mobileNumber: string, kebeleId: string): Promise<any | null>;

  create(data: any, userId?: string): Promise<any>;

  update(id: string, data: any, userId?: string): Promise<any>;

  softDelete(id: string, userId?: string): Promise<void>;

  generateUniqueId(kebeleCode: string): Promise<string>;

  countByKebele(kebeleId: string): Promise<number>;
}
