import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConcentrationModule } from '../concentration/concentration.module';
import { LoansController } from './loans.controller';
import { Loan } from './entities/loan.entity';
import { LoansService } from './loans.service';

@Module({
  imports: [TypeOrmModule.forFeature([Loan]), ConcentrationModule],
  controllers: [LoansController],
  providers: [LoansService],
})
export class LoansModule {}
