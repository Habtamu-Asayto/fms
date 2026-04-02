export class PrimaryCooperativeMapper {
  static toResponseDto(item: any) {
    return {
      id: item.id,
      name: item.name,
      code: item.code,
      description: item.description,
      unionId: item.unionId,
      kebeleId: item.kebeleId,
      isActive: item.isActive,
      union: item.union ? { id: item.union.id, name: item.union.name } : null,
      kebele: item.kebele
        ? { id: item.kebele.id, name: item.kebele.name }
        : null,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    };
  }

  static toResponseDtoList(items: any[]) {
    return items.map((item) => PrimaryCooperativeMapper.toResponseDto(item));
  }
}

export const COOPERATIVE_INCLUDE = {
  union: { select: { id: true, name: true } },
  kebele: { select: { id: true, name: true } },
} as const;
