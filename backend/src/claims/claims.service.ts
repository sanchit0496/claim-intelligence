import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { assessClaimWithAI, saveClaimWithAssessment } from './claims.logic';

/**
 * Thin orchestration layer required by NestJS's dependency-injection
 * system (Nest needs an `@Injectable` class to wire this into the
 * controller). All real logic lives in `claims.logic.ts` as plain
 * functions — this class just calls them in order.
 */
@Injectable()
export class ClaimsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Runs the full assess-and-save flow for one claim.
   *
   * @param claim - The proposed marketing claim
   * @param evidence - Raw clinical study text
   * @returns The saved claim record with its nested assessment
   */
  async assessClaim(claim: string, evidence: string) {
    try {
      const result = await assessClaimWithAI(claim, evidence);
      return await saveClaimWithAssessment(this.prisma, claim, evidence, result);
    } catch (err) {
      throw new InternalServerErrorException(
        err instanceof Error ? err.message : 'Failed to assess claim',
      );
    }
  }

    /**
   * Return data of all claims from backend.
   *
   * @returns Return data of all claims from backend.
   */
  async getAllClaims() {
    try {
      return await this.prisma.claim.findMany({
        include: { assessment: true },
        orderBy: { createdAt: 'desc' },
      });
    } catch (err) {
      throw new InternalServerErrorException('Failed to fetch claims');
    }
  }
}
