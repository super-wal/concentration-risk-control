import { Injectable } from '@nestjs/common';
import { BrazilianState } from '../common/enums/brazilian-state.enum';
import { ConcentrationLimitPolicy } from './policies/concentration-limit.policy';
import { PortfolioSnapshot } from './portfolio-snapshot.interface';

@Injectable()
export class ConcentrationService {
  constructor(private readonly policy: ConcentrationLimitPolicy) {}

  assertWithinLimits(
    state: BrazilianState,
    amount: number,
    portfolio: PortfolioSnapshot,
  ): void {
    this.policy.assertWithinLimits(state, amount, portfolio);
  }
}
