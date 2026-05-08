import { IsEnum, IsNumber, IsPositive } from 'class-validator';
import { BrazilianState } from '../../common/enums/brazilian-state.enum';

export class CreateLoanDto {
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  amount: number;

  @IsEnum(BrazilianState)
  state: BrazilianState;
}
