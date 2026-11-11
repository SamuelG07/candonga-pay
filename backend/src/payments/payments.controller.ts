import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '@prisma/client';
import { PaymentsService } from './payments.service';
import { ProcessPaymentDto } from './dto/process-payment.dto';

@Controller('payments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PaymentsController {
  constructor(private payments: PaymentsService) {}

  @Post()
  @Roles(UserRole.COLLECTOR)
  process(@Req() req: any, @Body() dto: ProcessPaymentDto) {
    return this.payments.processPayment(req.user.id, dto);
  }

  @Get('me')
  @Roles(UserRole.PASSENGER)
  getMine(@Req() req: any) {
    return this.payments.getMyPayments(req.user.id);
  }

  @Get()
  @Roles(UserRole.ADMIN)
  getAll() {
    return this.payments.getAllPayments();
  }

  @Get(':id/receipt')
  getReceipt(@Param('id') id: string, @Req() req: any) {
    return this.payments.getReceipt(id, req.user.id, req.user.role);
  }
}
