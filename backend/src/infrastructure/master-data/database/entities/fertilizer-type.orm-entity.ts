export class FertilizerTypeMapper {
  static toResponseDto(item: any) {
    return {
      id: item.id,
      name: item.name,
      code: item.code,
      description: item.description,
      isActive: item.isActive,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    };
  }

  static toResponseDtoList(items: any[]) {
    return items.map((item) => FertilizerTypeMapper.toResponseDto(item));
  }
}
