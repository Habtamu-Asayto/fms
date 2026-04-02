export class FarmerDemandMapper {
  static toResponseDto(demand: any) {
    return {
      id: demand.id,
      farmerId: demand.farmerId,
      budgetYearId: demand.budgetYearId,
      farmer: demand.farmer
        ? {
            id: demand.farmer.id,
            uniqueId: demand.farmer.uniqueId,
            fullName: demand.farmer.fullName,
            mobileNumber: demand.farmer.mobileNumber,
          }
        : null,
      budgetYear: demand.budgetYear
        ? { id: demand.budgetYear.id, name: demand.budgetYear.name }
        : null,
      seasons: demand.seasons
        ? demand.seasons.map((ds: any) => ({
            id: ds.season.id,
            name: ds.season.name,
          }))
        : [],
      items: demand.items
        ? demand.items.map((item: any) => ({
            id: item.id,
            fertilizerTypeId: item.fertilizerTypeId,
            cropTypeId: item.cropTypeId,
            amountQt: item.amountQt ? Number(item.amountQt) : 0,
            fertilizerType: item.fertilizerType
              ? { id: item.fertilizerType.id, name: item.fertilizerType.name }
              : null,
            cropType: item.cropType
              ? { id: item.cropType.id, name: item.cropType.name }
              : null,
          }))
        : [],
      createdAt: demand.createdAt,
      updatedAt: demand.updatedAt,
    };
  }

  static toResponseDtoList(demands: any[]) {
    return demands.map((d) => FarmerDemandMapper.toResponseDto(d));
  }
}

export const FARMER_DEMAND_INCLUDE = {
  farmer: {
    select: {
      id: true,
      uniqueId: true,
      fullName: true,
      mobileNumber: true,
    },
  },
  budgetYear: { select: { id: true, name: true } },
  seasons: {
    include: { season: { select: { id: true, name: true } } },
  },
  items: {
    include: {
      fertilizerType: { select: { id: true, name: true } },
      cropType: { select: { id: true, name: true } },
    },
  },
} as const;
