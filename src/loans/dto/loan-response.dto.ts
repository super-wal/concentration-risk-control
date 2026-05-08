import { BrazilianState } from '../../common/enums/brazilian-state.enum';
import { Loan } from '../entities/loan.entity';

export class LoanResponseDto {
  id: string;
  amount: number;
  state: BrazilianState;
  createdAt: Date;

  static fromEntity(loan: Loan): LoanResponseDto {
    const dto = new LoanResponseDto();
    dto.id = loan.id;
    dto.amount = loan.amount;
    dto.state = loan.state;
    dto.createdAt = loan.createdAt;
    return dto;
  }
}
