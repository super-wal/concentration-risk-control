import { BrazilianState } from '../common/enums/brazilian-state.enum';

export interface PortfolioSnapshot {
  totalAmount: number;
  stateAmounts: Partial<Record<BrazilianState, number>>;
}
