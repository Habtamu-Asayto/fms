export class CropTypeMapper {
  static toResponseDto(item: any) {
    return {
      id: item.id,
      name: item.name,
      code: item.code,
      description: item.description,
      categoryId: item.categoryId,
      isActive: item.isActive,
      category: item.category
        ? { id: item.category.id, name: item.category.name }
        : null,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    };
  }

  static toResponseDtoList(items: any[]) {
    return items.map((item) => CropTypeMapper.toResponseDto(item));
  }
}

export const CROP_TYPE_INCLUDE = {
  category: { select: { id: true, name: true } },
} as const;
