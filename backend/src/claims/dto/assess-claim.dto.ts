import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

/**
 * Request body for POST /api/claims/assess.
 * Validated by Nest's ValidationPipe before it reaches the controller.
 */
export class AssessClaimDto {
  /** The proposed marketing claim, e.g. "Reduces wrinkles by 20%" */
  @IsString()
  @IsNotEmpty()
  @MaxLength(300)
  claim: string;

  /** Raw clinical study text pasted by the scientist */
  @IsString()
  @IsNotEmpty()
  @MaxLength(8000)
  evidence: string;
}
