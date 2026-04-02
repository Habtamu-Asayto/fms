import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../rbac/database/prisma.service';
import { IStopAdjustmentRepository } from '../../../../domain/demand/repositories/stop-adjustment.repository';
import { STOP_ADJUSTMENT_INCLUDE } from '../entities';

@Injectable()
export class PrismaStopAdjustmentRepository implements IStopAdjustmentRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByWoreda(woredaId: string) {
    return this.prisma.stopAdjustment.findMany({
      where: { woredaId },
      include: STOP_ADJUSTMENT_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByWoredaAndKebele(woredaId: string, kebeleId: string | null) {
    return this.prisma.stopAdjustment.findFirst({
      where: { woredaId, kebeleId: kebeleId ?? null },
      include: STOP_ADJUSTMENT_INCLUDE,
    });
  }

  async isKebeleAdjustmentStopped(kebeleId: string): Promise<boolean> {
    // Check both: specific kebele stop AND woreda-wide stop (kebeleId = null)
    const kebele = await this.prisma.kebele.findUnique({
      where: { id: kebeleId },
      select: { woredaId: true },
    });

    if (!kebele) return false;

    const stop = await this.prisma.stopAdjustment.findFirst({
      where: {
        woredaId: kebele.woredaId,
        isStopped: true,
        OR: [
          { kebeleId: kebeleId },
          { kebeleId: null }, // woreda-wide stop
        ],
      },
    });

    return !!stop;
  }

  async upsert(
    data: {
      woredaId: string;
      kebeleId?: string | null;
      isStopped: boolean;
      reason?: string | null;
    },
    userId?: string,
  ) {
    const kebeleId = data.kebeleId ?? null;

    return this.prisma.stopAdjustment.upsert({
      where: {
        woredaId_kebeleId: {
          woredaId: data.woredaId,
          kebeleId: kebeleId as string,
        },
      },
      update: {
        isStopped: data.isStopped,
        reason: data.reason ?? null,
        updatedBy: userId,
      },
      create: {
        woredaId: data.woredaId,
        kebeleId,
        isStopped: data.isStopped,
        reason: data.reason ?? null,
        createdBy: userId,
        updatedBy: userId,
      },
      include: STOP_ADJUSTMENT_INCLUDE,
    });
  }

  async remove(woredaId: string, kebeleId?: string | null) {
    await this.prisma.stopAdjustment.deleteMany({
      where: { woredaId, kebeleId: kebeleId ?? null },
    });
  }
}
