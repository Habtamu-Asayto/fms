export class DestinationMapper {
  static toResponseDto(item: any) {
    return {
      id: item.id,
      name: item.name,
      code: item.code,
      description: item.description,
      woredaId: item.woredaId,
      isActive: item.isActive,
      woreda: item.woreda
        ? { id: item.woreda.id, name: item.woreda.name }
        : null,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    };
  }

  static toResponseDtoList(items: any[]) {
    return items.map((item) => DestinationMapper.toResponseDto(item));
  }
}

export const DESTINATION_INCLUDE = {
  woreda: { select: { id: true, name: true } },
} as const;
