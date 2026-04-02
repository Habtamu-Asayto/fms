export class CropCategoryMapper {
  static toResponseDto(item: any) {
    return {
      id: item.id,
      name: item.name,
      code: item.code,
      description: item.description,
      isActive: item.isActive,
      _count: item._count || undefined,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    };
  }

  static toResponseDtoList(items: any[]) {
    return items.map((item) => CropCategoryMapper.toResponseDto(item));
  }
}

export const CROP_CATEGORY_INCLUDE = {
  _count: { select: { cropTypes: true } },
} as const;
