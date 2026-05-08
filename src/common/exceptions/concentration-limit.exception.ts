import { UnprocessableEntityException } from '@nestjs/common';
import { BrazilianState } from '../enums/brazilian-state.enum';

export class ConcentrationLimitException extends UnprocessableEntityException {
  constructor(
    state: BrazilianState,
    currentPercent: number,
    limitPercent: number,
  ) {
    super(
      `Loan rejected: state ${state} would reach ${currentPercent.toFixed(2)}% concentration, exceeding the ${limitPercent.toFixed(2)}% limit.`,
    );
  }
}
