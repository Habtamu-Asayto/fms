export interface IStopAdjustmentRepository {
  findByWoreda(woredaId: string): Promise<any[]>;

  findByWoredaAndKebele(
    woredaId: string,
    kebeleId: string | null,
  ): Promise<any | null>;

  isKebeleAdjustmentStopped(kebeleId: string): Promise<boolean>;

  upsert(
    data: {
      woredaId: string;
      kebeleId?: string | null;
      isStopped: boolean;
      reason?: string | null;
    },
    userId?: string,
  ): Promise<any>;

  remove(woredaId: string, kebeleId?: string | null): Promise<void>;
}
