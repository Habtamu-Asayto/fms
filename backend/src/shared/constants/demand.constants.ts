/** Injection tokens for demand repository interfaces */
export const DEMAND_TOKENS = {
  FARMER_REPOSITORY: Symbol('IFarmerRepository'),
  FARMER_DEMAND_REPOSITORY: Symbol('IFarmerDemandRepository'),
  STOP_ADJUSTMENT_REPOSITORY: Symbol('IStopAdjustmentRepository'),
} as const;
