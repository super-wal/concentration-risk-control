import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { CreateLoanDto } from './dto/create-loan.dto';
import { LoanResponseDto } from './dto/loan-response.dto';
import { LoansService } from './loans.service';

@Controller('loans')
export class LoansController {
  constructor(private readonly loansService: LoansService) {}

  @Get()
  async findAll(): Promise<LoanResponseDto[]> {
    const loans = await this.loansService.findAll();
    return loans.map((loan) => LoanResponseDto.fromEntity(loan));
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateLoanDto): Promise<LoanResponseDto> {
    const loan = await this.loansService.create(dto);
    return LoanResponseDto.fromEntity(loan);
  }
}
