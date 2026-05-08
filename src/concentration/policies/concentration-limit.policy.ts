import { Injectable } from '@nestjs/common';
import { BrazilianState } from '../../common/enums/brazilian-state.enum';
import { ConcentrationLimitException } from '../../common/exceptions/concentration-limit.exception';
import {
  DEFAULT_CONCENTRATION_LIMIT,
  STATE_CONCENTRATION_LIMITS,
} from '../concentration-limits.constant';
import { PortfolioSnapshot } from '../portfolio-snapshot.interface';

@Injectable()
export class ConcentrationLimitPolicy {
  getLimitForState(state: BrazilianState): number {
    return STATE_CONCENTRATION_LIMITS[state] ?? DEFAULT_CONCENTRATION_LIMIT;
  }

  assertWithinLimits(
    state: BrazilianState,
    amount: number,
    portfolio: PortfolioSnapshot,
  ): void {
    // An empty portfolio has no concentration risk — the first loan is always allowed.
    if (portfolio.totalAmount === 0) return;

    const newStateTotal = (portfolio.stateAmounts[state] ?? 0) + amount;
    const newPortfolioTotal = portfolio.totalAmount + amount;
    const concentration = newStateTotal / newPortfolioTotal;
    const limit = this.getLimitForState(state);

    if (concentration > limit) {
      throw new ConcentrationLimitException(
        state,
        concentration * 100,
        limit * 100,
      );
    }
  }
}
