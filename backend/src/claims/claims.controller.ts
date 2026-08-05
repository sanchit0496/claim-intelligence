import { Body, Controller, Get, Post, ValidationPipe } from '@nestjs/common';
import { ClaimsService } from './claims.service';
import { AssessClaimDto } from './dto/assess-claim.dto';

/**
 * Route wiring only (NestJS requires a class here for its route
 * decorators). Delegates everything to `ClaimsService`.
 */
@Controller('api/claims')
export class ClaimsController {
  constructor(private readonly claimsService: ClaimsService) {}

  /**
   * POST /api/claims/assess
   * Body: { claim: string, evidence: string }
   * Returns: the saved Claim record with its nested Assessment.
   */
  @Post('assess')
  async assess(@Body(new ValidationPipe()) dto: AssessClaimDto) {
    return this.claimsService.assessClaim(dto.claim, dto.evidence);
  }

    /**
   * GET /api/claims/
   * Body: {}
   * Returns: the list of all saved claim record with its nested Assessment.
   */
  @Get()
  async getAllClaims() {
    return this.claimsService.getAllClaims();
  }
}
