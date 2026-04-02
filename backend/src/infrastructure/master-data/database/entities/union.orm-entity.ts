export class FmsUnionMapper {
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
      _count: item._count || undefined,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    };
  }

  static toResponseDtoList(items: any[]) {
    return items.map((item) => FmsUnionMapper.toResponseDto(item));
  }
}

export const UNION_INCLUDE = {
  woreda: { select: { id: true, name: true } },
  _count: { select: { cooperatives: true } },
} as const;
