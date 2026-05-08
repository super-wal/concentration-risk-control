import { Module } from '@nestjs/common';
import { ConcentrationLimitPolicy } from './policies/concentration-limit.policy';
import { ConcentrationService } from './concentration.service';

@Module({
  providers: [ConcentrationLimitPolicy, ConcentrationService],
  exports: [ConcentrationService],
})
export class ConcentrationModule {}
