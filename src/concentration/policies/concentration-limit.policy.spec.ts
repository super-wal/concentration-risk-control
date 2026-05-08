import { BrazilianState } from '../../common/enums/brazilian-state.enum';
import { ConcentrationLimitException } from '../../common/exceptions/concentration-limit.exception';
import { PortfolioSnapshot } from '../portfolio-snapshot.interface';
import { ConcentrationLimitPolicy } from './concentration-limit.policy';

describe('ConcentrationLimitPolicy', () => {
  let policy: ConcentrationLimitPolicy;

  beforeEach(() => {
    policy = new ConcentrationLimitPolicy();
  });

  describe('getLimitForState', () => {
    it('returns the default limit (10%) for states without a specific override', () => {
      expect(policy.getLimitForState(BrazilianState.MG)).toBe(0.1);
    });

    it('returns 20% for SP', () => {
      expect(policy.getLimitForState(BrazilianState.SP)).toBe(0.2);
    });
  });

  describe('assertWithinLimits', () => {
    describe('empty portfolio', () => {
      it('always allows the first loan regardless of state or amount', () => {
        const emptyPortfolio: PortfolioSnapshot = {
          totalAmount: 0,
          stateAmounts: {},
        };

        expect(() =>
          policy.assertWithinLimits(BrazilianState.SP, 999_999, emptyPortfolio),
        ).not.toThrow();
      });
    });

    describe('default 10% limit (non-SP states)', () => {
      it('allows a loan when the state has no prior loans in the portfolio', () => {
        // MG has no loans yet; 100 / (1000 + 100) ≈ 9.09% — within 10%
        const portfolio: PortfolioSnapshot = {
          totalAmount: 1_000,
          stateAmounts: {},
        };

        expect(() =>
          policy.assertWithinLimits(BrazilianState.MG, 100, portfolio),
        ).not.toThrow();
      });

      it('allows a loan when concentration stays within the 10% limit', () => {
        // MG: 50 existing. Adding 49 → 99 / 1049 ≈ 9.44%
        const portfolio: PortfolioSnapshot = {
          totalAmount: 1_000,
          stateAmounts: { [BrazilianState.MG]: 50 },
        };

        expect(() =>
          policy.assertWithinLimits(BrazilianState.MG, 49, portfolio),
        ).not.toThrow();
      });

      it('allows a loan when concentration lands exactly on the 10% limit', () => {
        // 0 existing in MG; 100 / (900 + 100) = 10.00% — equal is not over
        const portfolio: PortfolioSnapshot = {
          totalAmount: 900,
          stateAmounts: {},
        };

        expect(() =>
          policy.assertWithinLimits(BrazilianState.MG, 100, portfolio),
        ).not.toThrow();
      });

      it('throws ConcentrationLimitException when concentration would exceed 10%', () => {
        // MG: 100 existing. Adding 1 → 101 / 1001 ≈ 10.09%
        const portfolio: PortfolioSnapshot = {
          totalAmount: 1_000,
          stateAmounts: { [BrazilianState.MG]: 100 },
        };

        expect(() =>
          policy.assertWithinLimits(BrazilianState.MG, 1, portfolio),
        ).toThrow(ConcentrationLimitException);
      });

      it('includes the state, resulting percentage and applicable limit in the error message', () => {
        const portfolio: PortfolioSnapshot = {
          totalAmount: 1_000,
          stateAmounts: { [BrazilianState.MG]: 100 },
        };

        expect(() =>
          policy.assertWithinLimits(BrazilianState.MG, 1, portfolio),
        ).toThrow('MG');

        expect(() =>
          policy.assertWithinLimits(BrazilianState.MG, 1, portfolio),
        ).toThrow('10.00%');
      });
    });

    describe('SP — 20% limit exception', () => {
      it('allows a loan when SP concentration stays within the 20% limit', () => {
        // SP: 100 existing. Adding 50 → 150 / 1050 ≈ 14.29%
        const portfolio: PortfolioSnapshot = {
          totalAmount: 1_000,
          stateAmounts: { [BrazilianState.SP]: 100 },
        };

        expect(() =>
          policy.assertWithinLimits(BrazilianState.SP, 50, portfolio),
        ).not.toThrow();
      });

      it('allows a loan when SP concentration lands exactly on the 20% limit', () => {
        // 0 existing in SP; 200 / (800 + 200) = 20.00% — equal is not over
        const portfolio: PortfolioSnapshot = {
          totalAmount: 800,
          stateAmounts: {},
        };

        expect(() =>
          policy.assertWithinLimits(BrazilianState.SP, 200, portfolio),
        ).not.toThrow();
      });

      it('throws ConcentrationLimitException when SP concentration would exceed 20%', () => {
        // SP: 200 existing. Adding 1 → 201 / 1001 ≈ 20.08%
        const portfolio: PortfolioSnapshot = {
          totalAmount: 1_000,
          stateAmounts: { [BrazilianState.SP]: 200 },
        };

        expect(() =>
          policy.assertWithinLimits(BrazilianState.SP, 1, portfolio),
        ).toThrow(ConcentrationLimitException);
      });

      it('references the SP-specific 20% limit in the error message', () => {
        const portfolio: PortfolioSnapshot = {
          totalAmount: 1_000,
          stateAmounts: { [BrazilianState.SP]: 200 },
        };

        expect(() =>
          policy.assertWithinLimits(BrazilianState.SP, 1, portfolio),
        ).toThrow('20.00%');
      });
    });
  });
});
