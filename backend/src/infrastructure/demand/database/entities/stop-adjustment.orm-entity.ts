export class StopAdjustmentMapper {
  static toResponseDto(item: any) {
    return {
      id: item.id,
      woredaId: item.woredaId,
      kebeleId: item.kebeleId,
      isStopped: item.isStopped,
      reason: item.reason,
      woreda: item.woreda
        ? { id: item.woreda.id, name: item.woreda.name }
        : null,
      kebele: item.kebele
        ? { id: item.kebele.id, name: item.kebele.name }
        : null,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    };
  }

  static toResponseDtoList(items: any[]) {
    return items.map((i) => StopAdjustmentMapper.toResponseDto(i));
  }
}

export const STOP_ADJUSTMENT_INCLUDE = {
  woreda: { select: { id: true, name: true } },
  kebele: { select: { id: true, name: true } },
} as const;
