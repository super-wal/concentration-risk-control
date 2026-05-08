import { Test, TestingModule } from '@nestjs/testing';
import { BrazilianState } from '../common/enums/brazilian-state.enum';
import { ConcentrationLimitException } from '../common/exceptions/concentration-limit.exception';
import { ConcentrationService } from './concentration.service';
import { ConcentrationLimitPolicy } from './policies/concentration-limit.policy';
import { PortfolioSnapshot } from './portfolio-snapshot.interface';

describe('ConcentrationService', () => {
  let service: ConcentrationService;
  let policy: jest.Mocked<ConcentrationLimitPolicy>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ConcentrationService,
        {
          provide: ConcentrationLimitPolicy,
          useValue: { assertWithinLimits: jest.fn() },
        },
      ],
    }).compile();

    service = module.get(ConcentrationService);
    policy = module.get(ConcentrationLimitPolicy);
  });

  describe('assertWithinLimits', () => {
    const portfolio: PortfolioSnapshot = {
      totalAmount: 1_000,
      stateAmounts: { [BrazilianState.MG]: 50 },
    };

    it('delegates to the policy with the correct arguments', () => {
      service.assertWithinLimits(BrazilianState.MG, 100, portfolio);

      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(policy.assertWithinLimits).toHaveBeenCalledWith(
        BrazilianState.MG,
        100,
        portfolio,
      );
    });

    it('does not throw when the policy allows the loan', () => {
      policy.assertWithinLimits.mockReturnValue(undefined);

      expect(() =>
        service.assertWithinLimits(BrazilianState.MG, 100, portfolio),
      ).not.toThrow();
    });

    it('propagates ConcentrationLimitException from the policy without modification', () => {
      const exception = new ConcentrationLimitException(
        BrazilianState.MG,
        10.09,
        10.0,
      );
      policy.assertWithinLimits.mockImplementation(() => {
        throw exception;
      });

      expect(() =>
        service.assertWithinLimits(BrazilianState.MG, 100, portfolio),
      ).toThrow(exception);
    });
  });
});
