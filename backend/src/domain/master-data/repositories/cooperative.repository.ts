export interface IPrimaryCooperativeRepository {
  findAll(query: {
    page: number;
    limit: number;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
    search?: string;
    isActive?: boolean;
    unionId?: string;
    kebeleId?: string;
  }): Promise<{ items: any[]; total: number }>;

  findById(id: string): Promise<any | null>;
  findByUnion(unionId: string): Promise<any[]>;
  findByKebele(kebeleId: string): Promise<any[]>;
  create(data: any, userId?: string): Promise<any>;
  update(id: string, data: any, userId?: string): Promise<any>;
  softDelete(id: string, userId?: string): Promise<void>;
  lookup(): Promise<any[]>;
}
