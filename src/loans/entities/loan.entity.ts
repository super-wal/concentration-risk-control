import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { BrazilianState } from '../../common/enums/brazilian-state.enum';

// Covering index: turns SUM(amount) GROUP BY state into a pure index scan.
@Index(['state', 'amount'])
@Entity('loans')
export class Loan {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'numeric',
    precision: 15,
    scale: 2,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => parseFloat(value),
    },
  })
  amount: number;

  @Column({ type: 'enum', enum: BrazilianState })
  state: BrazilianState;

  @CreateDateColumn()
  createdAt: Date;
}
