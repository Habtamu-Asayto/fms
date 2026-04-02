export class BudgetYearMapper {
  static toResponseDto(item: any) {
    return {
      id: item.id,
      name: item.name,
      code: item.code,
      description: item.description,
      startDate: item.startDate,
      endDate: item.endDate,
      isCurrent: item.isCurrent,
      isActive: item.isActive,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    };
  }

  static toResponseDtoList(items: any[]) {
    return items.map((item) => BudgetYearMapper.toResponseDto(item));
  }
}
