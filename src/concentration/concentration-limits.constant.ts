import { BrazilianState } from '../common/enums/brazilian-state.enum';

export const DEFAULT_CONCENTRATION_LIMIT = 0.1;

export const STATE_CONCENTRATION_LIMITS: Partial<
  Record<BrazilianState, number>
> = {
  [BrazilianState.SP]: 0.2,
};
