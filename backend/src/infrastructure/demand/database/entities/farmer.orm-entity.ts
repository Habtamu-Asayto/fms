export class FarmerMapper {
  static toResponseDto(farmer: any) {
    return {
      id: farmer.id,
      uniqueId: farmer.uniqueId,
      fullName: farmer.fullName,
      sex: farmer.sex,
      age: farmer.age,
      mobileNumber: farmer.mobileNumber,
      address: farmer.address,
      landSize: farmer.landSize ? Number(farmer.landSize) : 0,
      kebeleId: farmer.kebeleId,
      photoUrl: farmer.photoUrl,
      landCertificateUrl: farmer.landCertificateUrl,
      kebele: farmer.kebele
        ? {
            id: farmer.kebele.id,
            name: farmer.kebele.name,
            woreda: farmer.kebele.woreda
              ? { id: farmer.kebele.woreda.id, name: farmer.kebele.woreda.name }
              : null,
          }
        : null,
      createdAt: farmer.createdAt,
      updatedAt: farmer.updatedAt,
    };
  }

  static toResponseDtoList(farmers: any[]) {
    return farmers.map((f) => FarmerMapper.toResponseDto(f));
  }
}

export const FARMER_INCLUDE = {
  kebele: {
    select: {
      id: true,
      name: true,
      woreda: { select: { id: true, name: true } },
    },
  },
} as const;
